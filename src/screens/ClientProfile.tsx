import { useRef, useState } from "react";
import PASSPORTS from "@/passports.json";
import { DOC_KINDS, deleteDoc, fileToDoc, loadDocs, saveDoc, type UploadedDoc } from "@/docstore";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, ArrowRight, Briefcase, FileText as FileIcon, Globe, X, ShieldCheck, ChevronLeft, ChevronRight, Mail, MessageSquare, MoreHorizontal, Pencil, Phone, Plus } from "lucide-react";
import { Flag } from "@/components/Flag";
import { Avatar, StatusBadge, Tap, rise, stagger } from "@/components/ui";
import { AVATARS, countryByCode } from "@/data";
import { useStore } from "@/store";


function purposeOf(visa: string): string {
  const v = visa.toLowerCase();
  if (v.includes("work") || v.includes("aewv") || v.includes("employment")) return "Work";
  if (v.includes("student") || v.includes("study")) return "Study";
  if (v.includes("visitor") || v.includes("visit") || v.includes("tourist")) return "Visit";
  if (v.includes("partner") || v.includes("family") || v.includes("dependent") || v.includes("spouse")) return "Family";
  if (v.includes("business") || v.includes("invest")) return "Business";
  return "Work";
}

function DocThumb({ kind, photo, scan }: { kind: string; photo?: string; scan?: string }) {
  if (kind === "Passport" && scan)
    return <img src={scan} alt="Passport" loading="lazy" className="h-full w-full rounded-[10px] object-cover object-top shadow-inner" />;
  if (kind === "Passport")
    return (
      <div className="relative flex h-full w-full items-center justify-center rounded-[10px] bg-gradient-to-b from-[#1c3f8f] to-[#0f2563] shadow-inner">
        <div className="flex h-[30px] w-[30px] items-center justify-center rounded-full border-2 border-[#f2c75c]">
          <div className="h-[12px] w-[12px] rounded-full bg-[#f2c75c]" />
        </div>
        <span className="absolute bottom-1.5 text-[6px] font-bold tracking-widest text-[#f2c75c]">PASSPORT</span>
      </div>
    );
  if (kind === "Photo")
    return photo ? <img src={photo} alt="" className="h-full w-full rounded-[10px] object-cover" /> : <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-[#cfe0f7] text-[#7d93b5]">👤</div>;
  const blue = kind === "Insurance";
  return (
    <div className={`flex h-full w-full flex-col gap-1.5 rounded-[10px] p-2 ${blue ? "bg-gradient-to-b from-[#e6f1ff] to-[#cfe3ff]" : "bg-gradient-to-b from-[#eef1f5] to-[#dfe4ec]"}`}>
      <div className={`h-[5px] w-2/3 rounded ${blue ? "bg-[#6aa5ee]" : "bg-[#b5bdca]"}`} />
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className={`h-[3px] rounded ${blue ? "bg-[#9cc3f3]" : "bg-[#c8cfda]"}`} style={{ width: `${95 - i * 12}%` }} />
      ))}
      {blue && <div className="mt-auto h-4 w-4 self-end rounded-full bg-[#2f8bff]/60" />}
    </div>
  );
}


function Row({ k, v }: { k: string; v?: string }) {
  if (!v) return null;
  return (
    <div className="flex items-start justify-between gap-3 py-2.5">
      <span className="shrink-0 text-[12.5px] text-[#7c8aa3]">{k}</span>
      <span className="text-right text-[13.5px] font-semibold text-[#16233f]">{v}</span>
    </div>
  );
}

