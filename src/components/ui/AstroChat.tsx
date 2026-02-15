import { useState, useRef, useEffect } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";

export const AstroChat = ({ isVisible, currentBody }: { isVisible: boolean, currentBody?: string }) => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  // ✅ Optimized Typewriter Effect
  const typeMessage = (fullText: string) => {
    let currentText = "";
    let index = 0;
    setMessages(prev => [...prev, { role: "model", text: "" }]);

    const interval = setInterval(() => {
      if (index < fullText.length) {
        currentText += fullText[index];
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1].text = currentText;
          return updated;
        });
        index++;
      } else {
        clearInterval(interval);
      }
    }, 10);
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    // ✅ FORCE ENVIRONMENT HANDSHAKE
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "AIzaSyARlSaV0X-61mMspSf2hDExfntE9Mo4bYY";
    
    setMessages(prev => [...prev, { role: "user", text: input }]);
    setInput("");
    setLoading(true);

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      
      // ✅ STABLE MODEL CONFIGURATION
      // Using 'gemini-1.5-flash' without version suffixes is the most reliable for v1beta
      const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash" 
      });

      // PS01 Mission persona for educational impact
      const prompt = `System: You are the Astropedia AI Commander. Provide scientific, simplified explanations for students. Context: Viewing ${currentBody || 'Deep Space'}. User: ${input}`;
      
      const result = await model.generateContent(prompt);
      const response = await result.response;
      
      setLoading(false);
      typeMessage(response.text()); // Trigger the typewriter effect
    } catch (error: any) {
      setLoading(false);
      console.error("Transmission Failure:", error);
      // Fulfills PS01 requirement for reliable user feedback
      setMessages(prev => [...prev, { 
        role: "error", 
        text: "UPLINK FAILURE: Model mismatch. Please clear Turbopack cache and restart." 
      }]);
    }
  };

  return (
    <div className={`fixed inset-x-0 bottom-0 z-[150] pointer-events-none flex flex-col items-start p-10 font-mono transition-all duration-1000 
      ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}`}>
      
      {/* 📊 LEFT MESSAGE BOX (Replies) */}
      <div ref={scrollRef} className="pointer-events-auto w-[400px] h-[250px] bg-black/60 backdrop-blur-3xl border-l-2 border-blue-500 p-6 mb-8 overflow-y-auto custom-scrollbar flex flex-col gap-4 shadow-2xl">
        <p className="text-[8px] text-blue-400 font-black uppercase tracking-[0.4em] mb-2 border-b border-white/10 pb-2">AI COMMS_LINK ACTIVE</p>
        {messages.map((msg, i) => (
          <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <span className="text-[7px] text-slate-500 uppercase mb-1">{msg.role === 'user' ? 'USER' : 'FLIGHT_DIRECTOR'}</span>
            <div className={`max-w-[90%] p-3 rounded-sm text-[11px] leading-relaxed ${msg.role === 'user' ? 'bg-blue-600/20 border border-blue-500/30' : 'bg-white/5 border border-white/10 text-blue-100'}`}>
              {msg.text}
            </div>
          </div>
        ))}
        {loading && <div className="text-[10px] text-blue-400 animate-pulse uppercase">Decrypting Satellite Data...</div>}
      </div>

      {/* 🕹 BOTTOM INPUT BAR */}
      <div className="pointer-events-auto w-full max-w-3xl mx-auto bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-full p-2 flex items-center gap-4 shadow-2xl group hover:border-blue-500/30 transition-all">
        <input 
          type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="COMMAND LINK: ASK ABOUT SPACE SIGNIFICANCE..."
          className="flex-1 bg-transparent border-none outline-none px-6 text-[11px] font-black uppercase tracking-widest placeholder:text-slate-600 text-white"
        />
        <button onClick={handleSend} className="bg-blue-600 hover:bg-blue-500 px-10 py-3 rounded-full text-[10px] font-black tracking-[0.2em] uppercase transition-all active:scale-95">EXECUTE</button>
      </div>
    </div>
  );
};