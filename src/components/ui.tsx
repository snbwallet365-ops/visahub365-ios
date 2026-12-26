import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useDragControls, useMotionValue, useTransform, type HTMLMotionProps } from "framer-motion";
import { Battery, Globe, Signal, Wifi, Zap } from "lucide-react";
import { AVATARS, type Channel, type Status } from "@/data";
import { Flag } from "@/components/Flag";
import { cn } from "@/utils/cn";

export const spring = { type: "spring", stiffness: 420, damping: 34, mass: 0.9 } as const;
export const softSpring = { type: "spring", stiffness: 260, damping: 28 } as const;

/* ---------------- Pressable ---------------- */
export function Tap({ className, children, ...rest }: HTMLMotionProps<"button">) {
  return (
    <motion.button whileTap={{ scale: 0.95 }} transition={spring} className={className} {...rest}>
      {children}
    </motion.button>
  );
}

/* ---------------- Status bar (shown on desktop frame only) ---------------- */
export function StatusBar() {
  const [time, setTime] = useState(() => fmt());
  useEffect(() => {
    const t = setInterval(() => setTime(fmt()), 15000);
    return () => clearInterval(t);
  }, []);
  return (
    <>
      <div className="min-[500px]:hidden" style={{ height: "max(env(safe-area-inset-top), 10px)" }} />
      <div className="relative z-50 hidden h-[50px] shrink-0 items-center justify-between px-8 pt-2 min-[500px]:flex">
        <span className="w-24 text-[16px] font-semibold tracking-tight">{time}</span>
        <div className="absolute left-1/2 top-[11px] h-[30px] w-[104px] -translate-x-1/2 rounded-full bg-black" />
        <span className="flex w-24 items-center justify-end gap-1.5">
          <Signal size={16} strokeWidth={2.6} />
          <Wifi size={17} strokeWidth={2.6} />
          <Battery size={24} strokeWidth={2} fill="currentColor" />
        </span>
      </div>
    </>
  );
}
function fmt() {
  const d = new Date();
  return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/* ---------------- Avatar ---------------- */
const GRADS = [
  ["#5ac8fa", "#0a7aff"],
  ["#ff9f6b", "#ff5e7e"],
  ["#a78bfa", "#6366f1"],
  ["#34d399", "#0ea5a5"],
  ["#fbbf24", "#f97316"],
];
export function Avatar({
  avatar,
  name,
  size = 44,
  dot,
  className,
}: {
  avatar?: string;
  name: string;
  size?: number;
  dot?: "green" | "orange" | false;
  className?: string;
}) {
  const src = avatar ? AVATARS[avatar] : undefined;
  const g = GRADS[name.charCodeAt(0) % GRADS.length];
  const initials = name
    .replace("Group: ", "")
    .split(" ")
    .slice(0, 2)
    .map((s) => s[0])
    .join("");
  return (
    <span className={cn("relative inline-block shrink-0", className)} style={{ width: size, height: size }}>
      {src ? (
        <img src={src} alt={name} draggable={false} className="h-full w-full rounded-full object-cover shadow-[0_2px_8px_rgba(20,50,110,.2)] ring-2 ring-white/80" />
      ) : (
        <span
          className="flex h-full w-full items-center justify-center rounded-full font-semibold text-white ring-2 ring-white/80"
          style={{ background: `linear-gradient(135deg, ${g[0]}, ${g[1]})`, fontSize: size * 0.36 }}
        >
          {initials}
        </span>
      )}
      {dot && (
        <span
          className="absolute bottom-0 right-0 rounded-full border-2 border-white"
          style={{ width: size * 0.27, height: size * 0.27, background: dot === "green" ? "#34c759" : "#ff9f0a" }}
        />
      )}
    </span>
  );
}

/* ---------------- Toggle ---------------- */
export function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <motion.button
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      animate={{ backgroundColor: on ? "#34c759" : "rgba(120,130,150,0.25)" }}
      transition={{ duration: 0.25 }}
      className="relative h-[31px] w-[51px] shrink-0 rounded-full p-[2px]"
      style={{ boxShadow: "inset 0 1px 3px rgba(0,0,0,.12)" }}
    >
      <motion.span
        className="block h-[27px] w-[27px] rounded-full bg-white"
        style={{ boxShadow: "0 3px 8px rgba(0,0,0,.25), 0 1px 1px rgba(0,0,0,.1)" }}
        animate={{ x: on ? 20 : 0 }}
        whileTap={{ width: 33, x: on ? 14 : 0 }}
        transition={{ type: "spring", stiffness: 600, damping: 32 }}
      />
    </motion.button>
  );
}