function PassportViewer({ src, name, onClose }: { src: string; name: string; onClose: () => void }) {
  return (
    <motion.div
      className="absolute inset-0 z-[80] flex flex-col bg-black/85 backdrop-blur-xl"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}
      onClick={onClose}
    >
      <div className="flex items-center justify-between px-4 pb-2" style={{ paddingTop: "max(env(safe-area-inset-top), 14px)" }}>
        <div className="min-w-0">
          <div className="truncate text-[15px] font-bold text-white">{name}</div>
          <div className="text-[12px] text-white/60">Passport · tap anywhere to close</div>
        </div>
        <button onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white"><X size={20} /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto px-2 pb-6" onClick={(e) => e.stopPropagation()}>
        <motion.img
          src={src} alt={`${name} passport`}
          className="mx-auto w-full max-w-[520px] rounded-[14px] shadow-2xl"
          initial={{ scale: 0.94, y: 18, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
        />
      </div>
    </motion.div>
  );
}

export function ClientProfile({ id }: { id: string }) {
  const { clients, pop, say, openSheet, openChatForClient } = useStore();
  const c = clients.find((x) => x.id === id);
  const fileRef = useRef<HTMLInputElement>(null);
  const [viewer, setViewer] = useState(false);
  const [docs, setDocs] = useState<UploadedDoc[]>(() => loadDocs(id));
  const [openDoc, setOpenDoc] = useState<UploadedDoc | null>(null);
  const pendingKind = useRef<string>("Other");
  async function onPick(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    let saved = 0;
    for (const file of files) {
      try {
        const doc = await fileToDoc(file, pendingKind.current);
        const result = saveDoc(id, doc);
        if (!result.ok) { say(result.reason ?? "Could not save the file"); break; }
        saved += 1;
      } catch (error) {
        say((error as Error).message);
      }
    }
    event.target.value = "";
    setDocs(loadDocs(id));
    if (saved) say(saved === 1 ? "Document uploaded" : `${saved} documents uploaded`);
  }
  function pickFor(kind: string) {
    pendingKind.current = kind;
    fileRef.current?.click();
  }
  if (!c) return null;
  const pp = (PASSPORTS as Record<string, Record<string, string>>)[c.id];
  const scan = pp ? `/passports/${c.id}.jpg` : undefined;
  const purpose = purposeOf(c.visa);
  const country = countryByCode(c.country);
  const photo = c.avatar ? AVATARS[c.avatar] : undefined;

  return (
    <div className="flex h-full flex-col">
      <div className="relative flex shrink-0 items-center justify-between px-3 pb-2 pt-1">
        <Tap onClick={pop} className="flex h-10 w-10 items-center justify-center" aria-label="Back">
          <ChevronLeft size={28} strokeWidth={2.2} />
        </Tap>
        <h1 className="text-[18px] font-bold">Client Profile</h1>
        <Tap onClick={() => openSheet({ type: "newApp", clientId: c.id })} className="flex h-10 w-10 items-center justify-center" aria-label="Edit">
          <Pencil size={20} strokeWidth={2} />
        </Tap>
      </div>
      <motion.div variants={stagger} initial="hidden" animate="show" className="no-scrollbar flex-1 overflow-y-auto px-5 pb-10">
        <motion.div variants={rise} className="flex flex-col items-center pt-1">
          <Avatar avatar={c.avatar} name={c.name} size={96} />
          <div className="mt-2.5 text-[23px] font-bold tracking-tight">{c.name}</div>
          <div className="flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1fa24a]">
            <span className={`h-[7px] w-[7px] rounded-full ${c.active ? "bg-[#34c759]" : "bg-[#ff9f0a]"}`} />
            <span style={{ color: c.active ? "#1fa24a" : "#e8820c" }}>{c.active ? "Active" : "Away"}</span>
          </div>
        </motion.div>

        <motion.div variants={rise} className="mt-4 grid grid-cols-4 gap-2.5">
          {[
            { l: "Call", I: Phone, run: () => (window.location.href = `tel:${c.phone.replace(/\s/g, "")}`) },
            { l: "Message", I: MessageSquare, run: () => openChatForClient(c.id) },
            { l: "Email", I: Mail, run: () => (window.location.href = `mailto:${c.email}`) },
            { l: "More", I: MoreHorizontal, run: () => say(`${c.phone} · ${c.email}`) },
          ].map(({ l, I, run }) => (
            <Tap key={l} onClick={run} className="glass flex h-[66px] flex-col items-center justify-center gap-1 rounded-[20px] text-[#0a7aff]">
              <I size={22} strokeWidth={1.9} />
              <span className="text-[12px] font-medium text-[#33425e]">{l}</span>
            </Tap>
          ))}
        </motion.div>

        <motion.div variants={rise} className="glass mt-4 rounded-[22px] p-4">
          <div className="text-[15px] font-bold">Country &amp; Visa Type</div>
          <Tap onClick={() => openSheet({ type: "newApp", clientId: c.id })} className="mt-2.5 flex w-full items-center gap-3 text-left">
            <Flag code={c.country} w={38} />
            <div className="flex-1 leading-tight">
              <div className="text-[15px] font-semibold">{country.name}</div>
              <div className="text-[13px] text-[#5b6b86]">{c.visa}</div>
            </div>
            <ChevronRight size={20} className="text-[#7c8aa3]" />
          </Tap>
        </motion.div>

        <motion.div variants={rise} className="glass mt-3 rounded-[22px] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[15px] font-bold">Application Status</span>
            <StatusBadge status={c.status} size="md" />
          </div>
          <div className="mt-3 h-[7px] overflow-hidden rounded-full bg-[#d3e3fa]">
            <motion.div
              className="h-full rounded-full"
              style={{ background: c.status === "Approved" ? "linear-gradient(90deg,#34c759,#6be28a)" : "linear-gradient(90deg,#0a7aff,#5bb0ff)" }}
              initial={{ width: 0 }}
              animate={{ width: `${c.progress}%` }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[11.5px] text-[#7c8aa3]">
            <span>Lead</span>
            <span>Documents</span>
            <span>Review</span>
            <span>Approved</span>
          </div>
        </motion.div>

        <motion.div variants={rise} className="glass mt-3 rounded-[22px] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[15px] font-bold">Application purpose</span>
            <span className="rounded-full bg-[#0a7aff]/12 px-2.5 py-1 text-[11.5px] font-semibold text-[#0a62e8]">{purpose}</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {[
              { k: "Purpose", v: purpose, Icon: Briefcase, tint: "#eaf1ff", ink: "#0a62e8" },
              { k: "Visa type", v: c.visa, Icon: FileIcon, tint: "#efeaff", ink: "#6b4dfb" },
              { k: "Country", v: country.name, Icon: Globe, tint: "#e4f7ea", ink: "#1e9d44" },
              { k: "Stage", v: c.status, Icon: Activity, tint: "#fff2e0", ink: "#c47d10" },
            ].map(({ k, v, Icon, tint, ink }) => (
              <div key={k} className="rounded-[16px] bg-white/60 p-3 shadow-[inset_0_1px_0_#fff]">
                <span className="grid h-[30px] w-[30px] place-items-center rounded-[10px]" style={{ background: tint, color: ink }}>
                  <Icon size={17} strokeWidth={2.1} />
                </span>
                <div className="mt-2 text-[11.5px] font-medium text-[#7c8aa3]">{k}</div>
                <div className="mt-0.5 line-clamp-2 text-[13.5px] font-semibold leading-snug text-[#16233f]">{v}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={rise} className="glass mt-3 rounded-[22px] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[15px] font-bold">Documents</span>
            <Tap onClick={() => (scan ? setViewer(true) : say("No documents on file yet"))} className="flex items-center gap-1 text-[13px] font-semibold text-[#0a7aff]">
              View All <ArrowRight size={13} strokeWidth={2.6} />
            </Tap>
          </div>
          <input ref={fileRef} type="file" multiple accept="image/*,application/pdf" className="hidden" onChange={onPick} />
          <div className="mt-3 grid grid-cols-4 gap-2.5">
            {DOC_KINDS.map((d) => {
              const list = docs.filter((x) => x.kind === d);
              const first = list[0];
              return (
                <Tap key={d} onClick={() => (first ? setOpenDoc(first) : pickFor(d))} className="flex flex-col items-center gap-1.5">
                  <div className="relative aspect-[3/4] w-full">
                    {first ? (
                      first.mime.startsWith("image/") ? (
                        <img src={first.dataUrl} alt={first.name} className="h-full w-full rounded-[10px] object-cover object-top shadow-inner" />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center rounded-[10px] bg-[#eef4ff] text-[#0a7aff]"><FileText size={20} /><span className="mt-1 text-[8px] font-bold">PDF</span></div>
                      )
                    ) : (
                      <DocThumb kind={d} photo={photo} scan={d === "Passport" ? scan : undefined} />
                    )}
                    {!first && d !== "Passport" && (
                      <span className="absolute inset-0 flex items-center justify-center rounded-[10px] bg-white/45 text-[#0a7aff]"><Plus size={22} /></span>
                    )}
                    {list.length > 1 && (
                      <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#0a7aff] px-1 text-[9px] font-bold text-white">{list.length}</span>
                    )}
                  </div>
                  <span className="text-[11.5px] font-medium text-[#33425e]">{d}</span>
                </Tap>
              );
            })}
          </div>
          <Tap onClick={() => pickFor("Other")} className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-[14px] bg-[#0a7aff]/10 py-2.5 text-[13px] font-semibold text-[#0a7aff]">
            <Plus size={15} /> Upload document
          </Tap>
        </motion.div>

        {pp && (
          <motion.div variants={rise} className="glass mt-3 rounded-[22px] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-bold">Passport details</span>
              <span className="flex items-center gap-1 rounded-full bg-[#34c759]/15 px-2.5 py-1 text-[11.5px] font-semibold text-[#1e9d44]"><ShieldCheck size={13} /> Read from scan</span>
            </div>
            <div className="mt-1 divide-y divide-white/70">
              <Row k="Passport no." v={pp.passport} />
              <Row k="Date of birth" v={pp.dob} />
              <Row k="Place of birth" v={pp.pob} />
              <Row k="Date of issue" v={pp.issue} />
              <Row k="Date of expiry" v={pp.expiry} />
              <Row k="Personal no." v={pp.personal} />
              <Row k="Previous passport" v={pp.prev} />
              <Row k="Father" v={pp.father} />
              <Row k="Mother" v={pp.mother} />
              <Row k="Spouse" v={pp.spouse} />
              <Row k="Address" v={pp.address} />
              <Row k="Emergency contact" v={pp.em} />
              <Row k="Phone" v={pp.phone} />
            </div>
          </motion.div>
        )}
      </motion.div>
      <AnimatePresence>{viewer && scan && <PassportViewer src={scan} name={c.name} onClose={() => setViewer(false)} />}</AnimatePresence>
      <AnimatePresence>
        {openDoc && (
          <motion.div className="fixed inset-0 z-[95] flex flex-col bg-[#0b0f14]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpenDoc(null)}>
            <div className="flex items-center gap-2 px-4 pb-2 pt-3 text-white" style={{ paddingTop: "max(env(safe-area-inset-top), 14px)" }}>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[15px] font-bold">{openDoc.name}</div>
                <div className="text-[11.5px] text-white/60">{openDoc.kind} · {(openDoc.size / 1024).toFixed(0)} KB</div>
              </div>
              <Tap onClick={(e) => { e.stopPropagation(); setDocs(deleteDoc(id, openDoc.id)); setOpenDoc(null); say("Document removed"); }} className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-[#ff453a]">
                <Trash2 size={17} />
              </Tap>
              <Tap onClick={() => setOpenDoc(null)} className="grid h-9 w-9 place-items-center rounded-full bg-white/10">
                <X size={18} />
              </Tap>
            </div>
            <div className="min-h-0 flex-1 overflow-auto px-3 pb-6">
              {openDoc.mime.startsWith("image/") ? (
                <img src={openDoc.dataUrl} alt={openDoc.name} className="mx-auto w-full rounded-[16px]" />
              ) : (
                <iframe src={openDoc.dataUrl} title={openDoc.name} className="h-full w-full rounded-[16px] bg-white" />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
