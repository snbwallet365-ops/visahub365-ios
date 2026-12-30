import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  Check,
  Clock3,
  FileText,
  Globe2,
  Lightbulb,
  ListChecks,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { Tap, rise, stagger, spring } from "@/components/ui";
import { useStore } from "@/store";

const KEY = "visahub365.guide.v1";

type Step = { id: string; text: string };
type Section = {
  id: string;
  title: string;
  sub: string;
  Icon: typeof BookOpen;
  steps: Step[];
  note?: string;
};

const SECTIONS: Section[] = [
  {
    id: "start",
    title: "Getting started",
    sub: "First five minutes",
    Icon: Sparkles,
    steps: [
      { id: "s1", text: "Home-এ উপরের নাম আর নিচের নেভিগেশন দেখে নিন: Home, Chats, CRM, Reports, Profile।" },
      { id: "s2", text: "CRM-এ গিয়ে সব ক্লায়েন্ট এক লিস্টে পাবেন, উপরে সার্চ বক্স আছে।" },
      { id: "s3", text: "নতুন কাজ শুরু করুন Home-এর “New Client” দিয়ে।" },
    ],
  },
  {
    id: "client",
    title: "Add a new client",
    sub: "নতুন আবেদনকারী যোগ",
    Icon: UserPlus,
    steps: [
      { id: "c1", text: "Home বা CRM-এ “New Client” চাপুন।" },
      { id: "c2", text: "নাম, ফোন, দেশ (ডিফল্ট New Zealand) আর ভিসার ধরন দিন।" },
      { id: "c3", text: "সেভ করলে ক্লায়েন্ট সাথে সাথে CRM ও Reports-এ দেখা যাবে।" },
      { id: "c4", text: "ক্লায়েন্ট কার্ডে চাপলে পুরো প্রোফাইল খুলবে।" },
    ],
  },
  {
    id: "country",
    title: "Country → applicant",
    sub: "দেশ ধরে কাজ",
    Icon: Globe2,
    steps: [
      { id: "g1", text: "Home-এর Countries সেকশনে দেশ বেছে নিন (New Zealand সবার আগে)।" },
      { id: "g2", text: "দেশের কার্ডে চাপলে সেই দেশের সব আবেদনকারী রো-তে দেখাবে, সাথে ডকুমেন্ট % আর স্ট্যাটাস।" },
      { id: "g3", text: "যে কোনো রো-তে চাপলে ওই আবেদনকারীর সম্পূর্ণ প্রোফাইল খুলবে।" },
    ],
  },
  {
    id: "docs",
    title: "Documents",
    sub: "ফাইল আপলোড ও দেখা",
    Icon: FileText,
    steps: [
      { id: "d1", text: "প্রোফাইলের Documents কার্ডে চারটি স্লট: Passport, Photo, Insurance, Other।" },
      { id: "d2", text: "“Upload document” চেপে ছবি বা PDF বেছে নিন (৩MB পর্যন্ত)।" },
      { id: "d3", text: "থাম্বনেইলে চাপলে ফুল-স্ক্রিন প্রিভিউ; উপরে ডিলিট বাটন।" },
      { id: "d4", text: "পাসপোর্ট স্ক্যান থেকে নম্বর, জন্মতারিখ, মেয়াদ — সব Passport details কার্ডে।" },
    ],
    note: "আপলোড করা ফাইল এই ডিভাইসেই সেভ থাকে।",
  },
  {
    id: "stages",
    title: "Application stages",
    sub: "স্ট্যাটাসের অর্থ",
    Icon: ListChecks,
    steps: [
      { id: "a1", text: "Pending — কাগজপত্র এখনো সম্পূর্ণ নয়।" },
      { id: "a2", text: "In Process — ফাইল জমা, প্রসেসিং চলছে।" },
      { id: "a3", text: "In Review — এম্বেসি/ইমিগ্রেশন রিভিউতে।" },
      { id: "a4", text: "Approved — ভিসা অনুমোদিত; ডিপ্লয়মেন্টের তারিখ ঠিক করুন।" },
    ],
  },
  {
    id: "daily",
    title: "Daily routine",
    sub: "প্রতিদিনের নিয়ম",
    Icon: Clock3,
    steps: [
      { id: "r1", text: "সকালে CRM-এ “Pending” আর “In Review” ফিল্টার করে দেখে নিন।" },
      { id: "r2", text: "যাদের ডকুমেন্ট কম, প্রোফাইল থেকে আপলোড করিয়ে নিন।" },
      { id: "r3", text: "সন্ধ্যায় Reports-এ স্ট্যাটাস কাউন্ট মিলিয়ে নিন।" },
    ],
  },
];

const TIPS = [
  "সার্চ বক্সে নামের প্রথম অংশ লিখলেই ক্লায়েন্ট পাওয়া যায়।",
  "প্রোফাইলের ডানে-বাঁয়ে স্বাইপ করে আগের স্ক্রিনে ফেরা যায়।",
  "ডকুমেন্ট % যত বেশি, আবেদন তত দ্রুত প্রসেস হয়।",
];

