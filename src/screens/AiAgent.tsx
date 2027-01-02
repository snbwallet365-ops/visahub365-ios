import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronLeft, KeyRound, Send, Sparkles, Trash2 } from "lucide-react";
import { Tap } from "@/components/ui";
import { useStore } from "@/store";

type Msg = { id: string; role: "user" | "assistant"; content: string; at: number };

const KEY = "visahub365.ai.v1";
const WELCOME: Msg = {
  id: "welcome",
  role: "assistant",
  content:
    "আসসালামু আলাইকুম। আমি VisaHUB365-এর AI Agent।\n\nযেকোনো ভিসা প্রশ্ন করুন — ডকুমেন্ট চেকলিস্ট, প্রসেসিং ধাপ, দেশভিত্তিক নিয়ম, অথবা কোনো আবেদনকারীর পরবর্তী করণীয়।",
  at: Date.now(),
};

const MODELS = [
  { id: "mastra/openai/gpt-5.4", label: "Mastra · GPT-5.4", tag: "Default" },
  { id: "mastra/google/gemini-3.8-flash", label: "Mastra · Gemini 3.8 Flash", tag: "Fast" },
  { id: "dolphin/uncensored", label: "Dolphin · uncensored", tag: "Uncensored" },
  { id: "coarena/chatgpt luna", label: "Coarena · chatgpt luna", tag: "Free" },
];

const MODEL_KEY = "visahub365.ai.model";
const KEYS_KEY = "visahub365.ai.keys";

type Keys = { mastra: string; coarena: string; dolphin: string };

function loadKeys(): Keys {
  try {
    const raw = localStorage.getItem(KEYS_KEY);
    const parsed = raw ? (JSON.parse(raw) as Keys) : null;
    return { mastra: parsed?.mastra ?? "", coarena: parsed?.coarena ?? "", dolphin: parsed?.dolphin ?? "" };
  } catch {
    return { mastra: "", coarena: "", dolphin: "" };
  }
}

const PROMPTS = [
  "New Zealand AEWV-এর ডকুমেন্ট চেকলিস্ট কী?",
  "Police clearance আর medical কখন লাগে?",
  "Visitor visa-তে bank statement কত দেখাতে হয়?",
  "আবেদন In Review-তে গেলে পরের ধাপ কী?",
];

function load(): Msg[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [WELCOME];
    const parsed = JSON.parse(raw) as Msg[];
    return Array.isArray(parsed) && parsed.length ? parsed : [WELCOME];
  } catch {
    return [WELCOME];
  }
}

