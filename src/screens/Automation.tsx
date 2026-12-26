import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, ChevronLeft, ChevronRight, Clock, FileSearch, Plus, Reply, Sparkles, UserCheck, Zap } from "lucide-react";
import { ACTIONS, TRIGGERS, type Workflow } from "@/data";
import { Segmented, Tap, Toggle, spring } from "@/components/ui";
import { useStore } from "@/store";

const ICONS: Record<Workflow["icon"], typeof Reply> = { reply: Reply, status: UserCheck, clock: Clock, doc: FileSearch, bell: Bell, ai: Sparkles };
const TABS = ["Workflows", "Triggers", "Actions"] as const;
type T = (typeof TABS)[number];

export function Automation() {
  const { pop, workflows, toggleWorkflow, openSheet, say } = useStore();
  const [tab, setTab] = useState<T>("Workflows");
  const active = workflows.filter((w) => w.on).length;

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between px-3 pb-2 pt-1">
        <div className="flex items-center">
          <Tap onClick={pop} className="flex h-10 w-10 items-center justify-center" aria-label="Back">
            <ChevronLeft size={28} strokeWidth={2.2} />
          </Tap>
          <h1 className="text-[22px] font-bold tracking-tight">Automation</h1>
        </div>
        <Tap onClick={() => openSheet({ type: "newWorkflow" })} className="glass-blue mr-2 flex h-[36px] w-[36px] items-center justify-center rounded-full" aria-label="New">
          <Plus size={21} strokeWidth={2.6} />
        </Tap>
      </div>
      <div className="px-5">
        <Segmented id="auto-tab" options={[...TABS]} value={tab} onChange={setTab} className="w-full" />
        <motion.div layout className="mt-3 text-[13px] text-[#5b6b86]">
          {active} of {workflows.length} workflows running
        </motion.div>
      </div>

      <div className="no-scrollbar mt-2 flex-1 overflow-y-auto px-4 pb-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, x: 26 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -26 }} transition={{ duration: 0.2 }} className="flex flex-col gap-2.5">
            {tab === "Workflows" &&
              workflows.map((w, i) => {
                const I = ICONS[w.icon];
                return (
                  <motion.div key={w.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: i * 0.05 }} className="glass flex items-center gap-3 rounded-[22px] px-3.5 py-3">
                    <motion.span
                      animate={{ backgroundColor: w.on ? "#d9ebff" : "#e7ebf2", color: w.on ? "#0a7aff" : "#8794ab" }}
                      className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full shadow-[inset_0_1px_0_#fff]"
                    >
                      <I size={23} strokeWidth={1.9} />
                    </motion.span>
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="truncate text-[15.5px] font-semibold">{w.title}</div>
                      <div className="mt-0.5 text-[13px] text-[#5b6b86]">{w.sub}</div>
                    </div>
                    <Toggle on={w.on} onChange={(v) => toggleWorkflow(w.id, v)} />
                  </motion.div>
                );
              })}
            {tab !== "Workflows" &&
              (tab === "Triggers" ? TRIGGERS : ACTIONS).map((t, i) => (
                <motion.button
                  key={t.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...spring, delay: i * 0.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => say(`${t.title} · available in workflows`)}
                  className="glass flex items-center gap-3 rounded-[22px] px-3.5 py-3 text-left"
                >
                  <span className="flex h-[46px] w-[46px] items-center justify-center rounded-full bg-[#d9ebff] text-[#0a7aff]">
                    <Zap size={22} strokeWidth={1.9} />
                  </span>
                  <div className="flex-1 leading-tight">
                    <div className="text-[15.5px] font-semibold">{t.title}</div>
                    <div className="mt-0.5 text-[13px] text-[#5b6b86]">{t.sub}</div>
                  </div>
                  <ChevronRight size={19} className="text-[#7c8aa3]" />
                </motion.button>
              ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="shrink-0 px-5" style={{ paddingBottom: "max(env(safe-area-inset-bottom), 18px)" }}>
        <Tap onClick={() => openSheet({ type: "newWorkflow" })} className="glass-blue relative flex h-[54px] w-full items-center justify-center gap-2 overflow-hidden rounded-full text-[17px] font-semibold">
          <span className="shimmer absolute inset-0 overflow-hidden rounded-full" />
          <Zap size={20} fill="white" className="relative" />
          <span className="relative">Create Workflow</span>
        </Tap>
      </div>
    </div>
  );
}
