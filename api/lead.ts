interface VercelRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface VercelResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (body: unknown) => void };
}

interface LeadPayload {
  name: string;
  contact: string;
  projectType: string;
  timeline: string;
  details: string;
  website?: string; // honeypot
  createdAt: string;
}

const CHANNEL_TIMEOUT_MS = 8000;
const DEFAULT_WHATSAPP_NUMBER = '919025864446';

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const writeKey = (
    serviceRoleKey ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  return { url, serviceRoleKey, writeKey };
}

function buildWhatsappUrl(lead?: LeadPayload): string {
  const rawNumber =
    process.env.WHATSAPP_NUMBER ||
    process.env.VITE_WHATSAPP_NUMBER ||
    DEFAULT_WHATSAPP_NUMBER;
  const digits = rawNumber.replace(/\D/g, '') || DEFAULT_WHATSAPP_NUMBER;

  if (!lead) {
    return `https://wa.me/${digits}`;
  }

  const text = [
    'Hi Jeeva, I just submitted a project brief on your portfolio.',
    `Name: ${lead.name}`,
    `Contact: ${lead.contact}`,
    `Project Type: ${lead.projectType}`,
    `Timeline: ${lead.timeline}`,
    `Brief: ${lead.details}`,
  ].join('\n');

  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

function parseRequestBody(rawBody: unknown): Partial<LeadPayload> | null {
  if (!rawBody) return {};
  if (typeof rawBody === 'string') {
    try {
      const parsed = JSON.parse(rawBody) as unknown;
      return parsed && typeof parsed === 'object'
        ? (parsed as Partial<LeadPayload>)
        : {};
    } catch {
      return null;
    }
  }
  return typeof rawBody === 'object' ? (rawBody as Partial<LeadPayload>) : {};
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = CHANNEL_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

interface TelegramChat {
  id?: number | string;
  type?: string;
}

interface TelegramUpdate {
  message?: { chat?: TelegramChat };
  my_chat_member?: { chat?: TelegramChat };
}

function isValidTelegramChatId(id: unknown): id is number | string {
  return (
    (typeof id === 'number' && Number.isFinite(id)) ||
    (typeof id === 'string' && id.trim().length > 0)
  );
}

function extractPrivateChatId(updates: TelegramUpdate[]): string | null {
  for (let i = updates.length - 1; i >= 0; i -= 1) {
    const update = updates[i];
    const candidates = [update?.message?.chat, update?.my_chat_member?.chat];
    for (const chat of candidates) {
      if (chat?.type === 'private' && isValidTelegramChatId(chat.id)) {
        return String(chat.id).trim();
      }
    }
  }

  for (let i = updates.length - 1; i >= 0; i -= 1) {
    const update = updates[i];
    const candidates = [update?.message?.chat, update?.my_chat_member?.chat];
    for (const chat of candidates) {
      if (!chat?.type && isValidTelegramChatId(chat?.id)) {
        return String(chat.id).trim();
      }
    }
  }

  return null;
}

async function resolveTelegramChatId(
  token: string,
  configuredChatId: string
): Promise<string | null> {
  if (configuredChatId) {
    return configuredChatId;
  }

  try {
    const updatesRes = await fetchWithTimeout(
      `https://api.telegram.org/bot${token}/getUpdates`,
      { method: 'GET' }
    );
    if (!updatesRes.ok) return null;

    const updatesData = (await updatesRes.json().catch(() => null)) as {
      ok?: boolean;
      result?: TelegramUpdate[];
    } | null;

    if (!updatesData || updatesData.ok === false || !Array.isArray(updatesData.result)) {
      return null;
    }

    return extractPrivateChatId(updatesData.result);
  } catch {
    return null;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  const supabase = getSupabaseConfig();
  const telegramToken = process.env.TELEGRAM_BOT_TOKEN?.trim() || '';
  const telegramChatId = process.env.TELEGRAM_CHAT_ID?.trim() || '';
  const web3formsKey = process.env.WEB3FORMS_ACCESS_KEY?.trim() || '';
  const appsScriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL?.trim() || '';

  // GET /api/lead -> Non-secret integration flags & optional server-side lead fetch
  if (req.method === 'GET') {
    const channels = {
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      telegramConfigured: Boolean(telegramToken),
      web3formsConfigured: Boolean(web3formsKey),
      appsScriptConfigured: Boolean(appsScriptUrl),
      supabaseConfigured: Boolean(supabase.url && supabase.writeKey),
      whatsappConfigured: true,
      edgeConfigWriteConfigured: Boolean(
        process.env.ADMIN_PASSCODE?.trim() && process.env.VERCEL_API_TOKEN?.trim()
      ),
    };

    const passcodeHeader = req.headers?.['x-admin-passcode'];
    const passcode = Array.isArray(passcodeHeader)
      ? passcodeHeader[0]
      : passcodeHeader;

    let leads: unknown[] = [];
    if (
      passcode &&
      process.env.ADMIN_PASSCODE &&
      passcode === process.env.ADMIN_PASSCODE &&
      supabase.url &&
      supabase.serviceRoleKey
    ) {
      try {
        const sbRes = await fetchWithTimeout(
          `${supabase.url}/rest/v1/portfolio_leads?select=*&order=created_at.desc&limit=25`,
          {
            headers: {
              apikey: supabase.serviceRoleKey,
              Authorization: `Bearer ${supabase.serviceRoleKey}`,
            },
          }
        );
        if (sbRes.ok) {
          leads = (await sbRes.json()) as unknown[];
        }
      } catch {
        leads = [];
      }
    }

    return res.status(200).json({ channels, leads });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const raw = parseRequestBody(req.body);
  if (raw === null) {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }

  // Honeypot anti-spam trap
  if (typeof raw.website === 'string' && raw.website.trim().length > 0) {
    return res.status(200).json({
      ok: true,
      delivered: ['filtered'],
      whatsappUrl: buildWhatsappUrl(),
    });
  }

  const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 100) : '';
  const contact =
    typeof raw.contact === 'string' ? raw.contact.trim().slice(0, 140) : '';
  const projectType =
    typeof raw.projectType === 'string' && raw.projectType.trim()
      ? raw.projectType.trim().slice(0, 100)
      : 'General Inquiry';
  const timeline =
    typeof raw.timeline === 'string' && raw.timeline.trim()
      ? raw.timeline.trim().slice(0, 80)
      : 'Flexible';
  const details =
    typeof raw.details === 'string' ? raw.details.trim().slice(0, 1500) : '';

  if (!name || !contact || !details) {
    return res
      .status(400)
      .json({ error: 'Please provide your name, contact, and project brief.' });
  }

  const lead: LeadPayload = {
    name,
    contact,
    projectType,
    timeline,
    details,
    createdAt: new Date().toISOString(),
  };

  const whatsappUrl = buildWhatsappUrl(lead);
  const dispatches: Array<Promise<string | null>> = [];

  // 1. Free Telegram Bot instant mobile alert ($0)
  if (telegramToken) {
    const text = [
      'New Portfolio Client Brief',
      `Name: ${lead.name}`,
      `Contact: ${lead.contact}`,
      `Type: ${lead.projectType}`,
      `Timeline: ${lead.timeline}`,
      `Brief: ${lead.details}`,
    ].join('\n');

    dispatches.push(
      (async () => {
        try {
          const resolvedChatId = await resolveTelegramChatId(
            telegramToken,
            telegramChatId
          );
          if (!resolvedChatId) return null;

          const tgRes = await fetchWithTimeout(
            `https://api.telegram.org/bot${telegramToken}/sendMessage`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                chat_id: resolvedChatId,
                text,
              }),
            }
          );
          if (!tgRes.ok) return null;
          const tgPayload = (await tgRes.json().catch(() => null)) as {
            ok?: boolean;
          } | null;
          return tgPayload?.ok === false ? null : 'telegram';
        } catch {
          return null;
        }
      })()
    );
  }

  // 2. Free Web3Forms email delivery to jeevasridhar80@gmail.com ($0)
  if (web3formsKey) {
    dispatches.push(
      fetchWithTimeout('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: web3formsKey,
          subject: `Portfolio Inquiry: ${lead.projectType} — ${lead.name}`,
          from_name: lead.name,
          email: lead.contact.includes('@')
            ? lead.contact
            : 'jeevasridhar80@gmail.com',
          replyto: lead.contact.includes('@') ? lead.contact : undefined,
          message: `Contact: ${lead.contact}\nProject Type: ${lead.projectType}\nTimeline: ${lead.timeline}\n\n${lead.details}`,
        }),
      })
        .then(async (wfRes) => {
          if (!wfRes.ok) return null;
          const data = (await wfRes.json().catch(() => null)) as {
            success?: unknown;
          } | null;
          return data?.success === true ? 'email-web3forms' : null;
        })
        .catch(() => null)
    );
  }

  // 3. Free Google Apps Script webhook ($0 Gmail alert + visitor auto-reply + Google Sheet log)
  if (appsScriptUrl) {
    dispatches.push(
      fetchWithTimeout(appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        redirect: 'follow',
        body: JSON.stringify(lead),
      })
        .then((gsRes) => (gsRes.ok ? 'google-apps-script' : null))
        .catch(() => null)
    );
  }

  // 4. Free Supabase REST lead storage ($0)
  if (supabase.url && supabase.writeKey) {
    dispatches.push(
      fetchWithTimeout(`${supabase.url}/rest/v1/portfolio_leads`, {
        method: 'POST',
        headers: {
          apikey: supabase.writeKey,
          Authorization: `Bearer ${supabase.writeKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          name: lead.name,
          contact: lead.contact,
          project_type: lead.projectType,
          timeline: lead.timeline,
          details: lead.details,
          created_at: lead.createdAt,
        }),
      })
        .then((sbRes) => (sbRes.ok ? 'supabase' : null))
        .catch(() => null)
    );
  }

  const results = await Promise.allSettled(dispatches);
  const delivered = results
    .map((result) => (result.status === 'fulfilled' ? result.value : null))
    .filter((channel): channel is string => Boolean(channel));

  return res.status(200).json({
    ok: true,
    delivered,
    whatsappUrl,
    fallbackMailtoOnly: delivered.length === 0,
  });
}
