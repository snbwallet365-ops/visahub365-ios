import { useEffect, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Check, ChevronRight, Clock, Mail, MessageCircle, Phone } from "lucide-react";
import { COUNTRIES, TRIGGERS, ACTIONS, countryByCode, type CountryCode } from "@/data";
import { Flag } from "@/components/Flag";
import { Avatar, Sheet, Tap, Toggle, spring } from "@/components/ui";
import { useStore } from "@/store";

function Label({ children }: { children: ReactNode }) {
  return <div className="mb-1.5 ml-1 mt-4 text-[12.5px] font-semibold uppercase tracking-wide text-[#6a7b97]">{children}</div>;
}
function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className="glass-thin h-[48px] w-full rounded-[16px] px-4 text-[16px] outline-none placeholder:text-[#8a97ad] focus:ring-2 focus:ring-[#0a7aff]/40" />;
}
function Primary({ children, disabled, onClick }: { children: ReactNode; disabled?: boolean; onClick: () => void }) {
  return (
    <Tap onClick={onClick} disabled={disabled} className="glass-blue mt-6 flex h-[52px] w-full items-center justify-center rounded-full text-[17px] font-semibold disabled:opacity-40">
      {children}
    </Tap>
  );
}
function CountryPicker({ value, onChange }: { value: CountryCode; onChange: (c: CountryCode) => void }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {COUNTRIES.map((c) => {
        const on = c.code === value;
        return (
          <motion.button key={c.code} whileTap={{ scale: 0.92 }} onClick={() => onChange(c.code)} className="relative flex h-[66px] flex-col items-center justify-center gap-1 rounded-[16px]">
            {on && <motion.span layoutId="cp" transition={spring} className="absolute inset-0 rounded-[16px] bg-[#d6e8ff] ring-2 ring-[#0a7aff]" />}
            {!on && <span className="glass-thin absolute inset-0 rounded-[16px]" />}
            <Flag code={c.code} w={32} className="relative" />
            <span className="relative text-[10.5px] font-medium text-[#33425e]">{c.name}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
function Chips({ items, value, onChange }: { items: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((v) => (
        <Tap key={v} onClick={() => onChange(v)} className={`rounded-full px-3.5 py-2 text-[13.5px] font-semibold ${v === value ? "glass-blue" : "glass-thin text-[#33425e]"}`}>
          {v}
        </Tap>
      ))}
    </div>
  );
}

function NewClient() {
  const { addClient, closeSheet } = useStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState<CountryCode>("au");
  const [visa, setVisa] = useState(countryByCode("au").visas[0]);
  useEffect(() => setVisa(countryByCode(country).visas[0]), [country]);
  return (
    <>
      <Label>Full name</Label>
      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sarah Ahmed" />
      <Label>Phone</Label>
      <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+61 400 000 000" inputMode="tel" />
      <Label>Destination</Label>
      <CountryPicker value={country} onChange={setCountry} />
      <Label>Visa type</Label>
      <Chips items={countryByCode(country).visas} value={visa} onChange={setVisa} />
      <Primary
        disabled={!name.trim()}
        onClick={() => {
          addClient({ name: name.trim(), phone: phone || "—", country, visa });
          closeSheet();
        }}
      >
        Add Client
      </Primary>
    </>
  );
}

function NewApp({ clientId, country: initialCountry }: { clientId?: string; country?: CountryCode }) {
  const { clients, startApplication, closeSheet } = useStore();
  const [cid, setCid] = useState(clientId ?? clients[0].id);
  const cl = clients.find((c) => c.id === cid)!;
  const [country, setCountry] = useState<CountryCode>(initialCountry ?? cl.country);
  const [visa, setVisa] = useState(country === cl.country ? cl.visa : countryByCode(country).visas[0]);
  useEffect(() => {
    const v = countryByCode(country).visas;
    setVisa((cur) => (v.includes(cur) ? cur : v[0]));
  }, [country]);
  return (
    <>
      <Label>Client</Label>
      <div className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
        {clients.map((c) => (
          <Tap
            key={c.id}
            onClick={() => {
              setCid(c.id);
              if (!initialCountry) setCountry(c.country);
            }}
            className="flex w-[62px] shrink-0 flex-col items-center gap-1"
          >
            <span className={`rounded-full p-[2px] ${c.id === cid ? "bg-[#0a7aff]" : "bg-transparent"}`}>
              <Avatar avatar={c.avatar} name={c.name} size={48} />
            </span>
            <span className={`w-full truncate text-center text-[11px] font-medium ${c.id === cid ? "text-[#0a7aff]" : "text-[#33425e]"}`}>{c.name.split(" ")[0]}</span>
          </Tap>
        ))}
      </div>
      <Label>Destination</Label>
      <CountryPicker value={country} onChange={setCountry} />
      <Label>Visa type</Label>
      <Chips items={countryByCode(country).visas} value={visa} onChange={setVisa} />
      <Primary
        onClick={() => {
          startApplication(cid, country, visa);
          closeSheet();
        }}
      >
        Create Application
      </Primary>
    </>
  );
}

function CountryDetail({ code }: { code: CountryCode }) {
  const { clients, openSheet, push, closeSheet } = useStore();
  const c = countryByCode(code);
  const list = clients.filter((x) => x.country === code);
  const has = (k: string) => list.filter((x) => String(x.status || "").toLowerCase().includes(k)).length;
  const approved = has("approved");
  const inProcess = has("in process") + has("in review");
  const pending = has("pending");
  const avg = list.length ? Math.round(list.reduce((a, b) => a + (Number(b.progress) || 0), 0) / list.length) : 0;
  const tone = (st: string) => {
    const t = st.toLowerCase();
    if (t.includes("approved")) return { bg: "rgba(52,199,89,.14)", fg: "#1f9d47" };
    if (t.includes("review")) return { bg: "rgba(94,92,230,.14)", fg: "#4b49c9" };
    if (t.includes("process")) return { bg: "rgba(10,122,255,.13)", fg: "#0a6fdb" };
    return { bg: "rgba(255,159,10,.16)", fg: "#b26a00" };
  };
  return (
    <>
      <div className="relative -mx-1 overflow-hidden rounded-[24px] shadow-[0_18px_40px_-18px_rgba(10,60,140,.45)]">
        <div className="h-[108px] w-full" style={{ background: "linear-gradient(120deg,#0a7aff,#5e5ce6 55%,#bf5af2)" }} />
        <div className="absolute inset-0 flex items-center gap-3 px-4">
          <div className="rounded-[12px] bg-white/85 p-1.5 shadow-sm"><Flag code={code} w={54} /></div>
          <div className="min-w-0 text-white">
            <div className="truncate text-[21px] font-bold tracking-tight">{c.name}</div>
            <div className="text-[12.5px] text-white/85">{list.length} applicant{list.length === 1 ? "" : "s"} · {c.share}% of volume</div>
          </div>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {[["Approved", approved, "#1f9d47"], ["In process", inProcess, "#0a6fdb"], ["Pending", pending, "#b26a00"]].map(([k, v, col], i) => (
          <motion.div key={String(k)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: i * 0.05 }} className="glass-thin rounded-[16px] px-2 py-2.5 text-center">
            <div className="text-[19px] font-bold" style={{ color: String(col) }}>{String(v)}</div>
            <div className="text-[10.5px] font-medium text-[#5b6b86]">{String(k)}</div>
          </motion.div>
        ))}
      </div>
      <div className="glass-thin mt-3 divide-y divide-white/70 rounded-[20px]">
        <div className="flex items-center gap-3 px-4 py-3">
          <Clock size={18} className="text-[#0a7aff]" /> <span className="flex-1 text-[15px]">Processing time</span> <b className="text-[15px] font-semibold">{c.processing}</b>
        </div>
        <div className="flex items-center gap-3 px-4 py-3">
          <span className="w-[18px] text-center font-bold text-[#0a7aff]">$</span> <span className="flex-1 text-[15px]">Visa fees</span> <b className="text-[15px] font-semibold">{c.fee}</b>
        </div>
        <div className="px-4 py-3">
          <div className="flex items-center justify-between text-[13px] text-[#5b6b86]"><span>Document readiness</span><b className="text-[13px] font-semibold text-[#0a7aff]">{avg}%</b></div>
          <div className="mt-2 h-[7px] overflow-hidden rounded-full bg-[#dfe8f6]"><motion.div initial={{ width: 0 }} animate={{ width: avg + "%" }} transition={{ duration: .8, ease: [0.22,1,0.36,1] }} className="h-full rounded-full" style={{ background: "linear-gradient(90deg,#0a7aff,#5e5ce6)" }} /></div>
        </div>
      </div>
      <Label>Visa categories</Label>
      <div className="flex flex-col gap-1.5">
        {c.visas.map((v) => (
          <div key={v} className="glass-thin flex items-center gap-2.5 rounded-[14px] px-4 py-2.5 text-[15px]">
            <Check size={16} className="text-[#34c759]" strokeWidth={3} /> {v}
          </div>
        ))}
      </div>
      <Label>Applicants · {list.length}</Label>
      <div className="flex flex-col gap-1.5">
        {list.length === 0 && <div className="glass-thin rounded-[14px] px-4 py-3 text-[14px] text-[#5b6b86]">No applicants yet for {c.name}.</div>}
        {list.map((x, i) => {
          const t = tone(String(x.status || ""));
          return (
            <motion.button key={x.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: Math.min(i * 0.04, 0.3) }} whileTap={{ scale: 0.98 }} onClick={() => { closeSheet(); setTimeout(() => push({ name: "client", id: x.id }), 120); }} className="glass-thin flex items-center gap-3 rounded-[16px] px-3 py-2.5 text-left">
              <Avatar avatar={x.avatar} name={x.name} size={38} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14.5px] font-semibold">{x.name}</div>
                <div className="truncate text-[11.5px] text-[#5b6b86]">{x.visa} · {Number(x.progress) || 0}% docs</div>
              </div>
              <span className="shrink-0 rounded-full px-2 py-1 text-[10.5px] font-semibold" style={{ background: t.bg, color: t.fg }}>{x.status}</span>
            </motion.button>
          );
        })}
      </div>
      <Primary onClick={() => openSheet({ type: "newApp", country: code })}>Start Application</Primary>
    </>
  );
}

function AllCountries() {
  const { openSheet } = useStore();
  return (
    <div className="flex flex-col gap-2">
      {COUNTRIES.map((c, i) => (
        <motion.button
          key={c.code}
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ ...spring, delay: i * 0.035 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => openSheet({ type: "country", code: c.code })}
          className="glass-thin flex items-center gap-3 rounded-[18px] px-3.5 py-3 text-left"
        >
          <Flag code={c.code} w={40} />
          <div className="flex-1">
            <div className="text-[15.5px] font-semibold">{c.name}</div>
            <div className="mt-1.5 h-[5px] overflow-hidden rounded-full bg-[#d3e3fa]">
              <motion.div className="h-full rounded-full bg-gradient-to-r from-[#0a7aff] to-[#5bb0ff]" initial={{ width: 0 }} animate={{ width: `${c.share * 3}%` }} transition={{ duration: 0.8, delay: 0.1 + i * 0.04 }} />
            </div>
          </div>
          <span className="w-10 text-right text-[14px] font-bold text-[#0a7aff]">{c.share}%</span>
          <ChevronRight size={18} className="text-[#9aa8c0]" />
        </motion.button>
      ))}
    </div>
  );
}

