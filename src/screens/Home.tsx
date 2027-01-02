import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Bell, BookOpen, Bot, CheckCircle2, FilePlus2, FileText, Globe, Menu, Settings2, UserPlus, Users } from "lucide-react";
import banner from "@/assets/banner.jpg";
import { COUNTRIES } from "@/data";
import { Flag } from "@/components/Flag";
import { Avatar, CountUp, PageHeader, Tap, rise, stagger } from "@/components/ui";
import { useStore } from "@/store";

export function Home() {
  const { setTab, openSheet, push, clients, setCrmTab, owner, setSidebar } = useStore();
  const approvedCount = clients.filter((c) => c.status === "Approved").length;
  const applicantCount = clients.filter((c) => c.status !== "Approved").length;
  const countryCount = new Set(clients.map((c) => c.country)).size;
  const openCrm = (target: string) => {
    setCrmTab(target);
    setTab("crm");
  };
  const stats = [
    { label: "Total Clients", value: clients.length, Icon: Users, color: "#2f8bff", bg: "#dcebff", run: () => openCrm("Clients") },
    { label: "Applicants", value: applicantCount, Icon: FileText, color: "#7a5cff", bg: "#e8e2ff", run: () => openCrm("Applications") },
    { label: "Approved", value: approvedCount, Icon: CheckCircle2, color: "#34c759", bg: "#d7f5df", run: () => openCrm("Approved") },
    { label: "Countries", value: countryCount, Icon: Globe, color: "#2f8bff", bg: "#dcebff", run: () => openSheet({ type: "countries" }) },
  ];

  const actions = [
    { label: "New Client", Icon: UserPlus, run: () => openSheet({ type: "newClient" }) },
    { label: "New Application", Icon: FilePlus2, run: () => openSheet({ type: "newApp" }) },
    { label: "AI Agent", Icon: Bot, run: () => push({ name: "ai" }) },
    { label: "Guideline", Icon: BookOpen, run: () => push({ name: "guide" }) },
  ];

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        center={
          <div className="flex w-full items-center gap-3">
            <Avatar avatar="nasim" name={owner.name} size={48} />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="text-[13.5px] text-[#5b6b86]">Welcome back,</div>
              <div className="flex items-center gap-1 text-[17px] font-bold tracking-tight">{owner.name} <BadgeCheck size={17} fill="#0a7aff" color="#fff" /></div>
              <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7c8ba3]">CEO · This Visa Agency</div>
              
            </div>
            <Tap onClick={() => setSidebar(true)} className="glass-thin flex h-[44px] w-[44px] items-center justify-center rounded-full" aria-label="Open menu">
              <Menu size={20} strokeWidth={2.1} />
            </Tap>
            <Tap onClick={() => openSheet({ type: "notifications" })} className="glass-thin relative flex h-[44px] w-[44px] items-center justify-center rounded-full" aria-label="Notifications">
              <Bell size={21} strokeWidth={1.9} />
              <span className="absolute right-[11px] top-[10px] h-[9px] w-[9px] rounded-full bg-[#ff3b30] ring-2 ring-white" />
            </Tap>
          </div>
        }
      />
      <motion.div variants={stagger} initial="hidden" animate="show" className="no-scrollbar flex-1 overflow-y-auto px-5 pb-[120px] pt-1">
        {/* Banner */}
        <motion.div
          variants={rise}
          className="relative h-[134px] overflow-hidden rounded-[24px] shadow-[0_12px_30px_rgba(20,90,220,.28)]"
          style={{ boxShadow: "0 12px 30px rgba(20,90,220,.28), inset 0 0 0 1px rgba(255,255,255,.5)" }}
        >
          <motion.img
            src={banner}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
            initial={{ scale: 1.2, x: 20 }}
            animate={{ scale: 1.02, x: 0 }}
            transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a4fd0]/70 via-[#1a6bf0]/20 to-transparent" />
          <div className="relative flex h-full flex-col justify-center px-[18px] text-white">
            <div className="text-[20px] font-bold tracking-tight drop-shadow">VisaHUB365</div>
            <div className="text-[13.5px] opacity-95">Your Global Visa Partner</div>
            <Tap
              onClick={() => setTab("profile")}
              className="mt-3 flex w-fit items-center gap-1.5 rounded-full bg-white px-4 py-[7px] text-[13.5px] font-semibold text-[#0a62e8] shadow-[0_4px_12px_rgba(0,40,120,.25)]"
            >
              View Profile <ArrowRight size={14} strokeWidth={2.6} />
            </Tap>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="mt-3.5 grid grid-cols-2 gap-3">
          {stats.map(({ label, value, Icon, color, bg, run }) => (
            <motion.div key={label} variants={rise} className="min-w-0">
              <Tap onClick={run} className="glass flex h-[78px] w-full items-center gap-3 rounded-[22px] px-4 text-left">
                <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[13px]" style={{ background: bg, color }}>
                  <Icon size={23} strokeWidth={2} />
                </span>
                <div className="min-w-0 leading-tight">
                  <CountUp to={value} className="text-[23px] font-bold tracking-tight" />
                  <div className="truncate text-[13px] text-[#5b6b86]">{label}</div>
                </div>
                <ArrowRight size={15} className="ml-auto shrink-0 text-[#a9b6cc]" />
              </Tap>
            </motion.div>
          ))}
        </div>

        {/* AI Agent entry */}
        <motion.div variants={rise} className="mt-3">
          <Tap
            onClick={() => push({ name: "ai" })}
            className="relative flex w-full items-center gap-3 overflow-hidden rounded-[22px] px-4 py-3.5 text-left"
            style={{ background: "linear-gradient(135deg,#1f7bff,#5bb0ff 55%,#7a5cff)", boxShadow: "0 16px 34px -18px rgba(10,85,234,.95)" }}
          >
            <motion.span
              className="absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/25 blur-2xl"
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.9, 0.5] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            />
            <span className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-[14px] bg-white/20 text-white">
              <Bot size={22} />
            </span>
            <span className="min-w-0 flex-1 leading-tight text-white">
              <span className="block text-[15.5px] font-bold">AI Agent</span>
              <span className="mt-0.5 block truncate text-[12px] text-white/80">Ask about visas, documents, stages</span>
            </span>
            <span className="rounded-full bg-white/20 px-2 py-1 text-[10.5px] font-semibold text-white">Live</span>
            <ArrowRight size={17} className="text-white/85" />
          </Tap>
        </motion.div>

        {/* Countries */}
        <motion.div variants={rise} className="mb-2.5 mt-5 flex items-center justify-between">
          <h2 className="text-[17px] font-bold tracking-tight">Our Countries</h2>
          <Tap onClick={() => openSheet({ type: "countries" })} className="flex items-center gap-1 text-[13px] font-semibold text-[#0a7aff]">
            See All <ArrowRight size={13} strokeWidth={2.6} />
          </Tap>
        </motion.div>
        <div className="grid grid-cols-4 gap-2.5">
          {COUNTRIES.map((c) => (
            <motion.button
              key={c.code}
              variants={rise}
              whileTap={{ scale: 0.92 }}
              onClick={() => openSheet({ type: "country", code: c.code })}
              className="glass flex h-[78px] flex-col items-center justify-center gap-1.5 rounded-[18px]"
            >
              <Flag code={c.code} w={38} />
              <span className="w-full truncate px-1 text-center text-[11.5px] font-medium text-[#33425e]">{c.name}</span>
            </motion.button>
          ))}
        </div>

        {/* Quick actions */}
        <motion.h2 variants={rise} className="mb-2.5 mt-5 text-[17px] font-bold tracking-tight">
          Quick Actions
        </motion.h2>
        <div className="grid grid-cols-4 gap-2.5">
          {actions.map(({ label, Icon, run }) => (
            <motion.button key={label} variants={rise} whileTap={{ scale: 0.92 }} onClick={run} className="glass flex h-[82px] flex-col items-center justify-center gap-1.5 rounded-[18px]">
              <Icon size={25} strokeWidth={1.8} color="#0a7aff" />
              <span className="px-1 text-center text-[10.5px] font-medium leading-tight text-[#33425e]">{label}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
