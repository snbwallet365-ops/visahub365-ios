import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Bell, BookOpen, Building2, ChevronRight, CircleHelp, Globe, Lock, LogOut, Plug, Search, X } from "lucide-react";
import { Avatar, PageHeader, RoundBtn, Tap, rise, spring, stagger } from "@/components/ui";
import { useStore } from "@/store";

const ROWS = [
  { key: "business", title: "Business Accounts", sub: "Manage multiple numbers", Icon: Building2 },
  { key: "services", title: "Countries & Services", sub: "Visa categories & rules", Icon: Globe },
  { key: "integrations", title: "Integrations", sub: "WhatsApp, Messenger, Web", Icon: Plug },
  { key: "notifications", title: "Notifications", sub: "Alerts & updates", Icon: Bell },
  { key: "security", title: "Security & Privacy", sub: "Data protection", Icon: Lock },
  { key: "help", title: "Help & Support", sub: "Get help any time", Icon: CircleHelp },
];

export function Settings() {
  const { openSheet, signOut, push, owner } = useStore();
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  const rows = ROWS.filter((r) => (r.title + r.sub).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Settings"
        right={
          <RoundBtn
            size={36}
            onClick={() => {
              setSearch((s) => !s);
              setQ("");
            }}
          >
            {search ? <X size={20} /> : <Search size={20} strokeWidth={1.9} />}
          </RoundBtn>
        }
      />
      <motion.div variants={stagger} initial="hidden" animate="show" className="no-scrollbar flex-1 overflow-y-auto px-4 pb-[120px]">
        <AnimatePresence>
          {search && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 44, opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mb-2 overflow-hidden">
              <div className="glass-thin flex h-[40px] items-center rounded-full px-4">
                <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search settings" className="w-full bg-transparent text-[15px] outline-none placeholder:text-[#7c8aa3]" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div variants={rise}>
          <Tap onClick={() => push({ name: "me" })} className="glass flex w-full items-center gap-3.5 rounded-[24px] px-4 py-3.5 text-left">
            <Avatar avatar="nasim" name={owner.name} size={58} />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-[18px] font-bold tracking-tight">{owner.name}</span>
                <BadgeCheck size={17} fill="#0a7aff" color="#fff" />
              </div>
              <div className="mt-0.5 text-[13.5px] text-[#5b6b86]">{owner.role} · VisaHUB365</div>
              <div className="mt-1 truncate text-[12px] text-[#7c8aa3]">{owner.email} · {owner.timezone}</div>
            </div>
            <ChevronRight size={19} className="shrink-0 text-[#9aa8c0]" />
          </Tap>
        </motion.div>


        <Tap
          onClick={() => push({ name: "guide" })}
          className="mt-3 flex w-full items-center gap-3.5 rounded-[22px] px-4 py-3.5 text-left"
          style={{ background: "linear-gradient(135deg, rgba(31,123,255,.95), rgba(10,85,234,.95))", boxShadow: "0 14px 30px -14px rgba(10,85,234,.9), inset 0 1px 0 rgba(255,255,255,.35)" }}
        >
          <span className="grid h-[40px] w-[40px] place-items-center rounded-[13px] bg-white/20 text-white">
            <BookOpen size={21} strokeWidth={2} />
          </span>
          <span className="flex-1 leading-tight text-white">
            <span className="block text-[15.5px] font-semibold">Guideline</span>
            <span className="mt-0.5 block text-[12.5px] text-white/75">কীভাবে ধাপে ধাপে কাজ করবেন</span>
          </span>
          <ChevronRight size={19} className="text-white/80" />
        </Tap>
        <motion.div variants={rise} layout className="glass mt-3 overflow-hidden rounded-[24px]">
          <AnimatePresence initial={false}>
            {rows.map(({ key, title, sub, Icon }) => (
              <motion.button
                key={key}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, height: 0 }}
                transition={spring}
                whileTap={{ backgroundColor: "rgba(10,122,255,0.08)" }}
                onClick={() => openSheet({ type: "settings", key })}
                className="flex w-full items-center gap-3.5 border-b border-white/60 px-4 py-[11px] text-left last:border-0"
              >
                <span className="flex h-[38px] w-[38px] items-center justify-center rounded-[12px] bg-gradient-to-b from-[#e3efff] to-[#cfe3ff] text-[#0a62e8] shadow-[inset_0_1px_0_#fff]">
                  <Icon size={21} strokeWidth={1.9} />
                </span>
                <div className="flex-1 leading-tight">
                  <div className="text-[15.5px] font-semibold">{title}</div>
                  <div className="mt-0.5 text-[12.5px] text-[#6a7b97]">{sub}</div>
                </div>
                <ChevronRight size={19} className="text-[#9aa8c0]" />
              </motion.button>
            ))}
          </AnimatePresence>
          {rows.length === 0 && <div className="py-8 text-center text-[14px] text-[#6a7b97]">No settings match “{q}”</div>}
        </motion.div>

        <motion.div variants={rise}>
          <Tap onClick={signOut} className="mt-3 flex h-[50px] w-full items-center justify-center gap-2 rounded-[18px] text-[16px] font-semibold text-[#ff3b30]" style={{ background: "linear-gradient(180deg, rgba(255,226,224,.9), rgba(255,206,202,.7))", boxShadow: "inset 0 1px 0 rgba(255,255,255,.9), 0 4px 14px rgba(255,59,48,.14)" }}>
            <LogOut size={19} strokeWidth={2.1} /> Sign Out
          </Tap>
          <div className="mt-4 text-center text-[12px] text-[#8b99b0]">VisaHUB365 · v1.0.0</div>
        </motion.div>
      </motion.div>
    </div>
  );
}
