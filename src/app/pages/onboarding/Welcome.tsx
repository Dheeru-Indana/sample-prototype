import { useState, useRef } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Shield, TrendingUp, Zap, Clock, CloudRain, Wind, AlertTriangle, CheckCircle2, ChevronRight, Activity, FileCheck, Search, Banknote, MapPin } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { cn } from '../../components/ui/utils';
import { MOCK_CLAIMS, ADMIN_STATS } from '../../lib/mock-data';

export default function Welcome() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground overflow-x-hidden selection:bg-primary/20">
       <Navbar />
       <main>
          <HeroSection />
          <ProblemSection />
          <SolutionSection />
          <HowItWorksSection />
          <LiveSimulationSection />
          <PricingSection />
          <TrustSection />
          <FinalCTASection />
       </main>
    </div>
  )
}

function Navbar() {
  const navigate = useNavigate();
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg tracking-tight">GigKavacham</span>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/onboarding/phone?mode=login')} className="hidden sm:inline-flex">Login</Button>
          <Button onClick={() => navigate('/onboarding/phone?mode=register')}>Get Protected</Button>
        </div>
      </div>
    </header>
  );
}

function HeroSection() {
  const navigate = useNavigate();
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-20 px-6 overflow-hidden">
      <div className="absolute inset-0 bg-primary/5 pattern-dots pattern-primary/10 pattern-size-4 z-0"/>
      <div className="relative z-10 max-w-5xl mx-auto text-center space-y-8">
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent font-medium text-sm">
           <Zap className="w-4 h-4"/> India's 1st Parametric Insurance for Gig Workers
        </motion.div>
        <motion.h1 initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }} className="text-5xl md:text-7xl font-bold tracking-tight text-primary leading-tight">
          When rain stops work, <br/><span className="text-accent relative">income shouldn't stop.</span>
        </motion.h1>
        <motion.p initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }} className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          GigKavacham tracks live weather and disruptions in your delivery zone. When conditions cross the safety threshold, payouts are sent instantly to your UPI. 
          <span className="block font-semibold mt-2 text-foreground">No claims. No questions. No wait.</span>
        </motion.p>
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }} className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
           <Button onClick={() => navigate('/onboarding/phone?mode=register')} size="lg" className="h-14 px-8 text-lg w-full sm:w-auto shadow-lg shadow-primary/25">
             Get Protected in 60s <ChevronRight className="ml-2 w-5 h-5"/>
           </Button>
           <Button variant="outline" onClick={() => navigate('/admin/login')} size="lg" className="h-14 px-8 text-lg w-full sm:w-auto bg-background/50 backdrop-blur-sm">
             View Admin Demo
           </Button>
        </motion.div>
      </div>

      <motion.div animate={{ y:[0,-20,0] }} transition={{ repeat:Infinity, duration:4, ease:"easeInOut" }} className="absolute right-[10%] top-1/4 w-64 h-64 bg-accent/20 rounded-full blur-3xl pointer-events-none"/>
      <motion.div animate={{ y:[0,30,0] }} transition={{ repeat:Infinity, duration:5, ease:"easeInOut" }} className="absolute left-[10%] bottom-1/4 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none"/>
    </section>
  )
}

