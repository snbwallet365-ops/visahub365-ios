import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  BarChart3,
  BookOpen,
  Bot,
  Briefcase,
  ChevronRight,
  FileText,
  Globe,
  Home,
  MessageCircle,
  Settings2,
  Sparkles,
  User,
  Users,
  X,
} from "lucide-react";
import { Avatar, Tap } from "@/components/ui";
import { useStore } from "@/store";

function purposeOf(visa: string): string {
  const v = visa.toLowerCase();
  if (v.includes("work") || v.includes("aewv") || v.includes("employment")) return "Work";
  if (v.includes("student") || v.includes("study")) return "Study";
  if (v.includes("visitor") || v.includes("visit") || v.includes("tourist")) return "Visit";
  if (v.includes("partner") || v.includes("family") || v.includes("dependent") || v.includes("spouse")) return "Family";
  return "Business";
}

const STAGES = ["Pending", "In Process", "In Review", "Approved"] as const;

export function Sidebar() {
  const { sidebar, setSidebar, owner, clients, setTab, push } = useStore();

  const purposes = ["Work", "Study", "Visit", "Family", "Business"].map((p) => ({
    p,
    n: clients.filter((c) => purposeOf(c.visa) === p).length,
  }));
  const stageCounts = STAGES.map((s) => ({ s, n: clients.filter((c) => c.status === s).length }));

  const nav = [
    { label: "Home", Icon: Home, run: () => setTab("home") },
    { label: "Chats", Icon: MessageCircle, run: () => setTab("chats") },
    { label: "Visa CRM", Icon: Users, run: () => setTab("crm") },
    { label: "Reports", Icon: BarChart3, run: () => setTab("reports") },
    { label: "AI Agent", Icon: Bot, run: () => push({ name: "ai" }) },
    { label: "Guideline", Icon: BookOpen, run: () => push({ name: "guide" }) },
    { label: "My profile", Icon: User, run: () => push({ name: "me" }) },
    { label: "Settings", Icon: Settings2, run: () => setTab("profile") },
  ];

  const close = () => setSidebar(false);

  return (
    <AnimatePresence>
      {sidebar && (
        <>
          <motion.div
            className="absolute inset-0 z-[60] bg-black/35 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
          <motion.aside
            className="app-bg absolute inset-y-0 left-0 z-[61] flex w-[86%] max-w-[330px] flex-col overflow-hidden shadow-[20px_0_60px_-30px_rgba(10,40,110,.7)]"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
          >
            <div className="relative shrink-0 overflow-hidden px-4 pb-3 pt-[calc(env(safe-area-inset-top)+14px)]">
              <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(135deg,#1f7bff,#5bb0ff 55%,#7a5cff)" }} />
              <div className="relative flex items-start gap-3">
                <Avatar avatar="nasim" name={owner.name} size={52} />
                <div className="min-w-0 flex-1 leading-tight text-white">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[15.5px] font-bold">{owner.name}</span>
                    <BadgeCheck size={15} fill="#fff" color="#1f7bff" />
                  </div>
                  <div className="mt-0.5 text-[11.5px] text-white/80">{owner.role} · VisaHUB365</div>
                </div>
                <Tap onClick={close} className="grid h-8 w-8 place-items-center rounded-full bg-white/20 text-white" aria-label="Close menu">
                  <X size={16} />
                </Tap>
              </div>
            </div>

            <div className="no-scrollbar flex-1 overflow-y-auto px-3 pb-6">
              <div className="glass mt-3 overflow-hidden rounded-[18px]">
                {nav.map(({ label, Icon, run }) => (
                  <Tap
                    key={label}
                    onClick={() => {
                      close();
                      run();
                    }}
                    className="flex w-full items-center gap-2.5 border-b border-white/50 px-3 py-[9px] text-left last:border-0"
                  >
                    <Icon size={17} className="text-[#0a62e8]" strokeWidth={2} />
                    <span className="flex-1 text-[13.5px] font-semibold text-[#1d2b47]">{label}</span>
                    <ChevronRight size={15} className="text-[#a9b6cc]" />
                  </Tap>
                ))}
              </div>

              <div className="mt-3 glass rounded-[18px] p-3">
                <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#1d2b47]">
                  <Sparkles size={14} className="text-[#7a5cff]" /> Visa purpose workflow
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {purposes.map(({ p, n }) => (
                    <div key={p} className="flex items-center gap-1.5 rounded-[11px] bg-white/60 px-2 py-1.5">
                      <Briefcase size={12} className="text-[#0a62e8]" />
                      <span className="flex-1 text-[11.5px] font-medium text-[#33425e]">{p}</span>
                      <span className="text-[11.5px] font-bold text-[#0a62e8]">{n}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex items-center gap-1.5 text-[12px] font-semibold text-[#5b6b86]">
                  <FileText size={13} /> Application stages
                </div>
                <div className="mt-1.5 space-y-1">
                  {stageCounts.map(({ s, n }, i) => (
                    <div key={s} className="flex items-center gap-2">
                      <span className="grid h-[18px] w-[18px] place-items-center rounded-full bg-[#e3efff] text-[10px] font-bold text-[#0a62e8]">{i + 1}</span>
                      <span className="flex-1 text-[11.5px] text-[#33425e]">{s}</span>
                      <div className="h-[4px] w-16 overflow-hidden rounded-full bg-[#dbe7f8]">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: "linear-gradient(90deg,#0a7aff,#5bb0ff)" }}
                          initial={{ width: 0 }}
                          animate={{ width: `${clients.length ? (n / clients.length) * 100 : 0}%` }}
                          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                      <span className="w-4 text-right text-[11px] font-semibold text-[#0a62e8]">{n}</span>
                    </div>
                  ))}
                </div>

                <Tap
                  onClick={() => {
                    close();
                    setTab("crm");
                  }}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-[12px] py-2 text-[12px] font-semibold text-white"
                  style={{ background: "linear-gradient(135deg,#1f7bff,#0a55ea)" }}
                >
                  <Globe size={13} /> Open pipeline
                </Tap>
              </div>

              <div className="mt-3 text-center text-[10.5px] text-[#8b99b0]">VisaHUB365 · v1.0.0</div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
