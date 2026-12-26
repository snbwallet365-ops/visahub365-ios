import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCheck, ListFilter, Search, X } from "lucide-react";
import { Avatar, ChannelIcon, PageHeader, RoundBtn, Segmented, spring } from "@/components/ui";
import { useStore } from "@/store";

const FILTERS = ["All (12)", "WhatsApp", "Messenger", "Web Bot"] as const;
type F = (typeof FILTERS)[number];

export function Chats() {
  const { chats, push, readChat, say } = useStore();
  const [q, setQ] = useState("");
  const [f, setF] = useState<F>("All (12)");
  const [unreadOnly, setUnreadOnly] = useState(false);

  const list = useMemo(
    () =>
      chats.filter((c) => {
        if (f === "WhatsApp" && c.channel !== "whatsapp") return false;
        if (f === "Messenger" && c.channel !== "messenger") return false;
        if (f === "Web Bot" && c.channel !== "web") return false;
        if (unreadOnly && !c.unread) return false;
        return (c.name + c.preview).toLowerCase().includes(q.toLowerCase());
      }),
    [chats, f, q, unreadOnly]
  );

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Messages"
        right={
          <>
            <RoundBtn
              onClick={() => {
                chats.forEach((c) => readChat(c.id));
                say("All conversations marked as read");
              }}
            >
              <CheckCheck size={19} strokeWidth={1.9} />
            </RoundBtn>
            <RoundBtn onClick={() => setUnreadOnly((v) => !v)} blue={unreadOnly}>
              <ListFilter size={19} strokeWidth={1.9} />
            </RoundBtn>
          </>
        }
      />
      <div className="px-5">
        <div className="glass-thin flex h-[40px] items-center gap-2 rounded-full px-3.5">
          <Search size={17} className="text-[#6a7b97]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chats..." className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-[#7c8aa3]" />
          <AnimatePresence>
            {q && (
              <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} onClick={() => setQ("")}>
                <X size={16} className="text-[#6a7b97]" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
        <div className="no-scrollbar mt-3 overflow-x-auto">
          <Segmented id="chat-filter" options={[...FILTERS]} value={f} onChange={setF} className="w-max min-w-full" />
        </div>
      </div>

      <div className="no-scrollbar mt-3 flex-1 overflow-y-auto px-3 pb-[120px]">
        <motion.div layout className="glass overflow-hidden rounded-[26px]">
          <AnimatePresence initial>
            {list.map((c, i) => (
              <motion.button
                layout
                key={c.id}
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24, height: 0 }}
                transition={{ ...spring, delay: i * 0.04 }}
                whileTap={{ backgroundColor: "rgba(10,122,255,0.08)" }}
                onClick={() => push({ name: "chat", id: c.id })}
                className="flex w-full items-center gap-3 border-b border-white/60 px-4 py-[11px] text-left last:border-0"
              >
                {c.avatar ? <Avatar avatar={c.avatar} name={c.name} size={52} dot={c.online ? "green" : false} /> : <ChannelIcon channel={c.channel} size={52} name={c.name} />}
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="truncate text-[16.5px] font-semibold tracking-tight">{c.name}</div>
                  <div className={`mt-[3px] truncate text-[14px] ${c.unread ? "font-medium text-[#33425e]" : "text-[#6a7b97]"}`}>{c.preview}</div>
                </div>
                <div className="flex flex-col items-end gap-1.5 self-stretch py-0.5">
                  <span className="text-[12px] text-[#6a7b97]">{c.time}</span>
                  {c.unread > 0 ? (
                    <motion.span key={c.unread} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={spring} className="flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-[#0a7aff] px-1.5 text-[12px] font-bold text-white shadow-[0_2px_6px_rgba(10,122,255,.45)]">
                      {c.unread}
                    </motion.span>
                  ) : c.channel === "web" && c.online ? (
                    <span className="pulse-ring mr-1 mt-1 h-[10px] w-[10px] rounded-full bg-[#34c759]" />
                  ) : null}
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
          {list.length === 0 && <div className="py-14 text-center text-[15px] text-[#6a7b97]">No conversations found</div>}
        </motion.div>
      </div>
    </div>
  );
}
