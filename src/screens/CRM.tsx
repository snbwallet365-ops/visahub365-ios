import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Plus, Search, UserCheck } from "lucide-react";
import { Flag } from "@/components/Flag";
import { Avatar, PageHeader, RoundBtn, Segmented, StatusBadge, STATUS_TEXT, Tap, spring } from "@/components/ui";
import { countryByCode } from "@/data";
import { useStore } from "@/store";

const TABS = ["Clients", "Applications", "Approved", "Leads"] as const;
type T = (typeof TABS)[number];

export function CRM() {
  const { clients, push, openSheet, startApplication, crmTab } = useStore();
  const [tab, setTab] = useState<T>(() => ((TABS as readonly string[]).includes(crmTab) ? (crmTab as T) : "Clients"));
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const base = clients.filter((c) =>
      tab === "Clients"
        ? true
        : tab === "Approved"
          ? c.status === "Approved"
          : tab === "Applications"
            ? c.status !== "Lead"
            : c.status === "Lead",
    );
    const s = q.toLowerCase();
    return base.filter((c) => (c.name + countryByCode(c.country).name + c.status).toLowerCase().includes(s));
  }, [clients, tab, q]);

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Visa CRM"
        right={
          <RoundBtn onClick={() => openSheet({ type: "newClient" })} size={36}>
            <Plus size={22} strokeWidth={2.2} />
          </RoundBtn>
        }
      />
      <div className="px-4">
        <Segmented id="crm-tab" options={[...TABS]} value={tab} onChange={setTab} className="mb-2 w-fit gap-1" />
        <div className="glass-thin flex h-[36px] items-center gap-2 rounded-full px-3">
          <Search size={15} className="text-[#6a7b97]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search clients..." className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-[#7c8aa3]" />
        </div>
        <div className="mt-1.5 flex items-center justify-between px-1 text-[11.5px] text-[#6a7b97]">
          <span>{list.length} {tab.toLowerCase()}</span>
          <span>{clients.length} total · {clients.filter((c) => c.status === "Approved").length} approved</span>
        </div>
      </div>

      <div className="no-scrollbar mt-2 flex-1 overflow-y-auto px-3 pb-[120px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.22 }}
            className={tab === "Applications" ? "flex flex-col gap-2" : "glass overflow-hidden rounded-[20px]"}
          >
            {list.map((c, i) => {
              const country = countryByCode(c.country);
              if (tab === "Applications")
                return (
                  <motion.button
                    key={c.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...spring, delay: i * 0.04 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => push({ name: "client", id: c.id })}
                    className="glass rounded-[18px] px-3 py-2.5 text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <Avatar avatar={c.avatar} name={c.name} size={38} />
                      <div className="min-w-0 flex-1 leading-tight">
                        <div className="truncate text-[14.5px] font-semibold">{c.name}</div>
                        <div className="mt-0.5 truncate text-[12px] text-[#5b6b86]">
                          {country.name} · {c.visa}
                        </div>
                      </div>
                      <StatusBadge status={c.status} />
                    </div>
                    <div className="mt-2 flex items-center gap-2.5">
                      <div className="h-[5px] flex-1 overflow-hidden rounded-full bg-[#d3e3fa]">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: c.status === "Approved" ? "linear-gradient(90deg,#34c759,#6be28a)" : "linear-gradient(90deg,#0a7aff,#5bb0ff)" }}
                          initial={{ width: 0 }}
                          animate={{ width: `${c.progress}%` }}
                          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 + i * 0.04 }}
                        />
                      </div>
                      <span className="w-8 text-right text-[11.5px] font-semibold text-[#33425e]">{c.progress}%</span>
                    </div>
                  </motion.button>
                );
              return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...spring, delay: i * 0.035 }}
                  className="flex items-center border-b border-white/60 last:border-0"
                >
                  <motion.button
                    whileTap={{ backgroundColor: "rgba(10,122,255,0.08)" }}
                    onClick={() => push({ name: "client", id: c.id })}
                    className="flex min-w-0 flex-1 items-center gap-2.5 px-3.5 py-[7px] text-left"
                  >
                    <Avatar avatar={c.avatar} name={c.name} size={40} dot={c.active ? "green" : "orange"} />
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="truncate text-[15px] font-semibold tracking-tight">{c.name}</div>
                      <div className="mt-[2px] truncate text-[12.5px] text-[#5b6b86]">
                        {tab === "Leads" ? (
                          <>
                            {country.name} · via {c.source}
                          </>
                        ) : (
                          <>
                            {country.name} · <span style={{ color: STATUS_TEXT[c.status] }}>{c.status}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.button>
                  {tab === "Leads" ? (
                    <Tap
                      onClick={() => startApplication(c.id, c.country, c.visa)}
                      className="glass-blue mr-3 flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold"
                    >
                      <UserCheck size={14} strokeWidth={2.4} /> Convert
                    </Tap>
                  ) : (
                    <Flag code={c.country} w={26} className="mr-3" />
                  )}
                </motion.div>
              );
            })}
            {list.length === 0 && (
              <div className="glass rounded-[22px] py-14 text-center text-[15px] text-[#6a7b97]">
                {tab === "Leads" ? "All leads converted 🎉" : "No results"}
                <div className="mt-2 flex justify-center">
                  <Tap onClick={() => openSheet({ type: "newClient" })} className="flex items-center gap-1 text-[14px] font-semibold text-[#0a7aff]">
                    Add client <ArrowRight size={14} />
                  </Tap>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
