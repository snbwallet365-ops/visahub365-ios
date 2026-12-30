import { motion } from "framer-motion";
import {
  BadgeCheck,
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Avatar, Tap, rise, stagger } from "@/components/ui";
import { useStore } from "@/store";

const EMAIL = "visamotion365@gmail.com";
const WHATSAPP = "12039936052";

export function MyProfile() {
  const { pop, clients, setTab, push, say } = useStore();
  const approved = clients.filter((c) => c.status === "Approved").length;
  const countries = new Set(clients.map((c) => c.country)).size;

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      say("Email copied");
    } catch {
      say(EMAIL);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-2 px-3 pb-2 pt-1">
        <Tap onClick={pop} className="flex h-10 w-10 items-center justify-center" aria-label="Back">
          <ChevronLeft size={28} strokeWidth={2.2} />
        </Tap>
        <div className="text-[17px] font-bold tracking-tight">My profile</div>
      </div>

      <motion.div variants={stagger} initial="hidden" animate="show" className="no-scrollbar flex-1 overflow-y-auto px-4 pb-[120px]">
        <motion.div variants={rise} className="glass relative overflow-hidden rounded-[26px] p-4">
          <motion.div
            className="pointer-events-none absolute -right-12 -top-14 h-40 w-40 rounded-full bg-[#7fb2ff]/35 blur-2xl"
            animate={{ scale: [1, 1.16, 1], opacity: [0.5, 0.85, 0.5] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className="flex items-center gap-3.5">
            <Avatar avatar="nasim" name="MR Hasan Raja" size={66} />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-[19px] font-bold tracking-tight">MR Hasan Raja</span>
                <BadgeCheck size={18} fill="#0a7aff" color="#fff" />
              </div>
              <div className="mt-0.5 text-[13.5px] text-[#5b6b86]">Managing Director · VisaHUB365</div>
              <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#34c759]/15 px-2 py-0.5 text-[11px] font-semibold text-[#1e9d44]">
                <ShieldCheck size={12} /> Super Admin
              </div>
            </div>
          </div>

          <div className="mt-3.5 grid grid-cols-3 gap-2">
            {[
              { k: "Clients", v: clients.length },
              { k: "Approved", v: approved },
              { k: "Countries", v: countries },
            ].map(({ k, v }) => (
              <div key={k} className="rounded-[14px] bg-white/60 py-2 text-center shadow-[inset_0_1px_0_#fff]">
                <div className="text-[17px] font-bold tracking-tight text-[#0a62e8]">{v}</div>
                <div className="text-[11px] text-[#7c8aa3]">{k}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={rise} className="glass mt-3 overflow-hidden rounded-[22px]">
          {[
            { Icon: Mail, k: "Email", v: EMAIL, run: () => (window.location.href = `mailto:${EMAIL}`) },
            { Icon: Phone, k: "WhatsApp", v: "+1 203 993 6052", run: () => window.open(`https://wa.me/${WHATSAPP}`, "_blank") },
            { Icon: Clock3, k: "Timezone", v: "Asia/Dhaka · UTC+6" },
            { Icon: Building2, k: "Agency", v: "VisaHUB365 · VisaMOTion" },
          ].map(({ Icon, k, v, run }) => (
            <Tap
              key={k}
              onClick={run}
              className="flex w-full items-center gap-3 border-b border-white/60 px-4 py-[11px] text-left last:border-0"
            >
              <span className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-b from-[#e3efff] to-[#cfe3ff] text-[#0a62e8] shadow-[inset_0_1px_0_#fff]">
                <Icon size={19} strokeWidth={1.9} />
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <div className="text-[12px] text-[#7c8aa3]">{k}</div>
                <div className="truncate text-[14.5px] font-semibold">{v}</div>
              </div>
              {run && <ChevronRight size={17} className="shrink-0 text-[#9aa8c0]" />}
            </Tap>
          ))}
        </motion.div>

        <motion.div variants={rise} className="mt-3 grid grid-cols-3 gap-2">
          {[
            { l: "Call", Icon: Phone, run: () => (window.location.href = "tel:+12039936052") },
            { l: "WhatsApp", Icon: MessageCircle, run: () => window.open(`https://wa.me/${WHATSAPP}`, "_blank") },
            { l: "Copy email", Icon: Copy, run: copyEmail },
          ].map(({ l, Icon, run }) => (
            <Tap key={l} onClick={run} className="glass flex flex-col items-center gap-1.5 rounded-[18px] py-3">
              <Icon size={19} className="text-[#0a62e8]" strokeWidth={2} />
              <span className="text-[12px] font-semibold text-[#33425e]">{l}</span>
            </Tap>
          ))}
        </motion.div>

        <motion.div variants={rise} className="mt-3 overflow-hidden rounded-[22px]">
          <Tap
            onClick={() => push({ name: "guide" })}
            className="glass flex w-full items-center gap-3 px-4 py-3 text-left"
          >
            <BookOpen size={18} className="text-[#0a62e8]" />
            <span className="flex-1 text-[14.5px] font-semibold">Guideline</span>
            <ChevronRight size={17} className="text-[#9aa8c0]" />
          </Tap>
          <Tap
            onClick={() => {
              pop();
              setTab("crm");
            }}
            className="glass mt-2 flex w-full items-center gap-3 px-4 py-3 text-left"
          >
            <Users size={18} className="text-[#0a62e8]" />
            <span className="flex-1 text-[14.5px] font-semibold">Open Visa CRM</span>
            <ChevronRight size={17} className="text-[#9aa8c0]" />
          </Tap>
        </motion.div>

        <div className="mt-4 text-center text-[11.5px] text-[#8b99b0]">VisaHUB365 · Super Admin profile</div>
      </motion.div>
    </div>
  );
}
