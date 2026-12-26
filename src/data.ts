import nasim from "@/assets/nasim.jpg";
import ahmed from "@/assets/ahmed.jpg";
import david from "@/assets/david.jpg";
import leemin from "@/assets/leemin.jpg";
import sarah from "@/assets/sarah.jpg";
import maria from "@/assets/maria.jpg";
import fatima from "@/assets/fatima.jpg";

export const AVATARS: Record<string, string> = { nasim, ahmed, david, leemin, sarah, maria, fatima };

export type CountryCode = "nz" | "au" | "rs" | "ru" | "tr" | "sg" | "my" | "sa" | "bh";

export interface Country {
  code: CountryCode;
  name: string;
  visas: string[];
  processing: string;
  fee: string;
  share: number;
}

export const COUNTRIES: Country[] = [
  { code: "nz", name: "New Zealand", visas: ["Accredited Employer Work Visa (AEWV)", "Visitor Visa", "Student Visa"], processing: "25-60 days", fee: "NZD 341 - 750", share: 34 },
  { code: "au", name: "Australia", visas: ["Visitor Visa (600)", "Student Visa (500)", "Work Visa (482)"], processing: "15–25 days", fee: "$190 – $710", share: 32 },
  { code: "rs", name: "Serbia", visas: ["Tourist Visa", "Work Permit", "Business Visa"], processing: "10–15 days", fee: "$60 – $120", share: 28 },
  { code: "ru", name: "Russia", visas: ["Business Visa", "e-Visa", "Student Visa"], processing: "10–20 days", fee: "$50 – $160", share: 22 },
  { code: "tr", name: "Turkey", visas: ["e-Visa Tourist", "Work Visa", "Student Residence"], processing: "3–7 days", fee: "$50 – $180", share: 18 },
  { code: "sg", name: "Singapore", visas: ["Short Visit Pass", "Employment Pass", "Student Pass"], processing: "5–10 days", fee: "$30 – $105", share: 12 },
  { code: "my", name: "Malaysia", visas: ["eVisa", "Employment Pass", "MM2H"], processing: "5–12 days", fee: "$20 – $90", share: 9 },
  { code: "sa", name: "Saudi Arabia", visas: ["Tourist eVisa", "Umrah Visa", "Work Visa"], processing: "3–10 days", fee: "$80 – $140", share: 7 },
  { code: "bh", name: "Bahrain", visas: ["eVisa", "Business Visa", "Residence Permit"], processing: "3–5 days", fee: "$30 – $80", share: 5 },
];

export const countryByCode = (c: CountryCode) => COUNTRIES.find((x) => x.code === c)!;

export type Status = "Approved" | "In Process" | "Pending" | "In Review" | "Lead";

export interface Client {
  id: string;
  name: string;
  avatar?: string;
  country: CountryCode;
  status: Status;
  visa: string;
  phone: string;
  email: string;
  clientId: string;
  source: "WhatsApp" | "Messenger" | "Web Bot" | "Walk-in";
  active: boolean;
  progress: number;
}

