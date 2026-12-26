import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, Home, MessageCircle, User, Users } from "lucide-react";
import { useStore, type Tab } from "@/store";
import { spring } from "@/components/ui";

const TABS: { id: Tab; label: string; Icon: typeof Home }[] = [
  { id: "home", label: "Home", Icon: Home },
  { id: "chats", label: "Chats", Icon: MessageCircle },
  { id: "crm", label: "CRM", Icon: Users },
  { id: "reports", label: "Reports", Icon: BarChart3 },
  { id: "profile", label: "Profile", Icon: User },
];

export function TabBar() {
  const { tab, setTab, unreadChats } = useStore();
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 px-3" style={{ paddingBottom: "max(env(safe-area-inset-bottom), 10px)" }}>
      <motion.nav
        initial={{ y: 90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ ...spring, delay: 0.15 }}
        className="glass pointer-events-auto relative flex h-[66px] items-center rounded-[34px] px-1.5"
      >
        {TABS.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <motion.button
              key={id}
              whileTap={{ scale: 0.88 }}
              transition={spring}
              onClick={() => setTab(id)}
              className="relative flex h-[54px] flex-1 flex-col items-center justify-center gap-[2px]"
              aria-label={label}
            >
              {active && (
                <motion.span
                  layoutId="tab-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="glass-pill-active absolute inset-x-1 inset-y-0 rounded-[28px]"
                  style={{ background: "linear-gradient(180deg, rgba(214,232,255,.95), rgba(190,218,255,.7))", boxShadow: "inset 0 1px 0 #fff, 0 2px 10px rgba(10,122,255,.2)" }}
                />
              )}
              <span className="relative">
                <motion.span animate={{ scale: active ? 1.08 : 1, y: active ? -1 : 0 }} transition={spring} className="block">
                  <Icon size={24} strokeWidth={active ? 2.3 : 1.8} color={active ? "#0a7aff" : "#4a5875"} fill={active ? "rgba(10,122,255,0.18)" : "none"} />
                </motion.span>
                <AnimatePresence>
                  {id === "chats" && unreadChats > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={spring}
                      className="absolute -right-2.5 -top-1.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#ff3b30] px-1 text-[10.5px] font-bold text-white shadow-[0_2px_6px_rgba(255,59,48,.5)] ring-[1.5px] ring-white"
                    >
                      {unreadChats}
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
              <span className="relative text-[11px] font-semibold" style={{ color: active ? "#0a7aff" : "#4a5875" }}>
                {label}
              </span>
            </motion.button>
          );
        })}
      </motion.nav>
    </div>
  );
}
