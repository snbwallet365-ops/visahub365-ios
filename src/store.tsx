import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  INITIAL_CHATS,
  INITIAL_CLIENTS,
  INITIAL_WORKFLOWS,
  REPLIES,
  countryByCode,
  type Chat,
  type Client,
  type CountryCode,
  type Workflow,
} from "@/data";

export type Tab = "home" | "chats" | "crm" | "reports" | "profile";
export type Screen = { name: "chat" | "client" | "guide" | "me" | "ai" | "automation" | "agent"; id?: string };
export type SheetState =
  | null
  | { type: "newClient" }
  | { type: "newApp"; clientId?: string; country?: CountryCode }
  | { type: "country"; code: CountryCode }
  | { type: "countries" }
  | { type: "newWorkflow" }
  | { type: "settings"; key: string }
  | { type: "notifications" };

export type Owner = {
  name: string;
  role: string;
  email: string;
  phone: string;
  agency: string;
  timezone: string;
};

const DEFAULT_OWNER: Owner = {
  name: "MD Hasan Raja",
  role: "Managing Director",
  email: "visamotion365@gmail.com",
  phone: "+1 203 993 6052",
  agency: "VisaHUB365 · VisaMOTion",
  timezone: "Asia/Dhaka · UTC+6",
};

interface Store {
  sidebar: boolean;
  setSidebar: (v: boolean) => void;
  owner: Owner;
  updateOwner: (patch: Partial<Owner>) => void;
  crmTab: string;
  setCrmTab: (t: string) => void;
  phase: "splash" | "app";
  tab: Tab;
  stack: Screen[];
  clients: Client[];
  chats: Chat[];
  workflows: Workflow[];
  typing: string | null;
  sheet: SheetState;
  toast: string | null;
  unreadChats: number;
  start(): void;
  signOut(): void;
  setTab(t: Tab): void;
  push(s: Screen): void;
  pop(): void;
  openSheet(s: SheetState): void;
  closeSheet(): void;
  say(msg: string): void;
  addClient(c: { name: string; phone: string; country: CountryCode; visa: string }): void;
  startApplication(clientId: string, country: CountryCode, visa: string): void;
  sendMessage(chatId: string, text: string): void;
  readChat(chatId: string): void;
  openChatForClient(clientId: string): void;
  toggleWorkflow(id: string, v: boolean): void;
  addWorkflow(title: string, sub: string): void;
}

const Ctx = createContext<Store>(null as unknown as Store);
export const useStore = () => useContext(Ctx);

