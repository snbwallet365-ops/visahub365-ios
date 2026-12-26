import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import splash from "@/assets/splash.jpg";
import { useStore } from "@/store";

export function Logo({ size = 1 }: { size?: number }) {
  return (
    <div className="flex flex-col items-center" style={{ transform: `scale(${size})` }}>
      <motion.svg
        width="150"
        height="84"
        viewBox="0 0 150 84"
        initial={{ opacity: 0, x: -40, y: 20, rotate: -8 }}
        animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
        transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.25 }}
      >
        <defs>
          <linearGradient id="lb" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#0a3fc4" />
            <stop offset="1" stopColor="#2f8bff" />
          </linearGradient>
          <linearGradient id="ly" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#ffb300" />
            <stop offset="1" stopColor="#ffe14d" />
          </linearGradient>
        </defs>
        <path d="M6 62 C28 30 78 10 143 6 C108 14 76 32 56 60 C44 56 22 56 6 62Z" fill="url(#lb)" />
        <path d="M70 26 C92 12 118 6 143 6 C120 20 106 38 98 58 C92 44 82 34 70 26Z" fill="url(#ly)" />
        <path d="M54 62 C70 40 92 28 120 18 C98 34 84 50 78 70 C70 64 62 62 54 62Z" fill="#0b3aa8" opacity=".92" />
      </motion.svg>
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.45 }}
        className="-mt-1 bg-gradient-to-b from-[#0a3fc4] to-[#1f78ff] bg-clip-text text-[42px] font-extrabold italic leading-none tracking-tight text-transparent"
        style={{ fontFamily: "'SF Pro Display', -apple-system, 'Segoe UI', sans-serif", letterSpacing: "-0.04em" }}
      >
        VisaHUB365
      </motion.div>
    </div>
  );
}

export function Splash() {
  const { start } = useStore();
  return (
    <motion.div
      className="absolute inset-0 z-[90] overflow-hidden"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.08, filter: "blur(10px)" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.img
        src={splash}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
        initial={{ scale: 1.15 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-white/70 via-white/10 to-[#0a3a8a]/40" />
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div className="absolute left-1/2 top-[26%] h-[320px] w-[320px] -translate-x-1/2 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(10,122,255,.42), rgba(10,122,255,0) 70%)" }}
          animate={{ scale: [0.85, 1.15, 0.85], opacity: [0.55, 0.9, 0.55] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div className="absolute left-1/2 top-[26%] h-[190px] w-[190px] -translate-x-1/2 rounded-full border border-white/60"
          animate={{ scale: [1, 1.5], opacity: [0.7, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }} />
        <motion.div className="absolute left-1/2 top-[26%] h-[190px] w-[190px] -translate-x-1/2 rounded-full border border-white/40"
          animate={{ scale: [1, 1.9], opacity: [0.5, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut", delay: 1.2 }} />
        {[[18,22],[78,34],[30,70],[70,64],[50,12]].map(([x,y],i)=>(
          <motion.span key={i} className="absolute h-1.5 w-1.5 rounded-full bg-white/80"
            style={{ left: x+"%", top: y+"%" }}
            animate={{ y: [0,-16,0], opacity: [0.2,0.9,0.2] }}
            transition={{ duration: 3+i*0.6, repeat: Infinity, ease: "easeInOut", delay: i*0.3 }} />
        ))}
      </div>
      <div className="relative flex h-full flex-col items-center px-8" style={{ paddingTop: "max(env(safe-area-inset-top), 24px)" }}>
        <div className="mt-[11dvh]">
          <Logo />
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            className="mt-3 text-center text-[17px] font-medium text-[#13213f]"
          >
            Your Visa, Our Priority
          </motion.p>
        </div>
        <div className="mt-auto flex w-full flex-col items-center pb-10" style={{ paddingBottom: "max(env(safe-area-inset-bottom), 40px)" }}>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.95, duration: 0.6 }}
            className="mb-5 text-center text-[18px] font-semibold leading-snug text-white drop-shadow-[0_2px_8px_rgba(0,30,90,.5)]"
          >
            Smart Visa Agency
            <br />
            Your Visa, Our Priority
          </motion.div>
          <motion.button
            onClick={start}
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 240, damping: 22, delay: 1.1 }}
            className="glass relative flex h-[56px] w-full max-w-[290px] items-center justify-center gap-2.5 overflow-hidden rounded-full text-[18px] font-semibold text-[#14305f]"
            style={{ background: "linear-gradient(180deg, rgba(255,255,255,.65), rgba(215,232,255,.45))" }}
          >
            <span className="shimmer absolute inset-0 overflow-hidden rounded-full" />
            <span className="relative">Get Started</span>
            <ArrowRight size={20} className="relative" strokeWidth={2.4} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