function ProblemSection() {
  return (
    <section className="py-24 px-6 bg-muted/30">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-primary mb-6">The Old Way is Broken</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Traditional insurance wasn't built for the daily reality of gig work.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <motion.div initial={{ opacity:0, x:-20 }} whileInView={{ opacity:1, x:0 }} viewport={{ once:true }} className="bg-destructive/10 border border-destructive/20 rounded-3xl p-8 space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-destructive/10 rounded-bl-full"/>
            <h3 className="text-2xl font-semibold text-destructive">Traditional Insurance</h3>
            <ul className="space-y-4">
              <li className="flex items-center gap-3"><AlertTriangle className="text-destructive/70 w-5 h-5"/> Requires hours of manual claim filing</li>
              <li className="flex items-center gap-3"><AlertTriangle className="text-destructive/70 w-5 h-5"/> Hidden exclusions and physical proofs</li>
              <li className="flex items-center gap-3"><AlertTriangle className="text-destructive/70 w-5 h-5"/> Takes 30-90 days for settlement</li>
              <li className="flex items-center gap-3"><AlertTriangle className="text-destructive/70 w-5 h-5"/> Demands high annual upfront premiums</li>
            </ul>
          </motion.div>

          <motion.div initial={{ opacity:0, x:20 }} whileInView={{ opacity:1, x:0 }} viewport={{ once:true }} className="bg-accent/10 border border-accent/20 rounded-3xl p-8 space-y-6 relative overflow-hidden shadow-xl shadow-accent/5">
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-bl-full"/>
            <h3 className="text-2xl font-semibold text-accent">GigKavacham</h3>
            <ul className="space-y-4 font-medium">
              <li className="flex items-center gap-3"><CheckCircle2 className="text-accent w-5 h-5"/> Zero touch. No claims to file ever.</li>
              <li className="flex items-center gap-3"><CheckCircle2 className="text-accent w-5 h-5"/> Built purely on live weather/API data</li>
              <li className="flex items-center gap-3"><CheckCircle2 className="text-accent w-5 h-5"/> Instant UPI transfer within 10 minutes</li>
              <li className="flex items-center gap-3"><CheckCircle2 className="text-accent w-5 h-5"/> Bite-sized weekly auto-debit payments</li>
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function SolutionSection() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
        <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} className="space-y-8">
          <h2 className="text-4xl md:text-5xl font-bold text-primary leading-tight">Driven by Data.<br/>Powered by AI.</h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            We continuously monitor real-time environmental APIs (IMD, AQI boards) and platform indicators (Swiggy/Zomato down-detector). 
            When conditions make it impossible or dangerous to work, our AI models declare a Disruption Condition. 
          </p>
          <div className="space-y-4">
            <div className="flex bg-card border border-border rounded-xl p-4 gap-4 items-center shadow-sm">
               <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center"><CloudRain className="text-primary w-6 h-6"/></div>
               <div><p className="font-semibold text-lg">Live Rainfall Tracking</p><p className="text-sm text-muted-foreground">Thresholds adaptive per city tech grid</p></div>
            </div>
            <div className="flex bg-card border border-border rounded-xl p-4 gap-4 items-center shadow-sm">
               <div className="w-12 h-12 rounded-full bg-warning/10 flex items-center justify-center"><Wind className="text-warning w-6 h-6"/></div>
               <div><p className="font-semibold text-lg">AQI & Heatwave Alerts</p><p className="text-sm text-muted-foreground">Protecting health when alerts reach severe levels</p></div>
            </div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity:0, scale:0.95 }} whileInView={{ opacity:1, scale:1 }} viewport={{ once:true }} className="relative h-full flex items-center justify-center">
          {/* Abstract visual representation of a signal turning into money */}
          <div className="w-full aspect-square max-w-md rounded-full border border-border/50 flex flex-col items-center justify-center relative bg-gradient-to-br from-card to-muted/20 shadow-2xl">
            <div className="absolute inset-4 rounded-full border border-dashed border-primary/20 animate-spin-slow"/>
            <div className="absolute inset-12 rounded-full border border-accent/20 animate-reverse-spin"/>
            
            <Activity className="w-16 h-16 text-primary mb-4 animate-pulse"/>
            <div className="text-center">
               <span className="text-3xl font-bold text-foreground">DCS Engine</span>
               <p className="text-sm text-muted-foreground mt-1">Realtime Disruption Scoring</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

