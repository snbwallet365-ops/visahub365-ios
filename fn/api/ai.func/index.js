// Server-side AI proxy for the VisaHUB365 AI Agent.
// Provider order: Mastra Gateway (default) -> Dolphin (uncensored) -> Coarena.
// Keys stay on the server; a user can override them from the app's key panel (sent per request, never stored here).

const MASTRA_BASE = process.env.MASTRA_BASE_URL || "https://gateway-api.mastra.ai/v1";

const PROVIDERS = {
  mastra: {
    base: MASTRA_BASE,
    key: (k) => k?.mastra || process.env.MASTRA_GATEWAY_API_KEY || process.env.MASTRA_API_KEY,
    models: ["openai/gpt-5.4", "google/gemini-3.8-flash"],
  },
  dolphin: {
    base: process.env.DOLPHIN_BASE_URL || "https://api.dolphinaiunrestricted.com/v1",
    key: (k) => k?.dolphin || process.env.OPENAI_API_KEY_7 || process.env.DOLPHIN_API_KEY,
    models: ["uncensored"],
  },
  coarena: {
    base: "https://coarena.ai/api/v1",
    key: (k) => k?.coarena || process.env.COARENA_API_KEY,
    models: ["chatgpt luna"],
  },
};

const DEFAULT_MODEL = { provider: "mastra", model: "openai/gpt-5.4" };

const SYSTEM = `You are the AI Agent inside VisaHUB365, a Bangladesh visa agency CRM.
Answer in the language the user writes in (Bangla or English). Be short, concrete and practical.
You know work visas (New Zealand AEWV, Australia, Fiji, Turkey, Malaysia, Singapore, Saudi Arabia), student and visitor visas,
document checklists (passport, photo, police clearance, medical, bank statement, employment letter, IELTS),
application stages (Pending, In Process, In Review, Approved) and typical next steps for a visa agency.
Never invent embassy fees or processing times you are unsure about; say to verify on the official portal.`;

function parseTarget(raw) {
  if (typeof raw !== "string" || !raw.trim()) return { ...DEFAULT_MODEL };
  const value = raw.trim();
  if (value.includes("/")) {
    const provider = value.split("/")[0];
    if (PROVIDERS[provider]) return { provider, model: value.slice(provider.length + 1) };
  }
  if (value === "uncensored") return { provider: "dolphin", model: "uncensored" };
  for (const [name, cfg] of Object.entries(PROVIDERS)) {
    if (cfg.models.includes(value)) return { provider: name, model: value };
  }
  return { ...DEFAULT_MODEL };
}

async function call(provider, model, messages, keys) {
  const cfg = PROVIDERS[provider];
  const key = cfg?.key(keys);
  if (!key) return { ok: false, reason: "no key" };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch(`${cfg.base}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages, max_tokens: 900, temperature: 0.4 }),
      signal: controller.signal,
    });
    const text = await res.text();
    if (!res.ok) return { ok: false, reason: `${res.status} ${text.slice(0, 160)}` };
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return { ok: false, reason: "non-json" };
    }
    const reply = data?.choices?.[0]?.message?.content;
    if (!reply) return { ok: false, reason: "empty" };
    return { ok: true, reply, provider, model: data?.model || model };
  } catch (error) {
    return { ok: false, reason: String(error).slice(0, 120) };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async (req, res) => {
  if (req.method === "GET") {
    res.status(200).json({
      default: `${DEFAULT_MODEL.provider}/${DEFAULT_MODEL.model}`,
      models: Object.entries(PROVIDERS).flatMap(([name, cfg]) =>
        cfg.models.map((model) => ({ id: `${name}/${model}`, provider: name, model })),
      ),
    });
    return;
  }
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

  const keys = body?.keys && typeof body.keys === "object" ? body.keys : undefined;
  const wanted = parseTarget(body?.model);

  const order = [
    wanted,
    { provider: "dolphin", model: "uncensored" },
    { provider: "mastra", model: "openai/gpt-5.4" },
    { provider: "coarena", model: "chatgpt luna" },
  ].filter(
    (t, i, all) => all.findIndex((x) => x.provider === t.provider && x.model === t.model) === i,
  );

  const tried = [];
  for (const target of order) {
    const result = await call(target.provider, target.model, messages, keys);
    if (result.ok) {
      res.status(200).json({ reply: result.reply, provider: result.provider, model: result.model, tried });
      return;
    }
    tried.push(`${target.provider}/${target.model}: ${result.reason}`);
  }
  res.status(502).json({ error: "All providers failed", tried });
};