export const INITIAL_CLIENTS: Client[] = [
  { id: "nz1", name: "MD ABU SAEID", country: "nz", status: "Approved", visa: "Accredited Employer Work Visa (AEWV)", phone: "+880170001000", email: "nz1@visahub365.com", clientId: "#FF20001", source: "Referral", active: true, progress: 100 },
  { id: "nz2", name: "MD SAMIUL ISLAM", country: "nz", status: "In Process", visa: "Accredited Employer Work Visa (AEWV)", phone: "+880170001001", email: "nz2@visahub365.com", clientId: "#FF20002", source: "Referral", active: false, progress: 72 },
  { id: "nz3", name: "ABDULLAH AL ZOBAYER", country: "nz", status: "In Process", visa: "Accredited Employer Work Visa (AEWV)", phone: "+880170001002", email: "nz3@visahub365.com", clientId: "#FF20003", source: "Referral", active: true, progress: 64 },
  { id: "nz4", name: "MD IBRAHIM", country: "nz", status: "Pending", visa: "Accredited Employer Work Visa (AEWV)", phone: "+880170001003", email: "nz4@visahub365.com", clientId: "#FF20004", source: "Referral", active: false, progress: 30 },
  { id: "nz5", name: "MD NAYIM", country: "nz", status: "In Review", visa: "Accredited Employer Work Visa (AEWV)", phone: "+880170001004", email: "nz5@visahub365.com", clientId: "#FF20005", source: "Referral", active: true, progress: 85 },
  { id: "nz6", name: "SOHEL MIA", country: "nz", status: "In Process", visa: "Accredited Employer Work Visa (AEWV)", phone: "+880170001005", email: "nz6@visahub365.com", clientId: "#FF20006", source: "Referral", active: false, progress: 58 },
  { id: "nz7", name: "MD. MAINUL ISLAM", country: "nz", status: "Pending", visa: "Accredited Employer Work Visa (AEWV)", phone: "+880170001006", email: "nz7@visahub365.com", clientId: "#FF20007", source: "Referral", active: true, progress: 22 },
  { id: "nz8", name: "SIKDER MD AMINUL ISLAM", country: "nz", status: "Approved", visa: "Accredited Employer Work Visa (AEWV)", phone: "+880170001007", email: "nz8@visahub365.com", clientId: "#FF20008", source: "Referral", active: false, progress: 100 },
  { id: "nz9", name: "SAIFUL HAQUE", country: "nz", status: "In Process", visa: "Accredited Employer Work Visa (AEWV)", phone: "+880170001008", email: "nz9@visahub365.com", clientId: "#FF20009", source: "Referral", active: true, progress: 66 },
  { id: "nz10", name: "MD TITU SHEIKH", country: "nz", status: "Pending", visa: "Accredited Employer Work Visa (AEWV)", phone: "+880170001009", email: "nz10@visahub365.com", clientId: "#FF20010", source: "Referral", active: false, progress: 35 },
  { id: "nz11", name: "MD NAHID HASAN", country: "nz", status: "In Review", visa: "Accredited Employer Work Visa (AEWV)", phone: "+880170001010", email: "nz11@visahub365.com", clientId: "#FF20011", source: "Referral", active: true, progress: 80 },
  { id: "nz12", name: "MD SHOURAV SARKER", country: "nz", status: "In Process", visa: "Accredited Employer Work Visa (AEWV)", phone: "+880170001011", email: "nz12@visahub365.com", clientId: "#FF20012", source: "Referral", active: false, progress: 49 },
  { id: "nz13", name: "MD JAKIR HOSSAIN MOLLA", country: "nz", status: "Pending", visa: "Accredited Employer Work Visa (AEWV)", phone: "+880170001012", email: "nz13@visahub365.com", clientId: "#FF20013", source: "Referral", active: true, progress: 18 },
  { id: "nz14", name: "MD EMDADUL ISLAM", country: "nz", status: "Approved", visa: "Accredited Employer Work Visa (AEWV)", phone: "+880170001013", email: "nz14@visahub365.com", clientId: "#FF20014", source: "Referral", active: false, progress: 100 },
  { id: "nz15", name: "MD MUNSUR SIKDER SAJIB", country: "nz", status: "In Process", visa: "Accredited Employer Work Visa (AEWV)", phone: "+880170001014", email: "nz15@visahub365.com", clientId: "#FF20015", source: "Referral", active: true, progress: 61 },
  { id: "c1", name: "Ahmed Rahman", avatar: "ahmed", country: "au", status: "Approved", visa: "Visitor Visa (600)", phone: "+61 412 555 018", email: "ahmed.rahman@mail.com", clientId: "#FF10021", source: "WhatsApp", active: true, progress: 100 },
  { id: "c2", name: "Maria Lopez", avatar: "maria", country: "rs", status: "In Process", visa: "Tourist Visa", phone: "+381 64 555 0192", email: "maria.lopez@mail.com", clientId: "#FF10022", source: "Messenger", active: true, progress: 62 },
  { id: "c3", name: "David Wilson", avatar: "david", country: "ru", status: "Pending", visa: "Business Visa", phone: "+7 912 555 0144", email: "david.wilson@mail.com", clientId: "#FF10023", source: "Web Bot", active: false, progress: 28 },
  { id: "c4", name: "Fatima Khan", avatar: "fatima", country: "tr", status: "Approved", visa: "e-Visa Tourist", phone: "+90 532 555 0127", email: "fatima.khan@mail.com", clientId: "#FF10025", source: "WhatsApp", active: true, progress: 100 },
  { id: "c5", name: "Lee Min Ho", avatar: "leemin", country: "sg", status: "In Review", visa: "Short Visit Pass", phone: "+65 8123 5550", email: "lee.minho@mail.com", clientId: "#FF10026", source: "Walk-in", active: false, progress: 80 },
  { id: "c6", name: "Sarah Ahmed", avatar: "sarah", country: "au", status: "Lead", visa: "Visitor Visa (600)", phone: "+61 431 555 077", email: "sarah.ahmed@mail.com", clientId: "#FF10024", source: "WhatsApp", active: true, progress: 8 },
  { id: "c7", name: "Omar Khalid", country: "sa", status: "Lead", visa: "Umrah Visa", phone: "+966 50 555 0133", email: "omar.khalid@mail.com", clientId: "#FF10027", source: "Messenger", active: false, progress: 5 },
  { id: "c8", name: "Aisha Rahim", country: "my", status: "In Process", visa: "eVisa", phone: "+60 12 555 0188", email: "aisha.rahim@mail.com", clientId: "#FF10028", source: "Web Bot", active: true, progress: 55 },
  { id: "c9", name: "Hassan Ali", country: "bh", status: "Pending", visa: "Business Visa", phone: "+973 3555 0101", email: "hassan.ali@mail.com", clientId: "#FF10029", source: "Walk-in", active: false, progress: 22 },
];

