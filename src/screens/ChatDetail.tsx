import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, CircleDot, IdCard, MessageCircle, MoreHorizontal, Phone, Plus, Send, Video, Hexagon } from "lucide-react";
import { Avatar, ChannelIcon, StatusBadge, Tap, spring } from "@/components/ui";
import { Flag } from "@/components/Flag";
import { countryByCode } from "@/data";
import { useStore } from "@/store";

const QUICK = ["Visa Info", "Application", "Documents"];
const QUICK_TEXT: Record<string, string> = {
  "Visa Info": "Here is the visa information you asked for: requirements, fees and processing time.",
  Application: "I've started your application. Please confirm your details so we can proceed.",
  Documents: "Please upload: passport copy, recent photo, bank statement and travel insurance.",
};

export function ChatDetail({ id }: { id: string }) {
  const { chats, clients, typing, sendMessage, readChat, pop, push, say } = useStore();
  const chat = chats.find((c) => c.id === id);
  const client = clients.find((c) => c.id === chat?.clientId);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    readChat(id);
  }, [id, chat?.messages.length, readChat]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chat?.messages.length, typing]);

  if (!chat) return null;
  const send = (t = text) => {
    if (!t.trim()) return;
    sendMessage(id, t.trim());
    setText("");
  };
  const channelLabel = { whatsapp: "WhatsApp", messenger: "Messenger", web: "Web Bot", group: "Group", partner: "Partner API" }[chat.channel];

  const rows = [
    { Icon: MessageCircle, label: "From:", value: <b className="font-medium">{channelLabel}</b> },
    {
      Icon: Hexagon,
      label: "Country:",
      value: client ? (
        <span className="flex items-center gap-2 font-medium">
          {countryByCode(client.country).name} <Flag code={client.country} w={22} />
        </span>
      ) : (
        <span className="font-medium text-[#7c8aa3]">Not assigned</span>
      ),
    },
    { Icon: IdCard, label: "Client ID:", value: <b className="font-medium">{client?.clientId ?? "—"}</b> },
    { Icon: CircleDot, label: "Status:", value: client ? <StatusBadge status={client.status} size="md" /> : <span className="font-medium text-[#7c8aa3]">—</span> },
  ];

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-2 px-3 pb-2 pt-1">
        <Tap onClick={pop} className="flex h-10 w-10 items-center justify-center text-[#0f1b33]" aria-label="Back">
          <ChevronLeft size={28} strokeWidth={2.2} />
        </Tap>
        {chat.avatar ? <Avatar avatar={chat.avatar} name={chat.name} size={42} /> : <ChannelIcon channel={chat.channel} size={42} name={chat.name} />}
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-[17px] font-bold">{chat.name}</div>
          <div className="text-[13px] text-[#5b6b86]">{typing === id ? "typing…" : chat.online || chat.channel === "web" ? "Online" : "Active recently"}</div>
        </div>
        <Tap onClick={() => say(`Calling ${chat.name}…`)} className="glass-thin flex h-[40px] w-[40px] items-center justify-center rounded-full text-[#0a7aff]">
          <Phone size={19} strokeWidth={2} />
        </Tap>
        <Tap onClick={() => say(`Starting video call…`)} className="glass-thin flex h-[40px] w-[40px] items-center justify-center rounded-full text-[#0a7aff]">
          <Video size={20} strokeWidth={2} />
        </Tap>
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-3">
        <div className="glass-thin mb-3 flex flex-col items-center rounded-[28px] px-4 pb-4 pt-5">
          <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
            {chat.avatar ? <Avatar avatar={chat.avatar} name={chat.name} size={92} /> : <ChannelIcon channel={chat.channel} size={92} name={chat.name} />}
          </motion.div>
          <div className="mt-2.5 text-[21px] font-bold tracking-tight">{chat.name}</div>
          <div className="text-[13.5px] text-[#6a7b97]">Online • 2m ago</div>
          <div className="mt-3.5 flex gap-5">
            {[
              { l: "Call", I: Phone, run: () => say(`Calling ${chat.name}…`) },
              { l: "Video", I: Video, run: () => say("Starting video call…") },
              { l: "More", I: MoreHorizontal, run: () => (client ? push({ name: "client", id: client.id }) : say("No client profile linked yet")) },
            ].map(({ l, I, run }) => (
              <Tap key={l} onClick={run} className="flex flex-col items-center gap-1.5">
                <span className="glass flex h-[52px] w-[52px] items-center justify-center rounded-full text-[#0a7aff]">
                  <I size={22} strokeWidth={2} />
                </span>
                <span className="text-[12.5px] font-semibold text-[#33425e]">{l}</span>
              </Tap>
            ))}
          </div>
        </div>

        <div className="glass mb-4 rounded-[24px] px-4 py-2">
          {rows.map(({ Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 py-[9px]">
              <span className="flex h-[30px] w-[30px] items-center justify-center rounded-[10px] bg-[#e1edff] text-[#0a7aff]">
                <Icon size={17} strokeWidth={2} />
              </span>
              <span className="text-[15px] text-[#33425e]">{label}</span>
              <span className="text-[15px]">{value}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <div className="mb-1 text-center text-[12px] font-medium text-[#7c8aa3]">Today</div>
          <AnimatePresence initial={false}>
            {chat.messages.map((m) => (
              <motion.div
                key={m.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={spring}
                style={{ transformOrigin: m.from === "me" ? "bottom right" : "bottom left" }}
                className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[78%] rounded-[20px] px-3.5 py-2 text-[15px] leading-snug ${m.from === "me" ? "glass-blue rounded-br-[6px]" : "glass-thin rounded-bl-[6px]"}`}>
                  {m.text}
                  <div className={`mt-0.5 text-right text-[10.5px] ${m.from === "me" ? "text-white/75" : "text-[#7c8aa3]"}`}>{m.time}</div>
                </div>
              </motion.div>
            ))}
            {typing === id && (
              <motion.div key="typing" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="flex">
                <div className="glass-thin flex gap-1 rounded-[20px] rounded-bl-[6px] px-4 py-3.5">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-[7px] w-[7px] rounded-full bg-[#7c8aa3]" style={{ animation: `typing 1.1s ${i * 0.15}s infinite` }} />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={endRef} />
        </div>
      </div>

      <div className="shrink-0 px-4 pb-1">
        <div className="mb-2.5 mt-1">
          <div className="mb-1.5 ml-1 text-[14.5px] font-bold">Quick Reply</div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {QUICK.map((q) => (
              <Tap key={q} onClick={() => send(QUICK_TEXT[q])} className="glass-thin whitespace-nowrap rounded-full px-4 py-[7px] text-[13.5px] font-medium text-[#33425e]">
                {q}
              </Tap>
            ))}
          </div>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2.5 px-3.5" style={{ paddingBottom: "max(env(safe-area-inset-bottom), 14px)" }}>
        <input
          ref={fileRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) send("📎 " + f.name);
            e.target.value = "";
          }}
        />
        <Tap onClick={() => fileRef.current?.click()} className="flex h-[40px] w-[40px] items-center justify-center rounded-full text-[#0a7aff]" aria-label="Attach">
          <Plus size={28} strokeWidth={2} />
        </Tap>
        <div className="glass-thin flex h-[44px] flex-1 items-center rounded-full px-4">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Type a message..."
            className="w-full bg-transparent text-[15.5px] outline-none placeholder:text-[#7c8aa3]"
          />
        </div>
        <Tap onClick={() => send()} animate={{ scale: text ? 1 : 0.92, opacity: text ? 1 : 0.75 }} className="glass-blue flex h-[44px] w-[44px] items-center justify-center rounded-full" aria-label="Send">
          <Send size={20} strokeWidth={2.2} className="-ml-0.5 mt-px" />
        </Tap>
      </div>
    </div>
  );
}
