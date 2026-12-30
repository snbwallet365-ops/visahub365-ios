import { AnimatePresence, animate, motion, useDragControls, useMotionValue } from "framer-motion";
import type { ReactNode } from "react";
import { StoreProvider, useStore, type Screen } from "@/store";
import { StatusBar, Toast } from "@/components/ui";
import { TabBar } from "@/components/TabBar";
import { Sheets } from "@/components/Sheets";
import { Splash } from "@/screens/Splash";
import { Home } from "@/screens/Home";
import { Chats } from "@/screens/Chats";
import { ChatDetail } from "@/screens/ChatDetail";
import { CRM } from "@/screens/CRM";
import { ClientProfile } from "@/screens/ClientProfile";
import { Reports } from "@/screens/Reports";
import { Settings } from "@/screens/Settings";
import { Guide } from "@/screens/Guide";
import { MyProfile } from "@/screens/MyProfile";
import { AiAgent } from "@/screens/AiAgent";
import { Sidebar } from "@/components/Sidebar";

function renderScreen(s: Screen) {
  switch (s.name) {
    case "chat":
      return <ChatDetail id={s.id!} />;
    case "client":
      return <ClientProfile id={s.id!} />;
    case "guide":
      return <Guide />;
    case "me":
      return <MyProfile />;
    case "ai":
      return <AiAgent />;
    case "automation":
      
    case "agent":
      
  }
}

/** iOS-style pushed screen: slides in from the right, edge-swipe to go back */
function PushLayer({ children }: { children: ReactNode }) {
  const { pop } = useStore();
  const controls = useDragControls();
  const x = useMotionValue(0);
  return (
    <motion.div
      className="app-bg absolute inset-0 z-[45] overflow-hidden"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", stiffness: 340, damping: 36, mass: 0.9 }}
      style={{ boxShadow: "-12px 0 40px rgba(20,50,110,.18)" }}
    >
      <motion.div
        className="h-full"
        style={{ x }}
        drag="x"
        dragControls={controls}
        dragListener={false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0, right: 1 }}
        onDragEnd={(_, info) => {
          if (info.offset.x > 110 || info.velocity.x > 500) {
            animate(x, 480, { duration: 0.2, ease: "easeOut" }).then(pop);
          } else animate(x, 0, { type: "spring", stiffness: 400, damping: 34 });
        }}
      >
        {children}
      </motion.div>
      <div className="absolute inset-y-0 left-0 z-50 w-4" style={{ touchAction: "none" }} onPointerDown={(e) => controls.start(e)} />
    </motion.div>
  );
}

function Shell() {
  const { phase, tab, stack } = useStore();
  const pushed = stack.length > 0;

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[radial-gradient(60%_50%_at_20%_10%,#cfe3ff,transparent),radial-gradient(50%_50%_at_90%_90%,#bcd6ff,transparent),#dbe8fb] min-[500px]:p-4">
      <div className="app-bg relative flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden min-[500px]:h-[min(900px,calc(100dvh-32px))] min-[500px]:rounded-[52px] min-[500px]:shadow-[0_40px_90px_rgba(30,70,150,.35),0_0_0_1px_rgba(255,255,255,.7),0_0_0_9px_rgba(255,255,255,.35)]">
        {/* ambient liquid blobs — give the glass something to refract */}
        <motion.div className="pointer-events-none absolute -left-16 top-24 h-64 w-64 rounded-full bg-[#7fb8ff]/50 blur-3xl" animate={{ x: [0, 40, 0], y: [0, 30, 0] }} transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div className="pointer-events-none absolute -right-20 top-[48%] h-72 w-72 rounded-full bg-[#a9cbff]/60 blur-3xl" animate={{ x: [0, -40, 0], y: [0, -30, 0] }} transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div className="pointer-events-none absolute -bottom-10 left-10 h-56 w-56 rounded-full bg-[#c4b5ff]/35 blur-3xl" animate={{ x: [0, 30, 0], y: [0, -20, 0] }} transition={{ duration: 19, repeat: Infinity, ease: "easeInOut" }} />

        <StatusBar />

        {phase === "app" && (
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <motion.div className="absolute inset-0" animate={{ x: pushed ? "-24%" : 0, scale: pushed ? 0.97 : 1 }} transition={{ type: "spring", stiffness: 340, damping: 36 }}>
              <AnimatePresence mode="wait" initial>
                <motion.div
                  key={tab}
                  className="absolute inset-0"
                  initial={{ opacity: 0, y: 14, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.99 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {tab === "home" && <Home />}
                  {tab === "chats" && <Chats />}
                  {tab === "crm" && <CRM />}
                  {tab === "reports" && <Reports />}
                  {tab === "profile" && <Settings />}
                </motion.div>
              </AnimatePresence>
              <motion.div className="pointer-events-none absolute inset-0 z-[41] bg-[#0b1630]" animate={{ opacity: pushed ? 0.18 : 0 }} />
            </motion.div>

            <TabBar />
            <Sidebar />

            <AnimatePresence initial={false}>
              {stack.map((s, i) => (
                <PushLayer key={`${i}-${s.name}-${s.id ?? ""}`}>{renderScreen(s)}</PushLayer>
              ))}
            </AnimatePresence>
          </div>
        )}

        <Sheets />
        <Toast message={useStore().toast} />

        <AnimatePresence>{phase === "splash" && <Splash key="splash" />}</AnimatePresence>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
