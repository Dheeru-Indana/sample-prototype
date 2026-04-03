import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { ArrowLeft, Cloud, Wind, TrendingDown, CheckCircle2, AlertTriangle, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { cn } from '../../components/ui/utils';
// @ts-ignore
import confetti from 'canvas-confetti';
import { simulatePipeline } from '../../lib/pipeline';
import { GoogleMap, useJsApiLoader, Circle, Marker } from '@react-google-maps/api';

export default function DisruptionLive() {
  const navigate = useNavigate();
  const { disruptionState, setDisruptionState, userData } = useApp();
  const [policiesScanned, setPoliciesScanned] = useState(0);

  const rawKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const apiKey = (typeof rawKey === 'string' ? rawKey.trim() : '');
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-live',
    googleMapsApiKey: apiKey,
  });

  useEffect(() => {
    if (disruptionState.status === 'triggered') {
      const interval = setInterval(() => {
        setPoliciesScanned((prev) => {
          const next = prev + Math.floor(Math.random() * 400 + 100);
          if (next > 12435 && disruptionState.pipelineStatus === 'PAYOUT_SUCCESS') {
            clearInterval(interval);
            return 12435;
          }
          return next > 12435 ? 12435 : next;
        });
      }, 100);
      return () => clearInterval(interval);
    } else {
      setPoliciesScanned(0);
    }
  }, [disruptionState.status, disruptionState.pipelineStatus]);

  useEffect(() => {
    if (disruptionState.status === 'triggered' && disruptionState.pipelineStatus === 'IDLE') {
      simulatePipeline(
        setDisruptionState, 
        disruptionState.simulationType === 'fraud_fail', 
        disruptionState.simulationType === 'payout_fail'
      );
    }
    
    if (disruptionState.pipelineStatus === 'PAYOUT_SUCCESS') {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [disruptionState.status, disruptionState.pipelineStatus, setDisruptionState]);

  const getStatusColor = () => {
    switch (disruptionState.status) {
      case 'safe':
        return 'bg-accent border-accent/30 text-accent-foreground shadow-[0_0_20px_rgba(34,197,94,0.3)]';
      case 'risk':
        return 'bg-warning border-warning/30 text-warning-foreground shadow-[0_0_20px_rgba(234,179,8,0.3)]';
      case 'triggered':
        return 'bg-destructive border-destructive/30 text-destructive-foreground shadow-[0_0_20px_rgba(239,68,68,0.3)]';
    }
  };

  const getStatusBg = () => {
    switch (disruptionState.status) {
      case 'safe': return 'bg-accent/10';
      case 'risk': return 'bg-warning/10';
      case 'triggered': return 'bg-destructive/10';
    }
  };

  const getStatusText = () => {
    switch (disruptionState.status) {
      case 'safe': return 'Stable Environment';
      case 'risk': return 'DCS Anomaly Detected';
      case 'triggered': return 'Trigger Mode Active';
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  } as any;
  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 10 },
    show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  } as any;

  const [userLoc, setUserLoc] = useState({ lat: 20.5937, lng: 78.9629 });

  useEffect(() => {
    if (isLoaded && window.google) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          },
          (err) => {
            // Fallback to Geocoding zone/city
            const geocoder = new window.google.maps.Geocoder();
            const address = `${userData?.zone || ''} ${userData?.city || ''} India`.trim();
            if (address.length > 5) {
              geocoder.geocode({ address }, (results: any, status: any) => {
                if (status === 'OK' && results?.[0]) {
                  setUserLoc({ lat: results[0].geometry.location.lat(), lng: results[0].geometry.location.lng() });
                }
              });
            }
          }
        );
      } else {
         const geocoder = new window.google.maps.Geocoder();
         const address = `${userData?.zone || ''} ${userData?.city || ''} India`.trim();
         if (address.length > 5) {
           geocoder.geocode({ address }, (results: any, status: any) => {
             if (status === 'OK' && results?.[0]) {
               setUserLoc({ lat: results[0].geometry.location.lat(), lng: results[0].geometry.location.lng() });
             }
           });
         }
      }
    }
  }, [isLoaded, userData?.zone, userData?.city]);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden pb-12 font-sans selection:bg-primary/20">
      
      {/* Dynamic Background Map */}
      <div className="fixed inset-0 z-0">
        {isLoaded && apiKey ? (
          <GoogleMap
            mapContainerStyle={{ width: '100%', height: '100%' }}
            center={userLoc}
            zoom={12}
            options={{
              disableDefaultUI: true,
              styles: [
                { "elementType": "geometry", "stylers": [{"color": "#0F172A"}] }, // Dark slate
                { "elementType": "labels.text.stroke", "stylers": [{"color": "#0F172A"}] },
                { "elementType": "labels.text.fill", "stylers": [{"color": "#475569"}] },
                { "featureType": "water", "stylers": [{"color": "#020617"}] },
                { "featureType": "road", "elementType": "geometry", "stylers": [{"color": "#1E293B"}] },
                { "featureType": "road", "elementType": "geometry.stroke", "stylers": [{"color": "#334155"}] }
              ]
            }}
          >
             {/* Main User Risk Zone */}
             <Circle
               center={userLoc}
               radius={3000}
               options={{
                 fillColor: disruptionState.status === 'safe' ? '#4ADE80' : disruptionState.status === 'risk' ? '#FDE047' : '#EF4444',
                 fillOpacity: 0.2,
                 strokeColor: disruptionState.status === 'safe' ? '#4ADE80' : disruptionState.status === 'risk' ? '#FDE047' : '#EF4444',
                 strokeOpacity: 0.8,
                 strokeWeight: 2,
               }}
             />
             
             {/* Mock safe zone away from user */}
             <Circle
               center={{ lat: userLoc.lat + 0.05, lng: userLoc.lng + 0.05 }}
               radius={2500}
               options={{ fillColor: '#4ADE80', fillOpacity: 0.1, strokeColor: '#4ADE80', strokeOpacity: 0.5, strokeWeight: 1 }}
             />

             {/* Mock warning zone */}
             <Circle
               center={{ lat: userLoc.lat - 0.05, lng: userLoc.lng - 0.05 }}
               radius={2000}
               options={{ fillColor: '#FDE047', fillOpacity: 0.1, strokeColor: '#FDE047', strokeOpacity: 0.5, strokeWeight: 1 }}
             />
          </GoogleMap>
        ) : (
          <div className="absolute inset-0 bg-primary/5 pattern-dots pattern-primary/10 pattern-size-4 opacity-50" />
        )}
        <div className={cn("absolute inset-0 transition-colors duration-1000 mix-blend-overlay", getStatusBg(), "opacity-40 pointer-events-none")} />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/40 to-background pointer-events-none" />
      </div>
      
      {/* Header */}
      <div className="pt-8 px-6 pb-6 border-b border-white/5 bg-background/50 backdrop-blur-xl sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="rounded-full bg-card/60 border border-border hover:bg-muted transition-all text-foreground w-11 h-11 shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground mb-0.5">Live Oracle</h1>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Real-time Telemetry</p>
          </div>
        </div>

        {/* Status Badge */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className={cn('p-5 rounded-[1.5rem] text-center border overflow-hidden relative group', getStatusColor())}>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
            <div className="relative z-10 flex flex-col items-center justify-center">
              <Activity className="w-5 h-5 mb-2 opacity-80 animate-pulse" />
              <p className="text-sm font-semibold opacity-90 uppercase tracking-widest mb-1 leading-none">{disruptionState.status}</p>
              <p className="text-xl font-extrabold tracking-tight">{getStatusText()}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Content */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="p-6 space-y-6"
      >
        {/* DCS Progress */}
        <motion.div variants={itemVariants} className="relative z-10">
          <Card className="p-6 bg-card/80 backdrop-blur-xl border-border rounded-[1.5rem] shadow-sm hover:shadow-md transition-all">
            <div className="space-y-4">
              <div className="flex items-end justify-between">
                <div>
                   <h3 className="text-lg font-bold tracking-tight mb-1 text-foreground">Disruption Core</h3>
                   <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">DCS Aggregate</p>
                </div>
                <span className="text-4xl font-extrabold text-foreground tracking-tighter">
                  {disruptionState.dcs}<span className="text-lg text-muted-foreground font-medium">/100</span>
                </span>
              </div>

              <div className="relative h-4 bg-muted border border-border rounded-full overflow-hidden shadow-inner">
                <motion.div
                  className={cn(
                    'absolute inset-y-0 left-0 transition-colors',
                    disruptionState.status === 'safe' && 'bg-accent shadow-[0_0_10px_currentColor]',
                    disruptionState.status === 'risk' && 'bg-warning shadow-[0_0_10px_currentColor]',
                    disruptionState.status === 'triggered' && 'bg-destructive shadow-[0_0_10px_currentColor]'
                  )}
                  initial={{ width: 0 }}
                  animate={{ width: `${disruptionState.dcs}%` }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                />
              </div>

              <div className="flex justify-between text-[11px] font-bold tracking-wider uppercase text-muted-foreground mt-2">
                <span>0 — Safe</span>
                <span>50 — Risk</span>
                <span>80+ — Trigger</span>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Indicators */}
        <motion.div variants={itemVariants} className="space-y-3 relative z-10">
          <h3 className="font-bold tracking-tight text-lg mb-4 text-foreground">Telemetry Streams</h3>

          <IndicatorCard
            icon={<Cloud className="w-5 h-5" />}
            label="Precipitation"
            value={`${disruptionState.rainfall}mm/h`}
            severity={disruptionState.rainfall > 50 ? 'high' : disruptionState.rainfall > 20 ? 'medium' : 'low'}
          />

          <IndicatorCard
            icon={<Wind className="w-5 h-5" />}
            label="Air Quality"
            value={disruptionState.aqi.toString()}
            severity={disruptionState.aqi > 300 ? 'high' : disruptionState.aqi > 200 ? 'medium' : 'low'}
          />

          <IndicatorCard
            icon={<TrendingDown className="w-5 h-5" />}
            label="Demand Volatility"
            value={`${disruptionState.orderDrop}%`}
            severity={disruptionState.orderDrop > 60 ? 'high' : disruptionState.orderDrop > 30 ? 'medium' : 'low'}
          />
        </motion.div>

        {/* Status Messages / Pipeline */}
        <AnimatePresence mode="wait">
          {disruptionState.status === 'safe' && (
            <motion.div
              key="safe"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="p-6 bg-accent/5 border-accent/20 rounded-[1.5rem] shadow-sm mt-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0 animate-pulse border border-accent/20">
                     <CheckCircle2 className="w-5 h-5 text-accent" />
                  </div>
                  <div className="mt-0.5">
                    <h4 className="font-bold tracking-tight text-foreground mb-1">Signals Nominal</h4>
                    <p className="text-[13px] font-medium text-muted-foreground leading-relaxed">
                      Micro-climates and order volumes are well within operating parameters. Shield algorithms are in passive monitoring mode.
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {disruptionState.status === 'risk' && (
            <motion.div
              key="risk"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="p-6 bg-warning/5 border-warning/20 rounded-[1.5rem] shadow-sm mt-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center flex-shrink-0 animate-bounce border border-warning/20">
                     <AlertTriangle className="w-5 h-5 text-warning" />
                  </div>
                  <div className="mt-0.5">
                    <h4 className="font-bold tracking-tight text-foreground mb-1">Pattern Deviation</h4>
                    <p className="text-[13px] font-medium text-muted-foreground leading-relaxed">
                      Telemetry indicates rising volatility. Threat model updated. Payout subsystems spinning up in standby mode.
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {disruptionState.status === 'triggered' && (
            <motion.div
              key="pipeline"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-6"
            >
              <Card className="p-6 bg-card/80 backdrop-blur-xl border-border rounded-[1.5rem] relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-[50px] pointer-events-none" />
                <div className="flex justify-between items-start mb-8 relative z-10">
                  <div>
                     <h3 className="font-bold tracking-tight text-lg flex items-center gap-2.5 mb-1 text-foreground">
                       <span className="relative flex h-3 w-3">
                         <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                         <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                       </span>
                       Settlement Engine
                     </h3>
                     <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Zero-Touch Pipeline</p>
                  </div>
                  <div className="text-right bg-muted/50 p-2 rounded-xl border border-border">
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mb-1">Analyzed</p>
                    <p className="text-2xl font-black font-mono text-primary leading-none tracking-tighter">{policiesScanned.toLocaleString()}</p>
                  </div>
                </div>
                
                <div className="relative border-l-2 border-border ml-4 space-y-8 pb-4 z-10">
                  
                  <PipelineStep 
                    title="DCS Threshold Exceeded"
                    subtitle="Condition >= 80 verified in geospatial zone"
                    isActive={['TRIGGERED', 'POLICY_CHECKED', 'FRAUD_PENDING', 'FRAUD_PASSED', 'PAYOUT_INITIATED', 'PAYOUT_SUCCESS'].includes(disruptionState.pipelineStatus)}
                  />

                  <PipelineStep 
                    title="Policy Ledger Match"
                    subtitle="Validating active coverage and shield state"
                    isActive={['POLICY_CHECKED', 'FRAUD_PENDING', 'FRAUD_PASSED', 'PAYOUT_INITIATED', 'PAYOUT_SUCCESS'].includes(disruptionState.pipelineStatus)}
                  />

                  <PipelineStep 
                    title="Fraud/Oracle Verification"
                    subtitle="Checking GPS & platform API signatures"
                    isActive={['FRAUD_PENDING', 'FRAUD_PASSED', 'PAYOUT_INITIATED', 'PAYOUT_SUCCESS'].includes(disruptionState.pipelineStatus)}
                    isLoading={disruptionState.pipelineStatus === 'FRAUD_PENDING'}
                  />

                  <PipelineStep 
                    title="Liquidity Released"
                    subtitle={['PAYOUT_SUCCESS'].includes(disruptionState.pipelineStatus) ? '₹600 credited instantly via UPI' : 'Processing transfer request...'}
                    isActive={['PAYOUT_INITIATED', 'PAYOUT_SUCCESS'].includes(disruptionState.pipelineStatus)}
                    isLoading={disruptionState.pipelineStatus === 'PAYOUT_INITIATED'}
                    isFinal={true}
                  />
                  
                </div>

                {disruptionState.pipelineStatus === 'PAYOUT_SUCCESS' && (
                  <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="mt-8 relative z-10 border-t border-border pt-6">
                    <Button onClick={() => navigate('/claims-history')} className="w-full h-12 rounded-xl font-bold tracking-wide">
                      View Transaction Hash
                    </Button>
                  </motion.div>
                )}
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function IndicatorCard({
  icon,
  label,
  value,
  severity,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  severity: 'low' | 'medium' | 'high';
}) {
  const getSeverityColor = () => {
    switch (severity) {
      case 'low': return 'border-accent/10 bg-accent/5 hover:bg-accent/10';
      case 'medium': return 'border-warning/10 bg-warning/5 hover:bg-warning/10';
      case 'high': return 'border-destructive/10 bg-destructive/5 hover:bg-destructive/10';
    }
  };

  const getSeverityTextColor = () => {
    switch (severity) {
      case 'low': return 'text-accent';
      case 'medium': return 'text-warning';
      case 'high': return 'text-destructive';
    }
  };

  return (
    <Card className={cn('p-4 rounded-2xl transition-colors duration-300 border shadow-sm', getSeverityColor())}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={cn('w-10 h-10 rounded-[10px] flex items-center justify-center bg-background border border-border shadow-inner', getSeverityTextColor())}>
            {icon}
          </div>
          <span className="font-bold tracking-tight text-foreground/90 text-[15px]">{label}</span>
        </div>
        <span className={cn('text-xl font-extrabold tracking-tighter drop-shadow-sm', getSeverityTextColor())}>{value}</span>
      </div>
    </Card>
  );
}

function PipelineStep({
  title, subtitle, isActive, isLoading, isFinal
}: {
  title: string; subtitle: string; isActive: boolean; isLoading?: boolean; isFinal?: boolean
}) {
  return (
    <div className="relative pl-8">
      <div className={cn(
        "absolute -left-[24px] top-1 w-12 h-12 rounded-full flex items-center justify-center border-4 border-card transition-colors duration-300 shadow-sm",
        isActive ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
      )}>
        {isLoading ? (
          <div className="w-5 h-5 rounded-full border-[3px] border-primary-foreground/30 border-t-primary-foreground animate-spin"/>
        ) : isActive ? (
          <CheckCircle2 className="w-6 h-6" />
        ) : (
          <div className="w-2.5 h-2.5 rounded-full bg-border" />
        )}
      </div>
      <div className={cn("transition-all duration-300 pt-1", isActive ? 'opacity-100 translate-x-0' : 'opacity-40 -translate-x-2')}>
        <h4 className="font-bold tracking-tight text-[15px] text-foreground">{title}</h4>
        <p className="text-[13px] font-medium text-muted-foreground mt-0.5 max-w-[90%] leading-relaxed">{subtitle}</p>
      </div>
    </div>
  );
}

