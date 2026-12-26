import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays } from "lucide-react";
import { COUNTRIES, REPORTS, type Range } from "@/data";
import { Flag } from "@/components/Flag";
import { CountUp, PageHeader, RoundBtn, Segmented, Tap, rise, spring, stagger } from "@/components/ui";
import { useStore } from "@/store";

const W = 340;
const H = 190;
const PX = 14;
const PT = 34;
const PB = 20;

function curve(pts: { x: number; y: number }[]) {
  let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += ` C${(p1.x + (p2.x - p0.x) / 6).toFixed(1)} ${(p1.y + (p2.y - p0.y) / 6).toFixed(1)} ${(p2.x - (p3.x - p1.x) / 6).toFixed(1)} ${(p2.y - (p3.y - p1.y) / 6).toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

const RANGES: Range[] = ["7D", "30D", "3M", "1Y"];

export function Reports() {
  const { openSheet, say } = useStore();
  const [range, setRange] = useState<Range>("7D");
  const data = REPORTS[range];
  const peak = data.points.indexOf(Math.max(...data.points));
  const [picked, setPicked] = useState<number | null>(null);
  const active = picked ?? peak;

  const pts = useMemo(
    () =>
      data.points.map((v, i) => ({
        x: PX + (i * (W - PX * 2)) / (data.points.length - 1),
        y: H - PB - (v / 100) * (H - PT - PB),
      })),
    [data]
  );
  const line = curve(pts);
  const area = `${line} L${pts[pts.length - 1].x} ${H - PB} L${pts[0].x} ${H - PB} Z`;
  const delta = active === peak ? data.growth : Math.round((data.points[active] / data.points[0] - 1) * 100);
  const up = delta >= 0;

  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    let best = 0;
    pts.forEach((p, i) => Math.abs(p.x - x) < Math.abs(pts[best].x - x) && (best = i));
    setPicked(best);
  };

  const stats = [
    { label: "New Clients", value: data.clients, d: data.dc },
    { label: "Applications", value: data.apps, d: data.da },
    { label: "Approved", value: data.approved, d: data.dp },
  ];

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Reports"
        right={
          <RoundBtn onClick={() => say("Showing live data · updated just now")} size={36}>
            <CalendarDays size={20} strokeWidth={1.9} />
          </RoundBtn>
        }
      />
      <motion.div variants={stagger} initial="hidden" animate="show" className="no-scrollbar flex-1 overflow-y-auto px-5 pb-[120px]">
        <motion.div variants={rise}>
          <Segmented
            id="range"
            variant="blue"
            options={RANGES}
            value={range}
            onChange={(r) => {
              setRange(r);
              setPicked(null);
            }}
            className="glass-thin rounded-full p-1"
          />
        </motion.div>

        <motion.div variants={rise} className="glass relative mt-3 overflow-hidden rounded-[26px] px-1 pb-2 pt-1">
          <div className="relative touch-pan-y select-none" onPointerDown={pick} onPointerMove={(e) => e.buttons === 1 && pick(e)}>
            <svg viewBox={`0 0 ${W} ${H}`} className="block w-full">
              <defs>
                <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#2f8bff" stopOpacity=".38" />
                  <stop offset="1" stopColor="#2f8bff" stopOpacity=".03" />
                </linearGradient>
                <clipPath id="reveal">
                  <motion.rect x="0" y="0" height={H} initial={{ width: 0 }} animate={{ width: W }} transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }} />
                </clipPath>
              </defs>
              {[0.25, 0.5, 0.75].map((f) => (
                <line key={f} x1="0" x2={W} y1={PT + (H - PT - PB) * f} y2={PT + (H - PT - PB) * f} stroke="#9bb5dc" strokeOpacity=".25" strokeDasharray="3 5" />
              ))}
              {pts.map((p, i) => (
                <line key={i} x1={p.x} x2={p.x} y1={PT - 10} y2={H - PB} stroke="#9bb5dc" strokeOpacity={i === active ? 0.6 : 0.2} />
              ))}
              <g clipPath="url(#reveal)">
                <motion.path animate={{ d: area }} initial={false} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} fill="url(#area)" />
                <motion.path animate={{ d: line }} initial={false} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} fill="none" stroke="#2f8bff" strokeWidth="2.6" strokeLinecap="round" />
                {pts.map((p, i) => (
                  <motion.circle key={i} animate={{ cx: p.x, cy: p.y, r: i === active ? 5.5 : 3.6 }} initial={false} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} fill="#fff" stroke="#2f8bff" strokeWidth="2.4" />
                ))}
              </g>
              {data.labels.map((l, i) => (
                <text key={l + i} x={pts[i].x} y={H - 4} textAnchor="middle" fontSize="9.5" fill="#7c8aa3">
                  {l}
                </text>
              ))}
            </svg>
            <motion.div
              animate={{ left: `${(pts[active].x / W) * 100}%`, top: `${(pts[active].y / H) * 100}%` }}
              transition={spring}
              className="glass pointer-events-none absolute -translate-x-1/2 -translate-y-[calc(100%+12px)] whitespace-nowrap rounded-full px-3 py-1 text-[14px] font-bold"
              style={{ color: up ? "#0a7aff" : "#e8820c" }}
            >
              <span className="flex items-center gap-1">
                {up ? <ArrowUpRight size={15} strokeWidth={2.8} /> : <ArrowDownRight size={15} strokeWidth={2.8} />}
                {up ? "+" : ""}
                {delta}%
              </span>
            </motion.div>
          </div>
        </motion.div>

        <div className="mt-3 grid grid-cols-3 gap-2.5">
          {stats.map((s) => (
            <motion.div key={s.label} variants={rise} className="glass rounded-[20px] px-3 py-3">
              <div className="text-[11.5px] font-medium text-[#5b6b86]">{s.label}</div>
              <CountUp to={s.value} className="mt-0.5 block text-[24px] font-bold leading-tight tracking-tight" duration={0.9} />
              <div className="mt-0.5 flex items-center gap-0.5 text-[12px] font-semibold text-[#1fa24a]">
                <ArrowUpRight size={13} strokeWidth={2.8} />+{s.d}%
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div variants={rise} className="mb-2.5 mt-5 flex items-center justify-between">
          <h2 className="text-[17px] font-bold tracking-tight">Top Countries</h2>
          <Tap onClick={() => openSheet({ type: "countries" })} className="flex items-center gap-1 text-[13px] font-semibold text-[#0a7aff]">
            See All <ArrowRight size={13} strokeWidth={2.6} />
          </Tap>
        </motion.div>
        <div className="grid grid-cols-4 gap-2.5">
          {COUNTRIES.slice(0, 4).map((c) => (
            <motion.button key={c.code} variants={rise} whileTap={{ scale: 0.93 }} onClick={() => openSheet({ type: "country", code: c.code })} className="glass flex flex-col items-center gap-1 rounded-[18px] py-3">
              <Flag code={c.code} w={40} />
              <span className="mt-0.5 text-[11.5px] font-medium text-[#33425e]">{c.name}</span>
              <span className="text-[12.5px] font-bold text-[#0a7aff]">{c.share}%</span>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
