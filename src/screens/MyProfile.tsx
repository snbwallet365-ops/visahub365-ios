import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  BookOpen,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  Mail,
  MessageCircle,
  Pencil,
  Phone,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { Avatar, Tap, rise, stagger } from "@/components/ui";
import { useStore } from "@/store";

export function MyProfile() {
  const { pop, clients, setTab, push, say, owner, updateOwner } = useStore();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(owner);

  const approved = clients.filter((c) => c.status === "Approved").length;
  const countries = new Set(clients.map((c) => c.country)).size;
  const waNumber = owner.phone.replace(/[^\d]/g, "");

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(owner.email);
      say("Email copied");
    } catch {
      say(owner.email);
    }
  }

  function startEdit() {
    setDraft(owner);
    setEditing(true);
  }

  function save() {
    const clean = {
      ...draft,
      name: draft.name.trim() || owner.name,
      role: draft.role.trim() || owner.role,
      email: draft.email.trim() || owner.email,
      phone: draft.phone.trim() || owner.phone,
      agency: draft.agency.trim() || owner.agency,
    };
    updateOwner(clean);
    setEditing(false);
    say("Profile updated");
  }

  const rows = [
    { Icon: Mail, k: "Email", v: owner.email, run: () => (window.location.href = `mailto:${owner.email}`) },
    { Icon: Phone, k: "WhatsApp", v: owner.phone, run: () => window.open(`https://wa.me/${waNumber}`, "_blank") },
    { Icon: Clock3, k: "Timezone", v: owner.timezone },
    { Icon: Building2, k: "Agency", v: owner.agency },
  ];

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-2 px-3 pb-1 pt-1">
        <Tap onClick={pop} className="flex h-10 w-10 items-center justify-center" aria-label="Back">
          <ChevronLeft size={28} strokeWidth={2.2} />
        </Tap>
        <div className="flex-1 text-[17px] font-bold tracking-tight">My profile</div>
        <Tap
          onClick={() => (editing ? setEditing(false) : startEdit())}
          className="flex items-center gap-1.5 rounded-full bg-[#0a7aff]/12 px-3 py-1.5 text-[12.5px] font-semibold text-[#0a62e8]"
        >
          {editing ? <X size={14} /> : <Pencil size={13} />} {editing ? "Cancel" : "Edit"}
        </Tap>
      </div>

      <motion.div variants={stagger} initial="hidden" animate="show" className="no-scrollbar flex-1 overflow-y-auto px-4 pb-[120px]">
        <motion.div variants={rise} className="glass relative overflow-hidden rounded-[26px] pb-4">
          <div className="relative h-[92px] overflow-hidden rounded-t-[26px]">
            <motion.div
              className="absolute inset-0"
              style={{ background: "linear-gradient(120deg,#1f7bff,#5bb0ff 45%,#7a5cff)" }}
              animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
              transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/25 blur-2xl"
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.9, 0.5] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>

          <div className="-mt-9 flex flex-col items-center px-4">
            <div className="rounded-full bg-white/70 p-1 shadow-[0_10px_24px_-12px_rgba(10,60,160,.7)]">
              <Avatar avatar="nasim" name={owner.name} size={72} />
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <span className="text-[19px] font-bold tracking-tight">{owner.name}</span>
              <BadgeCheck size={18} fill="#0a7aff" color="#fff" />
            </div>
            <div className="mt-0.5 text-[13px] text-[#5b6b86]">
              {owner.role} · VisaHUB365
            </div>
            <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#34c759]/15 px-2.5 py-1 text-[11px] font-semibold text-[#1e9d44]">
              <ShieldCheck size={12} /> Super Admin
            </div>
          </div>

          <div className="mt-3.5 grid grid-cols-3 gap-2 px-4">
            {[
              { k: "Clients", v: clients.length },
              { k: "Approved", v: approved },
              { k: "Countries", v: countries },
            ].map(({ k, v }) => (
              <div key={k} className="rounded-[14px] bg-white/60 py-2 text-center shadow-[inset_0_1px_0_#fff]">
                <div className="text-[17px] font-bold tracking-tight text-[#0a62e8]">{v}</div>
                <div className="text-[11px] text-[#7c8aa3]">{k}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <AnimatePresence initial={false}>
          {editing && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="glass mt-3 rounded-[22px] p-3.5">
                <div className="text-[14px] font-bold">Edit profile</div>
                <div className="mt-2 space-y-2">
                  {([
                    ["name", "Full name", "text"],
                    ["role", "Role", "text"],
                    ["email", "Email", "email"],
                    ["phone", "WhatsApp", "tel"],
                    ["agency", "Agency", "text"],
                  ] as const).map(([key, label, type]) => (
                    <label key={key} className="block">
                      <span className="mb-1 block px-1 text-[11.5px] font-medium text-[#6a7b97]">{label}</span>
                      <input
                        type={type}
                        value={draft[key]}
                        onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
                        className="h-[42px] w-full rounded-[13px] bg-white/70 px-3 text-[14.5px] outline-none ring-1 ring-transparent focus:ring-2 focus:ring-[#0a7aff]/40"
                      />
                    </label>
                  ))}
                </div>
                <Tap
                  onClick={save}
                  className="mt-3 flex h-[44px] w-full items-center justify-center gap-1.5 rounded-[15px] text-[15px] font-semibold text-white"
                  style={{ background: "linear-gradient(135deg,#1f7bff,#0a55ea)", boxShadow: "0 12px 26px -14px rgba(10,85,234,.9)" }}
                >
                  <Check size={17} strokeWidth={2.6} /> Save changes
                </Tap>
                <div className="mt-1.5 text-center text-[11px] text-[#8b99b0]">Saved on this device and shown across the app instantly.</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div variants={rise} className="glass mt-3 overflow-hidden rounded-[22px]">
          {rows.map(({ Icon, k, v, run }) => (
            <Tap key={k} onClick={run} className="flex w-full items-center gap-3 border-b border-white/60 px-4 py-[11px] text-left last:border-0">
              <span className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-b from-[#e3efff] to-[#cfe3ff] text-[#0a62e8] shadow-[inset_0_1px_0_#fff]">
                <Icon size={19} strokeWidth={1.9} />
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <div className="text-[12px] text-[#7c8aa3]">{k}</div>
                <div className="truncate text-[14.5px] font-semibold">{v}</div>
              </div>
              {run && <ChevronRight size={17} className="shrink-0 text-[#9aa8c0]" />}
            </Tap>
          ))}
        </motion.div>

        <motion.div variants={rise} className="mt-3 grid grid-cols-3 gap-2">
          {[
            { l: "Call", Icon: Phone, run: () => (window.location.href = `tel:+${waNumber}`) },
            { l: "WhatsApp", Icon: MessageCircle, run: () => window.open(`https://wa.me/${waNumber}`, "_blank") },
            { l: "Copy email", Icon: Copy, run: copyEmail },
          ].map(({ l, Icon, run }) => (
            <Tap key={l} onClick={run} className="glass flex flex-col items-center gap-1.5 rounded-[18px] py-3">
              <Icon size={19} className="text-[#0a62e8]" strokeWidth={2} />
              <span className="text-[12px] font-semibold text-[#33425e]">{l}</span>
            </Tap>
          ))}
        </motion.div>

        <motion.div variants={rise} className="mt-3 overflow-hidden rounded-[22px]">
          <Tap onClick={() => push({ name: "guide" })} className="glass flex w-full items-center gap-3 px-4 py-3 text-left">
            <BookOpen size={18} className="text-[#0a62e8]" />
            <span className="flex-1 text-[14.5px] font-semibold">Guideline</span>
            <ChevronRight size={17} className="text-[#9aa8c0]" />
          </Tap>
          <Tap
            onClick={() => {
              pop();
              setTab("crm");
            }}
            className="glass mt-2 flex w-full items-center gap-3 px-4 py-3 text-left"
          >
            <Users size={18} className="text-[#0a62e8]" />
            <span className="flex-1 text-[14.5px] font-semibold">Open Visa CRM</span>
            <ChevronRight size={17} className="text-[#9aa8c0]" />
          </Tap>
        </motion.div>

        <div className="mt-4 text-center text-[11.5px] text-[#8b99b0]">VisaHUB365 · Super Admin profile</div>
      </motion.div>
    </div>
  );
}