const now = () => {
  const d = new Date();
  return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${d.getHours() >= 12 ? "PM" : "AM"}`;
};
let uid = 100;

const PERSIST = "visahub365.state.v1";
function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${PERSIST}.${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function saveState(key: string, value: unknown) {
  try {
    localStorage.setItem(`${PERSIST}.${key}`, JSON.stringify(value));
  } catch {
    /* storage full or blocked: keep running in memory */
  }
}
export function StoreProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<"splash" | "app">("splash");
  const [tab, setTabState] = useState<Tab>("home");
  const [crmTab, setCrmTab] = useState<string>("Clients");
  const [sidebar, setSidebar] = useState(false);
  const [owner, setOwner] = useState<Owner>(() => {
    const saved = loadState("owner", DEFAULT_OWNER);
    // NAME_FIX: keep the owner's name as MD Hasan Raja even if an earlier build saved "MR ..."
    return saved && /^mr\s+hasan/i.test(saved.name || "") ? { ...saved, name: "MD Hasan Raja" } : saved;
  });
  const [stack, setStack] = useState<Screen[]>([]);
  const [clients, setClients] = useState<Client[]>(() => loadState("clients", INITIAL_CLIENTS));
  const [chats, setChats] = useState<Chat[]>(() => loadState("chats", INITIAL_CHATS));
  const [workflows, setWorkflows] = useState<Workflow[]>(() => loadState("workflows", INITIAL_WORKFLOWS));
  const [typing, setTyping] = useState<string | null>(null);
  const [sheet, setSheet] = useState<SheetState>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const chatsRef = useRef(chats);
  chatsRef.current = chats;

  useEffect(() => saveState("owner", owner), [owner]);
  useEffect(() => saveState("clients", clients), [clients]);
  useEffect(() => saveState("chats", chats), [chats]);
  useEffect(() => saveState("workflows", workflows), [workflows]);

  const say = useCallback((m: string) => {
    setToast(m);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const store = useMemo<Store>(
    () => ({
      phase,
      tab,
      sidebar,
      setSidebar,
      owner,
      updateOwner: (patch) => setOwner((o) => ({ ...o, ...patch })),
      crmTab,
      setCrmTab,
      stack,
      clients,
      chats,
      workflows,
      typing,
      sheet,
      toast,
      unreadChats: chats.filter((c) => c.unread > 0).length,
      start: () => setPhase("app"),
      signOut: () => {
        setStack([]);
        setTabState("home");
        setPhase("splash");
      },
      setTab: (t) => {
        setStack([]);
        setTabState(t);
      },
      push: (s) => setStack((st) => [...st, s]),
      pop: () => setStack((st) => st.slice(0, -1)),
      openSheet: setSheet,
      closeSheet: () => setSheet(null),
      say,
      addClient: ({ name, phone, country, visa }) => {
        const n = clients.length + 1;
        setClients((cs) => [
          {
            id: "c" + ++uid,
            name,
            country,
            status: "Lead",
            visa,
            phone,
            email: name.toLowerCase().replace(/\s+/g, ".") + "@mail.com",
            clientId: "#FF" + (10020 + n + 10),
            source: "Walk-in",
            active: true,
            progress: 5,
          },
          ...cs,
        ]);
        say(`${name} added as a new lead`);
      },
      startApplication: (clientId, country, visa) => {
        setClients((cs) =>
          cs.map((c) => (c.id === clientId ? { ...c, country, visa, status: c.status === "Lead" ? "Pending" : c.status, progress: Math.max(c.progress, 15) } : c))
        );
        say(`Application created · ${countryByCode(country).name}`);
      },
      sendMessage: (chatId, text) => {
        setChats((cs) =>
          cs.map((c) =>
            c.id === chatId
              ? { ...c, preview: text, time: now(), messages: [...c.messages, { id: "m" + ++uid, from: "me", text, time: now() }] }
              : c
          )
        );
        window.setTimeout(() => setTyping(chatId), 500);
        window.setTimeout(() => {
          setTyping(null);
          setChats((cs) =>
            cs.map((c) => {
              if (c.id !== chatId) return c;
              const reply = REPLIES[Math.floor(Math.random() * REPLIES.length)];
              return { ...c, preview: reply, time: now(), messages: [...c.messages, { id: "m" + ++uid, from: "them", text: reply, time: now() }] };
            })
          );
        }, 2000);
      },
      readChat: (id) => setChats((cs) => cs.map((c) => (c.id === id && c.unread ? { ...c, unread: 0 } : c))),
      openChatForClient: (clientId) => {
        const existing = chatsRef.current.find((c) => c.clientId === clientId);
        if (existing) {
          setStack((st) => [...st, { name: "chat", id: existing.id }]);
          return;
        }
        const cl = clients.find((c) => c.id === clientId)!;
        const id = "t" + ++uid;
        setChats((cs) => [
          {
            id,
            name: cl.name,
            channel: cl.source === "Messenger" ? "messenger" : cl.source === "Web Bot" ? "web" : "whatsapp",
            clientId,
            avatar: cl.avatar,
            preview: "New conversation",
            time: now(),
            unread: 0,
            messages: [],
          },
          ...cs,
        ]);
        setStack((st) => [...st, { name: "chat", id }]);
      },
      toggleWorkflow: (id, v) => {
        setWorkflows((ws) => ws.map((w) => (w.id === id ? { ...w, on: v } : w)));
        const w = workflows.find((x) => x.id === id);
        say(`${w?.title} ${v ? "enabled" : "paused"}`);
      },
      addWorkflow: (title, sub) => {
        setWorkflows((ws) => [...ws, { id: "w" + ++uid, title, sub, icon: "ai", on: true }]);
        say("Workflow created");
      },
    }),
    [phase, tab, sidebar, owner, crmTab, stack, clients, chats, workflows, typing, sheet, toast, say]
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}