/* ---------------- Segmented / chips with sliding pill ---------------- */
export function Segmented<T extends string>({
  id,
  options,
  value,
  onChange,
  variant = "chip",
  className,
  render,
}: {
  id: string;
  options: T[];
  value: T;
  onChange: (v: T) => void;
  variant?: "chip" | "blue";
  className?: string;
  render?: (o: T) => ReactNode;
}) {
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      {options.map((o) => {
        const active = o === value;
        return (
          <motion.button
            key={o}
            whileTap={{ scale: 0.94 }}
            onClick={() => onChange(o)}
            className={cn(
              "relative flex-1 rounded-full px-3 py-[7px] text-[13px] font-semibold transition-colors",
              active ? (variant === "blue" ? "text-white" : "text-[#0a7aff]") : "text-[#51627f]"
            )}
          >
            {active && (
              <motion.span
                layoutId={id}
                transition={spring}
                className={cn("absolute inset-0 rounded-full", variant === "blue" ? "glass-blue" : "bg-[#d6e8ff]")}
                style={variant === "chip" ? { boxShadow: "inset 0 1px 0 rgba(255,255,255,.9), 0 1px 4px rgba(10,122,255,.15)" } : undefined}
              />
            )}
            <span className="relative">{render ? render(o) : o}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

/* ---------------- Status badge ---------------- */
const STATUS_STYLE: Record<Status, string> = {
  Approved: "text-[#1fa24a] bg-[#d7f5df]",
  "In Process": "text-[#e8820c] bg-[#fff0d9]",
  Pending: "text-[#e8820c] bg-[#fff0d9]",
  "In Review": "text-[#e8820c] bg-[#fff0d9]",
  Lead: "text-[#1fa24a] bg-[#d7f5df]",
};
export function StatusBadge({ status, size = "sm" }: { status: Status; size?: "sm" | "md" }) {
  return (
    <span className={cn("inline-block rounded-full font-semibold", STATUS_STYLE[status], size === "sm" ? "px-2.5 py-[3px] text-[11px]" : "px-3.5 py-1 text-[12.5px]")}>
      {status}
    </span>
  );
}
export const STATUS_TEXT: Record<Status, string> = {
  Approved: "#1fa24a",
  "In Process": "#f08c00",
  Pending: "#f08c00",
  "In Review": "#f08c00",
  Lead: "#1fa24a",
};

/* ---------------- Count up ---------------- */
export function CountUp({ to, className, duration = 1.1 }: { to: number; className?: string; duration?: number }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => Math.round(v).toLocaleString("en-US"));
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const c = animate(mv, to, { duration, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [to, mv, duration]);
  useEffect(() => text.on("change", (v) => ref.current && (ref.current.textContent = v)), [text]);
  return (
    <span ref={ref} className={className}>
      0
    </span>
  );
}

/* ---------------- Brand/channel icons ---------------- */
export function ChannelIcon({ channel, size = 52, name }: { channel: Channel; size?: number; name?: string }) {
  const s = { width: size, height: size };
  if (channel === "whatsapp")
    return (
      <span style={s} className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#4ee27a] to-[#18b84a] shadow-[0_4px_12px_rgba(24,184,74,.4),inset_0_1px_0_rgba(255,255,255,.5)]">
        <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none">
          <path d="M12 3.2a8.8 8.8 0 0 0-7.5 13.4L3.3 20.8l4.3-1.1A8.8 8.8 0 1 0 12 3.2Z" stroke="#fff" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M9.2 8.3c.3-.4.7-.3.9.1l.7 1.5c.1.3 0 .5-.2.8l-.4.5c.6 1.2 1.6 2.100 2.800 2.700l.5-.5c.2-.2.5-.3.8-.2l1.500.7c.4.200.4.600.1.9-.6.800-1.500 1-2.400.700-2.600-.9-4.400-2.700-5.100-5-.2-.8 0-1.500.8-2.200Z" fill="#fff" />
        </svg>
      </span>
    );
  if (channel === "messenger")
    return (
      <span style={s} className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#ff5fa2] via-[#a35cff] to-[#2d7bff] shadow-[0_4px_12px_rgba(120,80,255,.35),inset_0_1px_0_rgba(255,255,255,.5)]">
        <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="#fff">
          <path d="M12 2C6.5 2 2 6.200 2 11.500c0 2.900 1.300 5.500 3.400 7.200V22l3.100-1.700c1.100.3 2.200.5 3.500.5 5.500 0 10-4.200 10-9.500S17.500 2 12 2Zm1 12.700-2.500-2.600-4.800 2.600 5.300-5.600 2.500 2.600 4.800-2.600-5.300 5.600Z" />
        </svg>
      </span>
    );
  if (channel === "web")
    return (
      <span style={s} className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#e6f1ff] to-[#cfe3ff] text-[#0a7aff] shadow-[0_4px_12px_rgba(10,122,255,.2),inset_0_1px_0_#fff]">
        <Globe size={size * 0.56} strokeWidth={1.8} />
      </span>
    );
  if (channel === "partner")
    return (
      <span style={s} className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#1b2538] to-[#05080f] text-[#32e26a] shadow-[0_4px_12px_rgba(0,0,0,.35),inset_0_1px_0_rgba(255,255,255,.2)]">
        <Zap size={size * 0.5} fill="currentColor" strokeWidth={1.5} />
      </span>
    );
  return (
    <span style={s} className="grid shrink-0 grid-cols-2 place-items-center gap-[3px] rounded-full bg-gradient-to-b from-[#dbe9ff] to-[#c4dcff] p-[11px] shadow-[0_4px_12px_rgba(10,122,255,.2),inset_0_1px_0_#fff]" title={name}>
      <Flag code="au" w={14} />
      <Flag code="rs" w={14} />
      <Flag code="tr" w={14} />
      <Flag code="sg" w={14} />
    </span>
  );
}

/* ---------------- Bottom sheet ---------------- */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  const controls = useDragControls();
  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-[80]">
          <motion.div
            className="absolute inset-0 bg-[#0b1630]/30 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="glass absolute inset-x-2 bottom-2 max-h-[88%] overflow-hidden rounded-[34px]"
            style={{ background: "linear-gradient(180deg, rgba(255,255,255,.92), rgba(240,247,255,.86))" }}
            initial={{ y: "105%" }}
            animate={{ y: 0 }}
            exit={{ y: "105%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            drag="y"
            dragControls={controls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => (i.offset.y > 110 || i.velocity.y > 600) && onClose()}
          >
            <div className="cursor-grab pb-1 pt-2.5" style={{ touchAction: "none" }} onPointerDown={(e) => controls.start(e)}>
              <div className="mx-auto h-[5px] w-10 rounded-full bg-[#9aa8c0]/50" />
              {title && <div className="px-6 pt-3 text-center text-[17px] font-bold">{title}</div>}
            </div>
            <div className="no-scrollbar max-h-[calc(88dvh-60px)] overflow-y-auto px-5 pb-6 pt-3">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Toast ---------------- */
export function Toast({ message }: { message: string | null }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          key={message}
          initial={{ y: -40, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -30, opacity: 0, scale: 0.92 }}
          transition={spring}
          className="glass pointer-events-none absolute left-1/2 top-[56px] z-[100] -translate-x-1/2 whitespace-nowrap rounded-full px-5 py-2.5 text-[14px] font-semibold text-[#0f1b33] min-[500px]:top-[66px]"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Page header ---------------- */
export function PageHeader({
  title,
  left,
  right,
  center,
}: {
  title?: ReactNode;
  left?: ReactNode;
  right?: ReactNode;
  center?: ReactNode;
}) {
  return (
    <div className="relative z-20 flex shrink-0 items-center justify-between px-5 pb-2 pt-1">
      {center ?? (
        <>
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {left}
            <h1 className="truncate text-[22px] font-bold tracking-tight">{title}</h1>
          </div>
          <div className="flex items-center gap-2">{right}</div>
        </>
      )}
    </div>
  );
}

export function RoundBtn({ children, onClick, blue, size = 38, className }: { children: ReactNode; onClick?: () => void; blue?: boolean; size?: number; className?: string }) {
  return (
    <Tap
      onClick={onClick}
      className={cn("flex shrink-0 items-center justify-center rounded-full", blue ? "glass-blue" : "glass-thin text-[#1d2b48]", className)}
      style={{ width: size, height: size }}
    >
      {children}
    </Tap>
  );
}

/* stagger helpers */
export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.055, delayChildren: 0.05 } } };
export const rise = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 320, damping: 28 } },
} as const;