function NewWorkflow() {
  const { addWorkflow, closeSheet } = useStore();
  const [name, setName] = useState("");
  const [trig, setTrig] = useState(TRIGGERS[0].title);
  const [act, setAct] = useState(ACTIONS[0].title);
  return (
    <>
      <Label>Workflow name</Label>
      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Welcome new leads" />
      <Label>When (trigger)</Label>
      <Chips items={TRIGGERS.map((t) => t.title)} value={trig} onChange={setTrig} />
      <Label>Then (action)</Label>
      <Chips items={ACTIONS.map((t) => t.title)} value={act} onChange={setAct} />
      <Primary
        disabled={!name.trim()}
        onClick={() => {
          addWorkflow(name.trim(), `${trig} → ${act}`);
          closeSheet();
        }}
      >
        Create Workflow
      </Primary>
    </>
  );
}

const SETTINGS: Record<string, { title: string; items: { t: string; s: string; on?: boolean }[]; link?: boolean }> = {
  business: { title: "Business Accounts", items: [{ t: "+61 412 555 018", s: "WhatsApp Business · Primary", on: true }, { t: "+381 64 555 0100", s: "WhatsApp Business · Serbia desk", on: true }, { t: "+90 532 555 0100", s: "WhatsApp Business · Turkey desk", on: false }] },
  services: { title: "Countries & Services", items: COUNTRIES.map((c) => ({ t: c.name, s: c.visas.length + " visa categories", on: c.share > 6 })) },
  integrations: { title: "Integrations", items: [{ t: "WhatsApp Business", s: "Connected", on: true }, { t: "Facebook Messenger", s: "Connected", on: true }, { t: "Web Chat Bot", s: "Embedded on firstfly.com", on: true }, { t: "Email (SMTP)", s: "Not connected", on: false }] },
  notifications: { title: "Notifications", items: [{ t: "Push notifications", s: "New messages & leads", on: true }, { t: "Status updates", s: "Application changes", on: true }, { t: "Email digest", s: "Daily summary at 8 AM", on: false }, { t: "Sounds", s: "Play alert sounds", on: true }] },
  security: { title: "Security & Privacy", items: [{ t: "Face ID", s: "Unlock the app with Face ID", on: true }, { t: "Two-factor authentication", s: "Extra sign-in protection", on: true }, { t: "Hide previews", s: "Hide message content in alerts", on: false }, { t: "Auto-lock", s: "After 1 minute", on: true }] },
};