export function Guide() {
  const { pop } = useStore();
  const [done, setDone] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[];
    } catch {
      return [];
    }
  });
  const [open, setOpen] = useState<string[]>(["start"]);

  const total = useMemo(() => SECTIONS.reduce((n, s) => n + s.steps.length, 0), []);
  const pct = Math.round((done.filter((d) => SECTIONS.some((s) => s.steps.some((x) => x.id === d))).length / total) * 100);

  function toggleStep(id: string) {
    setDone((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  return (
    <div className="flex h-full flex-col">
      <div className="relative flex shrink-0 items-center gap-2 px-3 pb-2 pt-1">
        <Tap onClick={pop} className="flex h-10 w-10 items-center justify-center" aria-label="Back">
          <ChevronLeft size={28} strokeWidth={2.2} />
        </Tap>
        <div className="leading-tight">
          <div className="text-[17px] font-bold tracking-tight">Guideline</div>
          <div className="text-[12.5px] text-[#6a7b97]">VisaHUB365 কীভাবে চালাবেন</div>
        </div>
      </div>

      <motion.div variants={stagger} initial="hidden" animate="show" className="no-scrollbar flex-1 overflow-y-auto px-4 pb-[120px]">
        <motion.div variants={rise} className="glass relative overflow-hidden rounded-[26px] p-4">
          <motion.div
            className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[#7fb2ff]/35 blur-2xl"
            animate={{ scale: [1, 1.18, 1], opacity: [0.5, 0.85, 0.5] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-[16px] bg-gradient-to-b from-[#1f7bff] to-[#0a55ea] text-white shadow-[0_8px_20px_-8px_rgba(10,85,234,.8)]">
              <BookOpen size={24} />
            </div>
            <div className="flex-1">
              <div className="text-[15.5px] font-bold">Your progress</div>
              <div className="text-[12.5px] text-[#6a7b97]">
                {pct}% complete · {total} steps
              </div>
            </div>
            <div className="text-[22px] font-extrabold tracking-tight text-[#0a62e8]">{pct}%</div>
          </div>
          <div className="mt-3 h-[8px] overflow-hidden rounded-full bg-white/70">
            <motion.div
              className="h-full rounded-full"
              style={{ background: "linear-gradient(90deg,#0a7aff,#5bb0ff)" }}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
          </div>
        </motion.div>

        {SECTIONS.map((section, index) => {
          const isOpen = open.includes(section.id);
          const sectionDone = section.steps.filter((s) => done.includes(s.id)).length;
          return (
            <motion.div key={section.id} variants={rise} className="glass mt-3 overflow-hidden rounded-[22px]">
              <Tap
                onClick={() => setOpen((prev) => (prev.includes(section.id) ? prev.filter((x) => x !== section.id) : [...prev, section.id]))}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
              >
                <span className="grid h-[40px] w-[40px] place-items-center rounded-[13px] bg-gradient-to-b from-[#e3efff] to-[#cfe3ff] text-[#0a62e8] shadow-[inset_0_1px_0_#fff]">
                  <section.Icon size={21} strokeWidth={1.9} />
                </span>
                <div className="flex-1 leading-tight">
                  <div className="text-[15.5px] font-semibold">{section.title}</div>
                  <div className="mt-0.5 text-[12.5px] text-[#6a7b97]">
                    {section.sub} · {sectionDone}/{section.steps.length}
                  </div>
                </div>
                <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={spring} className="text-[#9aa8c0]">
                  <ChevronDown size={19} />
                </motion.span>
              </Tap>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key="body"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-3 pb-3">
                      {section.steps.map((step, i) => {
                        const checked = done.includes(step.id);
                        return (
                          <Tap
                            key={step.id}
                            onClick={() => toggleStep(step.id)}
                            className="mt-1.5 flex w-full items-start gap-2.5 rounded-[14px] bg-white/55 px-3 py-2.5 text-left"
                          >
                            <motion.span
                              animate={checked ? { scale: [1, 1.18, 1] } : { scale: 1 }}
                              transition={spring}
                              className={`mt-0.5 grid h-[20px] w-[20px] shrink-0 place-items-center rounded-full border ${checked ? "border-[#0a7aff] bg-[#0a7aff] text-white" : "border-[#b9c9e2] bg-white text-transparent"}`}
                            >
                              <Check size={13} strokeWidth={3} />
                            </motion.span>
                            <span className={`text-[13.5px] leading-snug ${checked ? "text-[#7f8ea6] line-through" : "text-[#1d2b47]"}`}>
                              <span className="mr-1 font-semibold text-[#0a62e8]">{index + 1}.{i + 1}</span>
                              {step.text}
                            </span>
                          </Tap>
                        );
                      })}
                      {section.note && (
                        <div className="mt-2 rounded-[12px] bg-[#eaf2ff]/80 px-3 py-2 text-[12px] text-[#3f5580]">{section.note}</div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}

        <motion.div variants={rise} className="glass mt-3 rounded-[22px] p-4">
          <div className="flex items-center gap-2 text-[15px] font-bold">
            <Lightbulb size={18} className="text-[#f0a020]" /> Tips
          </div>
          <div className="mt-2 space-y-1.5">
            {TIPS.map((tip) => (
              <div key={tip} className="flex items-start gap-2 text-[13px] leading-snug text-[#3f5580]">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0a7aff]" />
                {tip}
              </div>
            ))}
          </div>
        </motion.div>

        <div className="mt-4 text-center text-[11.5px] text-[#8b99b0]">VisaHUB365 · Guideline v1</div>
      </motion.div>
    </div>
  );
}