export function AiAgent() {
  const { pop } = useStore();
  const [messages, setMessages] = useState<Msg[]>(load);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [meta, setMeta] = useState<string>("");
  const [model, setModel] = useState<string>(() => localStorage.getItem(MODEL_KEY) || MODELS[0].id);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [keysOpen, setKeysOpen] = useState(false);
  const [keys, setKeys] = useState<Keys>(loadKeys);
  const endRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      /* ignore */
    }
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  async function send(raw?: string) {
    const content = (raw ?? text).trim();
    if (!content || busy) return;
    const mine: Msg = { id: `u${Date.now()}`, role: "user", content, at: Date.now() };
    const next = [...messages, mine];
    setMessages(next);
    setText("");
    setBusy(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          keys: Object.fromEntries(Object.entries(keys).filter(([, v]) => v.trim())),
          messages: next.slice(-10).map(({ role, content }) => ({ role, content })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.reply) throw new Error(data?.error ?? "no reply");
      setMessages((prev) => [
        ...prev,
        { id: `a${Date.now()}`, role: "assistant", content: data.reply, at: Date.now() },
      ]);
      setMeta(`${data.provider} · ${data.model}`);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a${Date.now()}`,
          role: "assistant",
          content:
            "এখন AI সার্ভারে পৌঁছাতে পারছি না। ইন্টারনেট দেখে আবার পাঠান — অথবা CRM-এ সরাসরি ক্লায়েন্ট প্রোফাইল থেকে কাজ চালিয়ে যান।",
          at: Date.now(),
        },
      ]);
      setMeta("offline");
    } finally {
      setBusy(false);
      requestAnimationFrame(() => areaRef.current?.focus());
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-2 px-3 pb-2 pt-1">
        <Tap onClick={pop} className="flex h-10 w-10 items-center justify-center" aria-label="Back">
          <ChevronLeft size={28} strokeWidth={2.2} />
        </Tap>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="flex items-center gap-1.5 text-[17px] font-bold tracking-tight">
            AI Agent
            <span className="flex items-center gap-1 rounded-full bg-[#34c759]/15 px-2 py-0.5 text-[10.5px] font-semibold text-[#1e9d44]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#34c759]" /> Online
            </span>
          </div>
          <div className="truncate text-[11.5px] text-[#6a7b97]">{meta || "ভিসা বিষয়ে যেকোনো প্রশ্ন করুন"}</div>
        </div>
        <Tap
          onClick={() => setKeysOpen((v) => !v)}
          className="grid h-9 w-9 place-items-center rounded-full text-[#5b6b86]"
          aria-label="API keys"
        >
          <KeyRound size={16} />
        </Tap>
        <Tap
          onClick={() => {
            setMessages([WELCOME]);
            setMeta("");
          }}
          className="grid h-9 w-9 place-items-center rounded-full text-[#8b99b0]"
          aria-label="Clear chat"
        >
          <Trash2 size={17} />
        </Tap>
      </div>

      <div className="shrink-0 px-4">
        <Tap
          onClick={() => setPickerOpen((v) => !v)}
          className="glass-thin flex w-full items-center gap-2 rounded-full px-3 py-1.5 text-left"
        >
          <Sparkles size={13} className="text-[#0a62e8]" />
          <span className="flex-1 truncate text-[12px] font-semibold text-[#33425e]">
            {MODELS.find((m) => m.id === model)?.label ?? model}
          </span>
          <motion.span animate={{ rotate: pickerOpen ? 180 : 0 }}>
            <ChevronDown size={14} className="text-[#9aa8c0]" />
          </motion.span>
        </Tap>
        <AnimatePresence initial={false}>
          {pickerOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-1.5 space-y-1">
                {MODELS.map((m) => (
                  <Tap
                    key={m.id}
                    onClick={() => {
                      setModel(m.id);
                      localStorage.setItem(MODEL_KEY, m.id);
                      setPickerOpen(false);
                    }}
                    className={`flex w-full items-center gap-2 rounded-[12px] px-3 py-1.5 text-left ${
                      model === m.id ? "bg-[#0a7aff]/12" : "bg-white/50"
                    }`}
                  >
                    <span className="flex-1 truncate text-[12.5px] font-semibold text-[#1d2b47]">{m.label}</span>
                    <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-semibold text-[#5b6b86]">{m.tag}</span>
                  </Tap>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {keysOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="glass mt-2 rounded-[16px] p-3">
                <div className="text-[12.5px] font-bold text-[#1d2b47]">API keys (saved on this device)</div>
                {([
                  ["mastra", "Mastra Gateway"],
                  ["coarena", "Coarena"],
                  ["dolphin", "Dolphin"],
                ] as const).map(([k, label]) => (
                  <label key={k} className="mt-2 block">
                    <span className="mb-1 block px-1 text-[10.5px] font-medium text-[#6a7b97]">{label}</span>
                    <input
                      type="password"
                      value={keys[k]}
                      onChange={(e) => setKeys((prev) => ({ ...prev, [k]: e.target.value }))}
                      placeholder="paste key to override the server key"
                      className="h-[36px] w-full rounded-[11px] bg-white/70 px-2.5 text-[13px] outline-none ring-1 ring-transparent focus:ring-2 focus:ring-[#0a7aff]/40"
                    />
                  </label>
                ))}
                <Tap
                  onClick={() => {
                    localStorage.setItem(KEYS_KEY, JSON.stringify(keys));
                    setKeysOpen(false);
                    setMeta("Keys saved on this device");
                  }}
                  className="mt-2.5 flex h-[36px] w-full items-center justify-center rounded-[12px] text-[13px] font-semibold text-white"
                  style={{ background: "linear-gradient(135deg,#1f7bff,#0a55ea)" }}
                >
                  Save keys
                </Tap>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-4">
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className={`mt-2 flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[86%] whitespace-pre-wrap rounded-[20px] px-3.5 py-2.5 text-[14px] leading-relaxed ${
                  m.role === "user"
                    ? "text-white"
                    : "glass text-[#16233f]"
                }`}
                style={
                  m.role === "user"
                    ? { background: "linear-gradient(135deg,#1f7bff,#0a55ea)", boxShadow: "0 10px 24px -14px rgba(10,85,234,.9)" }
                    : undefined
                }
              >
                {m.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {busy && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 flex justify-start">
            <div className="glass flex items-center gap-1 rounded-[20px] px-3.5 py-3">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-[#7c8aa3]"
                  animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.12 }}
                />
              ))}
            </div>
          </motion.div>
        )}
        <div ref={endRef} />
      </div>

      {messages.length <= 1 && (
        <div className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto px-4 pb-2">
          {PROMPTS.map((p) => (
            <Tap
              key={p}
              onClick={() => send(p)}
              className="glass shrink-0 rounded-full px-3 py-1.5 text-[12px] font-medium text-[#33425e]"
            >
              {p}
            </Tap>
          ))}
        </div>
      )}

      <div className="shrink-0 px-3 pb-[calc(env(safe-area-inset-bottom)+12px)]">
        <div className="glass flex items-end gap-2 rounded-[22px] p-2">
          <textarea
            ref={areaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
            rows={1}
            placeholder="Ask about visas, documents, stages…"
            className="max-h-[120px] min-h-[38px] flex-1 resize-none bg-transparent px-2 py-2 text-[14.5px] outline-none placeholder:text-[#7c8aa3]"
          />
          <Tap
            onClick={() => void send()}
            className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full text-white"
            style={{ background: text.trim() ? "linear-gradient(135deg,#1f7bff,#0a55ea)" : "#c7d3e6" }}
            aria-label="Send"
          >
            <Send size={17} />
          </Tap>
        </div>
        <div className="mt-1 flex items-center justify-center gap-1 text-[10.5px] text-[#8b99b0]">
          <Sparkles size={11} /> Real-time answers · keys stay on the server
        </div>
      </div>
    </div>
  );
}