function SettingsDetail({ k }: { k: string }) {
  const { say } = useStore();
  const cfg = SETTINGS[k];
  const [state, setState] = useState(() => cfg?.items.map((i) => !!i.on) ?? []);
  if (k === "help")
    return (
      <div className="flex flex-col gap-2">
        {[
          { I: MessageCircle, t: "Live chat", s: "Typically replies in 2 minutes" },
          { I: Mail, t: "Email support", s: "support@firstfly.com" },
          { I: Phone, t: "Call us", s: "+61 2 5550 0100" },
        ].map(({ I, t, s }) => (
          <Tap key={t} onClick={() => say(`${t} · ${s}`)} className="glass-thin flex items-center gap-3 rounded-[18px] px-4 py-3 text-left">
            <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full bg-[#d9ebff] text-[#0a7aff]">
              <I size={20} />
            </span>
            <div className="flex-1 leading-tight">
              <div className="text-[15.5px] font-semibold">{t}</div>
              <div className="text-[13px] text-[#5b6b86]">{s}</div>
            </div>
            <ChevronRight size={18} className="text-[#9aa8c0]" />
          </Tap>
        ))}
      </div>
    );
  return (
    <div className="glass-thin divide-y divide-white/70 rounded-[22px]">
      {cfg.items.map((it, i) => (
        <div key={it.t} className="flex items-center gap-3 px-4 py-3">
          <div className="flex-1 leading-tight">
            <div className="text-[15.5px] font-semibold">{it.t}</div>
            <div className="mt-0.5 text-[12.5px] text-[#5b6b86]">{it.s}</div>
          </div>
          <Toggle on={state[i]} onChange={(v) => setState((s) => s.map((x, j) => (j === i ? v : x)))} />
        </div>
      ))}
    </div>
  );
}

const NOTIFS = [
  { t: "New lead: Omar Khalid", s: "Umrah Visa · via Messenger", time: "8 min ago", color: "#0a7aff" },
  { t: "Ahmed Rahman approved", s: "Australia · Visitor Visa (600)", time: "32 min ago", color: "#34c759" },
  { t: "Documents missing", s: "David Wilson · Business Visa", time: "1 h ago", color: "#ff9f0a" },
  { t: "Follow-up reminder", s: "Maria Lopez · Serbia", time: "3 h ago", color: "#7a5cff" },
];

export function Sheets() {
  const { sheet, closeSheet } = useStore();
  // keep last content during exit animation
  const [last, setLast] = useState(sheet);
  useEffect(() => {
    if (sheet) setLast(sheet);
  }, [sheet]);
  const s = sheet ?? last;
  let title = "";
  let body: ReactNode = null;
  if (s) {
    switch (s.type) {
      case "newClient":
        title = "New Client";
        body = <NewClient />;
        break;
      case "newApp":
        title = "New Application";
        body = <NewApp key={(s.clientId ?? "") + (s.country ?? "")} clientId={s.clientId} country={s.country} />;
        break;
      case "country":
        title = "";
        body = <CountryDetail code={s.code} />;
        break;
      case "countries":
        title = "Our Countries";
        body = <AllCountries />;
        break;
      case "newWorkflow":
        title = "New Workflow";
        body = <NewWorkflow />;
        break;
      case "settings":
        title = s.key === "help" ? "Help & Support" : SETTINGS[s.key].title;
        body = <SettingsDetail k={s.key} />;
        break;
      case "notifications":
        title = "Notifications";
        body = (
          <div className="flex flex-col gap-2">
            {NOTIFS.map((n, i) => (
              <motion.div key={n.t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: i * 0.05 }} className="glass-thin flex items-center gap-3 rounded-[18px] px-4 py-3">
                <span className="h-[10px] w-[10px] rounded-full" style={{ background: n.color }} />
                <div className="flex-1 leading-tight">
                  <div className="text-[15px] font-semibold">{n.t}</div>
                  <div className="text-[13px] text-[#5b6b86]">{n.s}</div>
                </div>
                <span className="text-[11.5px] text-[#7c8aa3]">{n.time}</span>
              </motion.div>
            ))}
          </div>
        );
        break;
    }
  }
  return (
    <Sheet open={!!sheet} onClose={closeSheet} title={title || undefined}>
      {body}
    </Sheet>
  );
}