export type Channel = "whatsapp" | "messenger" | "web" | "group" | "partner";

export interface Msg {
  id: string;
  from: "me" | "them";
  text: string;
  time: string;
}

export interface Chat {
  id: string;
  name: string;
  channel: Channel;
  avatar?: string;
  clientId?: string;
  preview: string;
  time: string;
  unread: number;
  online?: boolean;
  messages: Msg[];
}

export const INITIAL_CHATS: Chat[] = [
  {
    id: "t1", name: "Sarah Ahmed", channel: "whatsapp", clientId: "c6", preview: "Hello, I need visa guidance...", time: "9:42 AM", unread: 2,
    messages: [
      { id: "m1", from: "them", text: "Hi First Fly team 👋", time: "9:40 AM" },
      { id: "m2", from: "them", text: "Hello, I need visa guidance for Australia.", time: "9:42 AM" },
    ],
  },
  {
    id: "t2", name: "Facebook Visitor", channel: "messenger", preview: "Thank you for your support", time: "9:38 AM", unread: 1,
    messages: [
      { id: "m1", from: "them", text: "How long does a Turkey e-Visa take?", time: "9:35 AM" },
      { id: "m2", from: "me", text: "Usually 3–7 working days. We handle everything for you.", time: "9:36 AM" },
      { id: "m3", from: "them", text: "Thank you for your support", time: "9:38 AM" },
    ],
  },
  {
    id: "t3", name: "Web Bot", channel: "web", online: true, preview: "Here is your application status", time: "9:32 AM", unread: 0,
    messages: [
      { id: "m1", from: "them", text: "Here is your application status: Your file #FF10022 is currently In Process.", time: "9:32 AM" },
    ],
  },
  {
    id: "t4", name: "Ahmed Rahman", channel: "whatsapp", clientId: "c1", avatar: "ahmed", online: true, preview: "Can you check my file?", time: "9:20 AM", unread: 0,
    messages: [
      { id: "m1", from: "me", text: "Congratulations Ahmed! Your Australia visa has been approved 🎉", time: "9:10 AM" },
      { id: "m2", from: "them", text: "Can you check my file?", time: "9:20 AM" },
    ],
  },
  {
    id: "t5", name: "Maria Lopez", channel: "messenger", clientId: "c2", avatar: "maria", online: true, preview: "Thanks for your help!", time: "8:50 AM", unread: 0,
    messages: [
      { id: "m1", from: "me", text: "We received your documents for Serbia.", time: "8:46 AM" },
      { id: "m2", from: "them", text: "Thanks for your help!", time: "8:50 AM" },
    ],
  },
  {
    id: "t6", name: "Group: Australia Visa", channel: "group", preview: "+2 new messages", time: "8:30 AM", unread: 4,
    messages: [
      { id: "m1", from: "them", text: "Team, new Subclass 600 checklist is out.", time: "8:24 AM" },
      { id: "m2", from: "them", text: "Please review before submitting today's files.", time: "8:30 AM" },
    ],
  },
  {
    id: "t7", name: "Travel Partner", channel: "partner", preview: "New lead received", time: "8:12 AM", unread: 0,
    messages: [{ id: "m1", from: "them", text: "New lead received: Omar Khalid – Umrah Visa.", time: "8:12 AM" }],
  },
];

