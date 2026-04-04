import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { ArrowLeft, Cloud, Wind, TrendingDown, CheckCircle2, AlertTriangle, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { useDcs } from '../../../hooks/useDcs';
import { cn } from '../../components/ui/utils';
// @ts-ignore
import confetti from 'canvas-confetti';
import { simulatePipeline } from '../../lib/pipeline';

import { GoogleMap, useJsApiLoader, Circle, Marker } from '@react-google-maps/api';

export default function DisruptionLive() {
  const navigate = useNavigate();
  const { disruptionState, setDisruptionState, user, userData } = useApp();
  const [policiesScanned, setPoliciesScanned] = useState(0);
  const { dcsOutput, loading: dcsLoading } = useDcs(userData?.city_tier || 'Tier 1', user?.id as any);

  // @ts-ignore
  const rawKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const apiKey = (typeof rawKey === 'string' ? rawKey.trim() : '');
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-live',
    googleMapsApiKey: apiKey,
  });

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
            const address = `${userData?.area || ''} ${userData?.city || ''} India`.trim();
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
         const address = `${userData?.area || ''} ${userData?.city || ''} India`.trim();
         if (address.length > 5) {
           geocoder.geocode({ address }, (results: any, status: any) => {
             if (status === 'OK' && results?.[0]) {
               setUserLoc({ lat: results[0].geometry.location.lat(), lng: results[0].geometry.location.lng() });
             }
           });
         }
      }
    }
  }, [isLoaded, userData?.area, userData?.city]);

  const getStatusColor = () => {
    switch (dcsOutput?.riskColor) {
      case 'green': return 'bg-accent border-accent/30 text-accent-foreground shadow-[0_0_20px_rgba(34,197,94,0.3)]';
      case 'amber': return 'bg-warning border-warning/30 text-warning-foreground shadow-[0_0_20px_rgba(234,179,8,0.3)]';
      case 'red': return 'bg-destructive border-destructive/30 text-destructive-foreground shadow-[0_0_20px_rgba(239,68,68,0.3)]';
      default: return 'bg-accent border-accent/30 text-accent-foreground shadow-[0_0_20px_rgba(34,197,94,0.3)]';
    }
  };

  const getStatusBg = () => {
    switch (dcsOutput?.riskColor) {
      case 'green': return 'bg-accent/10';
      case 'amber': return 'bg-warning/10';
      case 'red': return 'bg-destructive/10';
      default: return 'bg-accent/10';
    }
  };

  const getStatusText = () => {
    switch (dcsOutput?.riskColor) {
      case 'green': return 'Stable Environment';
      case 'amber': return 'DCS Anomaly Detected';
      case 'red': return 'Trigger Mode Active';
      default: return 'Stable Environment';
    }
  };

  const SIGNALS = [
    { key: 'rainfall', label: 'Precipitation', icon: '🌧️', unit: '%', color: 'blue' },
    { key: 'aqi', label: 'Air Quality Index', icon: '💨', unit: '', color: 'purple' },
    { key: 'heat', label: 'Heat Stress', icon: '🌡️', unit: '%', color: 'orange' },
    { key: 'orderDrop', label: 'Demand Volatility', icon: '📉', unit: '%', color: 'amber' },
    { key: 'socialDisruption', label: 'Social Disruption', icon: '⚠️', unit: '%', color: 'red' },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  } as any;
  
  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 10 },
    show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  } as any;

  return (
    <div className="relative w-full min-h-screen pb-12 font-sans selection:bg-primary/20">
      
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
                { "featureType": "road", "elementType": "geometry.stroke", "stylers": [{"color": "#334155"}] },
                { "featureType": "poi", "stylers": [{"visibility": "off"}] },
                { "featureType": "transit", "stylers": [{"visibility": "off"}] }
              ]
            }}
          >
             {/* Main User Risk Zone */}
             <Circle
               center={userLoc}
               radius={3000}
               options={{
                 fillColor: dcsOutput?.riskColor === 'green' ? '#4ADE80' : dcsOutput?.riskColor === 'amber' ? '#FDE047' : '#EF4444',
                 fillOpacity: 0.2,
                 strokeColor: dcsOutput?.riskColor === 'green' ? '#4ADE80' : dcsOutput?.riskColor === 'amber' ? '#FDE047' : '#EF4444',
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

      {/* DCS PANEL on top */}
      <div className="relative z-20 mx-auto w-full">
      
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
              <p className="text-sm font-semibold opacity-90 uppercase tracking-widest mb-1 leading-none">{dcsOutput?.riskLabel}</p>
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
                <div className="text-right">
                  <span className="text-5xl font-bold font-[JetBrains_Mono] text-foreground">
                    {dcsOutput?.currentDcs ?? '--'}
                  </span>
                  <span className="text-muted-foreground text-lg">/100</span>
                  
                  <div className="mt-1">
                    <span className={`text-sm font-semibold px-3 py-1 rounded-full inline-block ${dcsOutput?.riskColor === 'red' ? 'bg-red-500/20 text-red-500' : dcsOutput?.riskColor === 'amber' ? 'bg-amber-500/20 text-amber-500' : 'bg-green-500/20 text-green-500'}`}>
                      {dcsOutput?.riskLabel || 'Loading...'}
                    </span>
                  </div>
                </div>
              </div>

              {dcsOutput?.explanation && (
                <p className="text-xs text-muted-foreground mt-3 text-center max-w-sm mx-auto">
                  {dcsOutput.explanation}
                </p>
              )}

              <div className="mt-4 text-center pb-2 border-b border-border/30">
                <span className="text-xs text-muted-foreground">Next window forecast:</span>
                <span className="text-sm font-bold font-[JetBrains_Mono] text-foreground ml-1">{dcsOutput?.forecastDcs ?? '--'}/100</span>
                <span className="text-xs text-muted-foreground ml-2">
                  ({dcsOutput ? Math.round(dcsOutput.disruptionProbability * 100) : '--'}% disruption probability)
                </span>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Indicators */}
        <motion.div variants={itemVariants} className="space-y-3 relative z-10 bg-card rounded-[1.5rem] p-6 border border-border shadow-sm">
          <h3 className="font-bold tracking-tight text-lg mb-4 text-foreground">Telemetry Streams</h3>

          {SIGNALS.map(signal => (
            <div key={signal.key} className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
              <div className="flex items-center gap-3">
                <span className="text-lg">{signal.icon}</span>
                <span className="text-sm font-medium text-foreground">{signal.label}</span>
              </div>
              <div className="flex items-center gap-2">
                {dcsLoading ? (
                  <div className="w-8 h-4 bg-muted animate-pulse rounded" />
                ) : (
                  <>
                    <div className="w-24 bg-muted rounded-full h-1.5 overflow-hidden">
                      <div
                        className="h-1.5 rounded-full bg-primary transition-all duration-1000"
                        style={{ width: `${(dcsOutput?.signals as any)?.[signal.key] || 0}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold text-primary font-[JetBrains_Mono] w-12 text-right">
                      {(dcsOutput?.signals as any)?.[signal.key] ?? '--'}{signal.unit}
                    </span>
                  </>
                )}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Status Messages / Pipeline */}
        <AnimatePresence mode="wait">
          {dcsOutput?.riskColor === 'green' && (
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

          {dcsOutput?.riskColor === 'amber' && (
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

          {dcsOutput?.riskColor === 'red' && (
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
