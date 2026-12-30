// Server-side AI proxy for the VisaHUB365 AI Agent.
// Provider order: Arena (ARINA_API_KEY) -> Coarena -> Dolphin. Keys never reach the browser.
const PROVIDERS = [
  {
    name: "arena",
    key: () => process.env.ARINA_API_KEY || process.env.ARENA_API_KEY,
    base: "https://api.arena.ai/v1",
    model: "gpt-6.3-astra",
  },
  {
    name: "coarena",
    key: () => process.env.COARENA_API_KEY,
    base: "https://coarena.ai/api/v1",
    model: "chatgpt luna",
  },
  {
    name: "dolphin",
    key: () => process.env.OPENAI_API_KEY_7,
    base: "https://api.dolphinaiunrestricted.com/v1",
    model: "uncensored",
  },
];

const SYSTEM = `You are the AI Agent inside VisaHUB365, a Bangladesh visa agency CRM.
Answer in the language the user writes in (Bangla or English). Be short, concrete and practical.
You know work visas (New Zealand AEWV, Australia, Fiji, Turkey, Malaysia, Singapore, Saudi Arabia), student and visitor visas,
document checklists (passport, photo, police clearance, medical, bank statement, employment letter, IELTS),
application stages (Pending, In Process, In Review, Approved) and typical next steps for a visa agency.
Never invent embassy fees or processing times you are unsure about; say to verify on the official portal.`;

async function call(provider, messages) {
  const key = provider.key();
  if (!key) return { ok: false, reason: "no key" };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const res = await fetch(`${provider.base}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: provider.model, messages, max_tokens: 900, temperature: 0.4 }),
      signal: controller.signal,
    });
    const text = await res.text();
    if (!res.ok) return { ok: false, reason: `${res.status} ${text.slice(0, 120)}` };
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return { ok: false, reason: "non-json" };
    }
    const reply = data?.choices?.[0]?.message?.content;
    if (!reply) return { ok: false, reason: "empty" };
    return { ok: true, reply, provider: provider.name, model: provider.model };
  } catch (error) {
    return { ok: false, reason: String(error).slice(0, 120) };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).json({ error: "POST only" });
    return;
  }
  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  const history = Array.isArray(body?.messages) ? body.messages : [];
  const messages = [
    { role: "system", content: SYSTEM },
    ...history
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .slice(-12)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) })),
  ];
  const tried = [];
  for (const provider of PROVIDERS) {
    const result = await call(provider, messages);
    if (result.ok) {
      res.status(200).json({ reply: result.reply, provider: result.provider, model: result.model });
      return;
    }
    tried.push(`${provider.name}: ${result.reason}`);
  }
  res.status(502).json({ error: "All providers failed", tried });
};