export interface Workflow {
  id: string;
  title: string;
  sub: string;
  icon: "reply" | "status" | "clock" | "doc" | "bell" | "ai";
  on: boolean;
}

export const INITIAL_WORKFLOWS: Workflow[] = [
  { id: "w1", title: "Auto Reply (WhatsApp)", sub: "Send welcome message", icon: "reply", on: true },
  { id: "w2", title: "Visa Status Update", sub: "Notify client automatically", icon: "status", on: true },
  { id: "w3", title: "Follow Up Reminder", sub: "Follow up in 3 days", icon: "clock", on: false },
  { id: "w4", title: "Document Checker", sub: "Check missing docs", icon: "doc", on: true },
];

export const TRIGGERS = [
  { id: "tr1", title: "New lead received", sub: "WhatsApp, Messenger or Web Bot" },
  { id: "tr2", title: "Status changed", sub: "Application moves to a new stage" },
  { id: "tr3", title: "Document uploaded", sub: "Client uploads a new file" },
  { id: "tr4", title: "No reply for 24h", sub: "Client inactive after last message" },
  { id: "tr5", title: "Appointment booked", sub: "Embassy or office appointment" },
];

export const ACTIONS = [
  { id: "ac1", title: "Send WhatsApp message", sub: "Template or custom text" },
  { id: "ac2", title: "Assign to agent", sub: "Round-robin or specific agent" },
  { id: "ac3", title: "Update status", sub: "Move application to a stage" },
  { id: "ac4", title: "Create task", sub: "Add a to-do for your team" },
  { id: "ac5", title: "Send email", sub: "Confirmation, invoice or checklist" },
];

export type Range = "7D" | "30D" | "3M" | "1Y";

export const REPORTS: Record<
  Range,
  { points: number[]; growth: number; clients: number; apps: number; approved: number; dc: number; da: number; dp: number; labels: string[] }
> = {
  "7D": { points: [38, 55, 34, 48, 62, 44, 58], growth: 24, clients: 248, apps: 312, approved: 210, dc: 24, da: 18, dp: 20, labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
  "30D": { points: [30, 42, 40, 58, 52, 70, 66], growth: 31, clients: 1042, apps: 1280, approved: 864, dc: 31, da: 22, dp: 26, labels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7"] },
  "3M": { points: [24, 36, 48, 44, 62, 74, 80], growth: 42, clients: 3120, apps: 3790, approved: 2480, dc: 42, da: 35, dp: 38, labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"] },
  "1Y": { points: [20, 28, 40, 38, 56, 70, 88], growth: 67, clients: 12480, apps: 14960, approved: 9840, dc: 67, da: 54, dp: 61, labels: ["Q1", "Q2", "Q3", "Q4", "Q1", "Q2", "Q3"] },
};

export const REPLIES = [
  "Thanks for the message! Let me check that for you right away.",
  "Sure — could you share a clear copy of your passport so we can proceed?",
  "Got it 👍 I'll update your file and notify you shortly.",
  "Your application is progressing well. We'll confirm the next step soon.",
];
