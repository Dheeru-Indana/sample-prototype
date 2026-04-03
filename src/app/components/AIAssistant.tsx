import { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, Bot, Loader2 } from 'lucide-react';
import { cn } from './ui/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';

export function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'assistant', text: string}[]>([
    { role: 'assistant', text: "Hello! I am the Kavach-AI Oracle Assistant. Ask me anything about your Policy, Claims, Pricing, Risk Engines, or our Platform." }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const { userData, disruptionState, policies } = useApp();
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const getDynamicQA = () => {
    const cityName = userData?.city ? userData.city.charAt(0).toUpperCase() + userData.city.slice(1) : 'your current location';
    const activePolicy = policies[policies.length - 1];
    const mono = (val: any) => `<span style="font-family: 'JetBrains Mono', monospace; font-weight: bold; letter-spacing: -0.02em;">${val}</span>`;
    
    return [
      { category: "policy", keywords: ['cancel', 'modify', 'policy', 'term', 'renewal', 'coverage'], a: `Your GigKavacham policy provides deterministic coverage. Currently, you are protected under the ${mono(userData?.selectedPlan?.toUpperCase() || 'STANDARD')} plan. You can modify basic details or cancel from the 'Policy Control' command center.` },
      { category: "claims", keywords: ['payout', 'claim', 'settlement', 'money', 'receive', 'trigger'], a: `Payouts trigger when weather APIs report extreme conditions matching policy thresholds. There are zero manual human approvals. In ${cityName}, your active policy max payout is ₹${mono(activePolicy?.max_payout || 5000)}. If DCS reaches ${mono('80')}, the blockchain releases funds instantly.` },
      { category: "pricing", keywords: ['premium', 'price', 'cost', 'pay', 'monthly', 'fee'], a: `Your premium is priced dynamically using your City Tier (${mono(userData?.city_tier || 3)}), Zone risk profile, and Safety Score. Because you operate in ${userData?.zone || 'a high-demand zone'}, we apply specific $+/- factors. You can view the exact breakdown of your premium on the Plan Selection page.` },
      { category: "risk", keywords: ['dcs', 'risk', 'disruption', 'score', 'condition', 'aqi', 'rainfall'], a: `DCS stands for Disruption Condition Score. It's a real-time index (${mono('0-100')}). Right now, your local telemetry (${cityName}) indicates a DCS of ${mono(disruptionState.dcs + '/100')}. We are currently tracking ${mono(disruptionState.rainfall + 'mm/h')} of rainfall and an AQI index of ${mono(disruptionState.aqi)}. Your current status is evaluated as: <span class="font-bold text-primary">${disruptionState.status.toUpperCase()}</span>.` },
      { category: "platform", keywords: ['legit', 'real', 'scam', 'company', 'gigkavacham', 'support', 'help', 'app'], a: "GigKavacham is a fully decentralized, real-time parametric insurance platform that uses Oracle API data and zero-touch claim processing to ensure instant, undeniable payouts directly to your UPI ID." }
    ];
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, isOpen]);

  const handleSend = (text: string) => {
    if (!text.trim()) return;
    
    setMessages(prev => [...prev, { role: 'user', text }]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const lower = text.toLowerCase();
      let response = "I primarily answer questions across 5 core categories: Policy, Claims, Pricing, Risk, and Platform Operations. Could you rephrase your question?";
      
      const dynamicQA = getDynamicQA();

      for (const item of dynamicQA) {
        if (item.keywords.some(kw => lower.includes(kw))) {
          response = item.a;
          break;
        }
      }

      setIsTyping(false);
      setMessages(prev => [...prev, { role: 'assistant', text: response }]);
    }, 1200);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-20 right-6 sm:bottom-6 z-50 px-5 py-3.5 rounded-full bg-gradient-to-r from-indigo-600 to-primary text-primary-foreground shadow-2xl hover:shadow-indigo-500/25 hover:scale-105 transition-all flex items-center gap-2 font-bold tracking-wide border border-border",
          isOpen ? "hidden" : "flex"
        )}
      >
        <Sparkles className="w-5 h-5 animate-pulse text-primary-foreground/80" />
        <span>Ask AI</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-20 right-6 sm:bottom-6 z-50 w-[340px] sm:w-[380px] h-[500px] bg-card/95 backdrop-blur-xl border border-white/10 rounded-[2rem] shadow-2xl shadow-black/50 flex flex-col overflow-hidden"
          >
            {/* Header (Sticky) */}
            <div className="bg-primary/10 p-4 px-5 flex items-center justify-between border-b border-border shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-foreground tracking-tight">Ask AI</h3>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-widest flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                     Online
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)} 
                className="w-8 h-8 rounded-full hover:bg-muted flex items-center justify-center transition-colors text-muted-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chat History (Scrollable) */}
            <div className="flex-1 p-5 overflow-y-auto flex flex-col gap-4 bg-gradient-to-b from-transparent to-background/50 custom-scrollbar">
              {messages.map((msg, idx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={idx} 
                  className={cn("flex w-full", msg.role === 'user' ? "justify-end" : "justify-start")}
                >
                   {msg.role === 'assistant' && (
                     <div className="w-7 h-7 rounded-full bg-muted border border-border flex items-center justify-center mr-2 shrink-0 mt-1">
                        <Bot className="w-3.5 h-3.5 text-muted-foreground" />
                     </div>
                   )}
                   <div 
                     className={cn(
                       "max-w-[80%] p-3.5 text-[13px] leading-relaxed shadow-sm", 
                       msg.role === 'user' 
                         ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm font-medium" 
                         : "bg-muted border border-border text-foreground rounded-2xl rounded-tl-sm"
                     )}
                     dangerouslySetInnerHTML={{ __html: msg.text }}
                   />
                </motion.div>
              ))}
              
              {isTyping && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex w-full justify-start"
                >
                  <div className="w-7 h-7 rounded-full bg-muted border border-border flex items-center justify-center mr-2 shrink-0 mt-1">
                     <Bot className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                  <div className="bg-muted border border-border rounded-2xl rounded-tl-sm px-4 py-3.5 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggested Prompts (Scrollable horizontal) */}
            <div className="px-4 py-3 flex gap-2 overflow-x-auto no-scrollbar border-t border-border shrink-0 bg-background/50">
              {getDynamicQA().map((q, i) => (
                <button 
                  key={i} 
                  onClick={() => handleSend("Tell me about " + q.category)}
                  disabled={isTyping}
                  className="whitespace-nowrap px-3.5 py-1.5 bg-muted border border-border text-foreground rounded-full text-[11px] font-semibold hover:bg-muted/80 transition-all disabled:opacity-50 capitalize"
                >
                  {q.category}
                </button>
              ))}
            </div>

            {/* Input Form (Sticky Footer) */}
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
              className="p-3 bg-card border-t border-border flex items-center gap-2 shrink-0"
            >
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask AI..."
                disabled={isTyping}
                className="flex-1 bg-background border border-border px-4 py-2.5 rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all disabled:opacity-50"
              />
              <button 
                type="submit" 
                disabled={!input.trim() || isTyping} 
                className="w-10 h-10 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl flex items-center justify-center disabled:opacity-50 transition-colors shrink-0"
              >
                {isTyping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 -ml-0.5" />}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