function HowItWorksSection() {
  const steps = [
    { title: "Trigger Activated", icon: <Activity className="w-6 h-6"/>, desc: "DCS Score exceeds 0.70 via verified Oracle data." },
    { title: "Policy Check", icon: <FileCheck className="w-6 h-6"/>, desc: "AI verifies geo-fence and active policy parameters." },
    { title: "Fraud Verification", icon: <Search className="w-6 h-6"/>, desc: "Cross-references GPS consistency and platform activity." },
    { title: "Payout Released", icon: <Banknote className="w-6 h-6"/>, desc: "Coverage amount drops straight into your UPI ID." },
  ];

  return (
    <section className="py-24 px-6 bg-primary text-primary-foreground relative overflow-hidden">
      <div className="absolute inset-0 pattern-dots pattern-white/10 pattern-size-4"/>
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-white">The Zero-Touch Pipeline</h2>
          <p className="text-lg text-primary-foreground/80 max-w-2xl mx-auto">Watch how a disruption turns into a payout within seconds, completely automated.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {steps.map((step, i) => (
            <motion.div 
              key={i}
              initial={{ opacity:0, y:30 }}
              whileInView={{ opacity:1, y:0 }}
              viewport={{ once:true, margin:"-50px" }}
              transition={{ delay: i * 0.2 }}
              className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl relative"
            >
              {i < 3 && <div className="hidden md:block absolute top-1/2 -right-6 w-4 h-0.5 bg-white/30"/>}
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mb-6 shadow-inner text-white">
                {step.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2 text-white">Step {i+1}: {step.title}</h3>
              <p className="text-sm text-primary-foreground/80 leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function LiveSimulationSection() {
  const [dcs, setDcs] = useState(45);
  const isTriggered = dcs >= 70;

  return (
    <section className="py-24 px-6">
      <div className="max-w-4xl mx-auto text-center space-y-12">
        <div>
          <h2 className="text-3xl md:text-5xl font-bold text-primary mb-6">Experience the Simulation</h2>
          <p className="text-lg text-muted-foreground">Adjust the environmental disruption below to see our engine react instantly.</p>
        </div>

        <div className="bg-card border border-border p-8 rounded-3xl shadow-xl">
          <h3 className="text-2xl font-semibold mb-6">Disruption Condition Score (DCS)</h3>
          
          <div className="mb-12 relative">
            <input 
              type="range" 
              min="0" max="100" 
              value={dcs} 
              onChange={(e) => setDcs(parseInt(e.target.value))}
              className="w-full h-3 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
            />
            <div className="flex justify-between mt-2 text-sm text-muted-foreground font-medium">
              <span>0 (Clear Sky)</span>
              <span>50 (Moderate Risk)</span>
              <span className="text-destructive">100 (Severe Disruption)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className={cn("p-6 rounded-2xl border transition-colors", isTriggered ? "bg-destructive/10 border-destructive" : "bg-muted/50 border-border")}>
              <p className="text-sm text-muted-foreground mb-1">Status</p>
              <p className={cn("text-2xl font-bold", isTriggered ? "text-destructive" : "text-foreground")}>
                {isTriggered ? "TRIGGER ACTIVATED" : "Monitoring Conditions"}
              </p>
            </div>
            <div className={cn("p-6 rounded-2xl border transition-colors", isTriggered ? "bg-accent/10 border-accent origin-bottom" : "bg-muted/50 border-border opacity-50")}>
               <p className="text-sm text-muted-foreground mb-1">Payout Action</p>
               <p className={cn("text-2xl font-bold flex items-center justify-center gap-2", isTriggered ? "text-accent" : "text-foreground")}>
                 {isTriggered ? <><CheckCircle2 className="w-6 h-6"/> ₹600 Released</> : "Standby..."}
               </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function PricingSection() {
  const [tier, setTier] = useState("Tier 1 (Metro)");
  const [earnings, setEarnings] = useState("₹500 - ₹800");
  const [premium, setPremium] = useState<number | null>(null);
  const [benefit, setBenefit] = useState<number | null>(null);

  const calculatePremium = () => {
    let base = 75;
    let multiplier = 1;
    let cover = 3500;
    
    if (tier.includes("Tier 2")) { base -= 15; multiplier = 0.9; }
    if (tier.includes("Tier 3")) { base -= 25; multiplier = 0.8; }
    
    if (earnings.includes("1200+")) { base += 20; cover += 2500; }
    else if (earnings.includes("800 -")) { base += 10; cover += 1500; }

    const finalPremium = Math.round((base - 5) * multiplier); // Simple safety discount minus 5
    setPremium(finalPremium);
    setBenefit(cover);
  };

  return (
    <section className="py-24 px-6 bg-muted/30">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-16 items-center">
         <motion.div initial={{ opacity:0, x:-20 }} whileInView={{ opacity:1, x:0 }} viewport={{ once:true }} className="flex-1 space-y-6">
           <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-medium text-sm">
             AI Premium Engine
           </div>
           <h2 className="text-4xl md:text-5xl font-bold text-primary leading-tight">Hyper-personalized Pricing.</h2>
           <p className="text-lg text-muted-foreground">
             Instead of rigid monthly costs, our AI calculates an affordable weekly premium tailored to your exact delivery tier and risk exposure.
           </p>
           <ul className="space-y-4 pt-4">
             <li className="flex items-center gap-3"><MapPin className="text-primary w-5 h-5"/> City Tier discounting reduces cost for Tier 2/3 workers.</li>
             <li className="flex items-center gap-3"><Shield className="text-primary w-5 h-5"/> GigKavacham Shield Score lowers premiums for safe activity.</li>
           </ul>
         </motion.div>

         <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} className="flex-1 w-full max-w-md bg-card border border-border rounded-3xl p-8 shadow-xl">
           <h3 className="text-2xl font-semibold mb-6">Calculate Your Protection</h3>
           
           <div className="space-y-6 mb-8">
             <div>
               <label className="text-sm font-medium">City Tier</label>
               <select value={tier} onChange={(e) => setTier(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-1">
                 <option>Tier 1 (Metro)</option>
                 <option>Tier 2 (Emerging)</option>
                 <option>Tier 3 (Suburban)</option>
               </select>
             </div>
             <div>
               <label className="text-sm font-medium">Declared Daily Earnings</label>
               <select value={earnings} onChange={(e) => setEarnings(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-1">
                 <option>₹500 - ₹800</option>
                 <option>₹800 - ₹1200</option>
                 <option>₹1200+</option>
               </select>
             </div>
             
             <Button onClick={calculatePremium} className="w-full h-11 text-base">Check Now</Button>
           </div>

           {premium !== null && (
             <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
               <div className="p-6 bg-primary/5 rounded-[1.5rem] border border-primary/20 text-center">
                  <p className="text-sm text-muted-foreground mb-1">Estimated Weekly Premium</p>
                  <p className="text-4xl font-bold text-primary">₹{premium}</p>
                  <p className="text-xs text-muted-foreground mt-2">Deducted automatically</p>
               </div>
               
               <div className="p-4 bg-accent/5 rounded-2xl border border-accent/20 flex flex-col items-center justify-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Estimated Weekly Benefit</p>
                  <p className="text-2xl font-bold text-accent tracking-tight">₹{benefit}</p>
               </div>
             </motion.div>
           )}
         </motion.div>
      </div>
    </section>
  )
}

function TrustSection() {
  return (
    <section className="py-24 px-6 border-t border-border">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <h2 className="text-3xl md:text-5xl font-bold text-primary">Built on Absolute Integrity.</h2>
        <p className="text-lg text-muted-foreground">
          We process over ₹{(ADMIN_STATS.totalPayouts / 100000).toFixed(1)}L in fast settlements with a 100% fraud-free architecture.
          Our decentralized risk verifiers use government datasets (IMD, CPCB) ensuring zero bias.
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8">
          <div className="p-6 bg-card border border-border rounded-2xl">
            <h4 className="text-3xl font-bold text-accent mb-2">12k+</h4>
            <p className="text-sm font-medium">Active Partners</p>
          </div>
          <div className="p-6 bg-card border border-border rounded-2xl">
            <h4 className="text-3xl font-bold text-accent mb-2">~10m</h4>
            <p className="text-sm font-medium">Avg Settlement Time</p>
          </div>
          <div className="p-6 bg-card border border-border rounded-2xl">
            <h4 className="text-3xl font-bold text-accent mb-2">99.9%</h4>
            <p className="text-sm font-medium">Uptime Verification</p>
          </div>
        </div>
      </div>
    </section>
  )
}

function FinalCTASection() {
  const navigate = useNavigate();
  return (
    <section className="py-32 px-6 bg-primary text-primary-foreground text-center relative overflow-hidden">
      <div className="absolute inset-0 pattern-dots pattern-white/10 pattern-size-4"/>
      <div className="relative z-10 max-w-3xl mx-auto space-y-8">
         <h2 className="text-4xl md:text-6xl font-bold text-white">Stop taking weather risks alone.</h2>
         <p className="text-xl text-primary-foreground/80">Join thousands of smart gig workers today and secure your weekly earnings instantly.</p>
         <Button onClick={() => navigate('/onboarding/phone')} size="lg" className="h-16 px-12 text-xl bg-white text-primary hover:bg-white/90">
           Start Your Protection Now
         </Button>
      </div>
    </section>
  )
}

