import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, Send, Sparkles } from "lucide-react";
import { COUNTRIES } from "@/data";
import { Tap, spring } from "@/components/ui";
import { useStore } from "@/store";

interface M {
  id: number;
  from: "me" | "ai";
  text: string;
}

export function Agent() {
  const { pop, clients } = useStore();
  const [msgs, setMsgs] = useState<M[]>([
    { id: 1, from: "ai", text: "Hi Nasim 👋 I'm your First Fly AI agent. Ask me about visa requirements, fees, processing times or your pipeline." },
  ]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), [msgs, busy]);

  const answer = (q: string) => {
    const l = q.toLowerCase();
    const c = COUNTRIES.find((x) => l.includes(x.name.toLowerCase()));
    if (c) return `${c.name}: ${c.visas.join(", ")}.\nProcessing: ${c.processing}. Government fees: ${c.fee}.`;
    if (/lead|pipeline|status|client/.test(l)) {
      const by = (s: string) => clients.filter((x) => x.status === s).length;
      return `Pipeline: ${clients.length} clients · ${by("Lead")} leads · ${by("Pending")} pending · ${by("In Process")} in process · ${by("In Review")} in review · ${by("Approved")} approved.`;
    }
    if (/doc|passport|require/.test(l)) return "Standard checklist: passport (6+ months validity), passport photo, bank statement, travel insurance and an invitation or itinerary.";
    return "I can help with: country visa info (e.g. “Turkey visa”), your pipeline status, or document checklists.";
  };

  const send = (t = text) => {
    if (!t.trim() || busy) return;
    setMsgs((m) => [...m, { id: Date.now(), from: "me", text: t.trim() }]);
    setText("");
    setBusy(true);
    setTimeout(() => {
      setMsgs((m) => [...m, { id: Date.now() + 1, from: "ai", text: answer(t) }]);
      setBusy(false);
    }, 1000);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-2 px-3 pb-2 pt-1">
        <Tap onClick={pop} className="flex h-10 w-10 items-center justify-center" aria-label="Back">
          <ChevronLeft size={28} strokeWidth={2.2} />
        </Tap>
        <span className="glass-blue flex h-[38px] w-[38px] items-center justify-center rounded-full">
          <Sparkles size={19} />
        </span>
        <div className="leading-tight">
          <div className="text-[17px] font-bold">AI Agent</div>
          <div className="text-[12.5px] text-[#1fa24a]">● Online</div>
        </div>
      </div>
      <div className="no-scrollbar flex flex-1 flex-col gap-2 overflow-y-auto px-4 py-2">
        <AnimatePresence initial={false}>
          {msgs.map((m) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 14, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring} className={`flex ${m.from === "me" ? "justify-end" : ""}`}>
              <div className={`max-w-[82%] whitespace-pre-line rounded-[20px] px-3.5 py-2.5 text-[15px] leading-snug ${m.from === "me" ? "glass-blue rounded-br-[6px]" : "glass rounded-bl-[6px]"}`}>{m.text}</div>
            </motion.div>
          ))}
          {busy && (
            <motion.div key="t" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex">
              <div className="glass flex gap-1 rounded-[20px] rounded-bl-[6px] px-4 py-3.5">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-[7px] w-[7px] rounded-full bg-[#7c8aa3]" style={{ animation: `typing 1.1s ${i * 0.15}s infinite` }} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={endRef} />
      </div>
      <div className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto px-4 pb-2">
        {["Australia visa info", "Turkey visa", "Pipeline status", "Document checklist"].map((s) => (
          <Tap key={s} onClick={() => send(s)} className="glass-thin whitespace-nowrap rounded-full px-3.5 py-[7px] text-[13px] font-medium text-[#33425e]">
            {s}
          </Tap>
        ))}
      </div>
      <div className="flex shrink-0 items-center gap-2.5 px-4" style={{ paddingBottom: "max(env(safe-area-inset-bottom), 16px)" }}>
        <div className="glass-thin flex h-[44px] flex-1 items-center rounded-full px-4">
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask the AI agent..." className="w-full bg-transparent text-[15.5px] outline-none placeholder:text-[#7c8aa3]" />
        </div>
        <Tap onClick={() => send()} className="glass-blue flex h-[44px] w-[44px] items-center justify-center rounded-full" aria-label="Send">
          <Send size={20} strokeWidth={2.2} className="-ml-0.5 mt-px" />
        </Tap>
      </div>
    </div>
  );
}
