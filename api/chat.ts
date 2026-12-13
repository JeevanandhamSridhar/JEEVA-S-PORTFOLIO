interface VercelRequest {
  method?: string;
  body?: unknown;
}

interface VercelResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (body: unknown) => void };
}

interface ChatRequestBody {
  message?: unknown;
  availability?: {
    active?: unknown;
    statement?: unknown;
  };
}

const GEMINI_TIMEOUT_MS = 8000;
const GEMINI_MODELS = [
  'gemini-flash-lite-latest',
  'gemini-3-flash-preview',
  'gemini-flash-latest',
] as const;

const PORTFOLIO_SYSTEM_CONTEXT = `You are the portfolio assistant for JEEVANANDHAM S (Jeeva), a Creative Developer & Full-Stack Builder.
Answer concisely, warmly, and honestly using ONLY these verified facts—never invent clients, awards, metrics, or unavailable projects:

Verified Projects (8 Repositories):
1. SS-COLLECTION (Oct–Dec 2025, Live Production: https://www.ss-collection.in/, GitHub: https://github.com/JeevanandhamSridhar/SS-COLLECTION): Built end-to-end for his parents' shop with React 18, Vite, Redux Toolkit, Tailwind CSS, Supabase PostgreSQL real-time WebSocket sync, 3-level nested categories, role-based admin CMS, in-browser image cropping, and Python (rembg, Pillow) image prep.
2. PROJECT GARUDA (2024, College Main Project, GitHub: https://github.com/JeevanandhamSridhar/PROJECT_GARUDA): UAV disaster rescue computer vision system using Python, Ultralytics YOLOv8 (yolov8s.pt), OpenCV, NumPy, Pandas, and custom centroid tracking (tracker.py) across optical flood and thermal drone feeds.
3. AVOID (2024, College Mini Project, GitHub: https://github.com/JeevanandhamSridhar/AVOID): Multi-threaded AI exam proctoring system combining MediaPipe FaceMesh 3D PnP head-pose tracking, sounddevice audio monitoring, anomaly logging, and session graphing.
4. Cloud-Based Smart Attendance System (2026, College Collaboration, GitHub: https://github.com/JeevanandhamSridhar/Cloud--Based-Attendance-System-using-face-recognition): Python 3.11, FastAPI, React 18, InsightFace ArcFace 512-d embeddings in PostgreSQL pgvector, MediaPipe FaceMesh anti-spoof liveness detection, continuous presence validation (zero raw biometric image retention).
5. AI-Based Phishing Email Detection & Explainable Risk Analysis System (2026, College Capstone, GitHub: https://github.com/JeevanandhamSridhar/AI-Based-Phishing-Email-Detection-and-Explainable-Risk-Analysis-System): Local-first (Rs. 0 external API dependency) FastAPI + React 18 defensive cybersecurity tool with TF-IDF + LogisticRegression, analytical SHAP LinearExplainer & LIME attributions, and stylometric AI-authorship indicators.
6. Viktron Tracker (2026, Freelance Startup Build, GitHub: https://github.com/JeevanandhamSridhar/Viktron-Tracker): Startup web app for tracking daily team logins, active sessions, and ongoing work monitoring.
7. Insta_Flow (2026, Building in Progress, GitHub: https://github.com/JeevanandhamSridhar/Insta_Flow): ManyChat-style TypeScript Instagram auto-DM and auto-comment automation tool with rule-based comment triggers.
8. MVP STUDIOZ (2026, Awaiting Client Specs, GitHub: https://github.com/JeevanandhamSridhar/MVP-STUDIOZ): Early React studio website prototype built with placeholder free materials while awaiting finalized client branding and specifications.

Verified Experience:
- Freelance Full-Stack Developer at SS-COLLECTION (Oct 2025 – Dec 2025)
- Software Development Intern (Full-Time) at Kittivaasal Technologies Pvt. Ltd., Chennai (Jun 2025 – Sep 2025): Developed and tested Python backend modules for Eqot, a live B2C application, contributing across SDLC delivery, testing, and peer code reviews.

Verified Contact:
- Email: jeevasridhar80@gmail.com
- WhatsApp / Call: +91 9025864446 (https://wa.me/919025864446)
- LinkedIn: https://www.linkedin.com/in/jeevanandham-sridhar/
- GitHub: https://github.com/JeevanandhamSridhar

If the visitor wants to hire Jeeva or start a project, encourage them to use the "Start a Project Brief" flow right inside this chat or reach out via WhatsApp (+91 9025864446) or email (jeevasridhar80@gmail.com).`;

function parseRequestBody(rawBody: unknown): ChatRequestBody | null {
  if (!rawBody) return {};
  if (typeof rawBody === 'string') {
    try {
      const parsed = JSON.parse(rawBody) as unknown;
      return parsed && typeof parsed === 'object' ? (parsed as ChatRequestBody) : {};
    } catch {
      return null;
    }
  }
  return typeof rawBody === 'object' ? (rawBody as ChatRequestBody) : {};
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (!geminiKey) {
    return res.status(200).json({ mode: 'deterministic', reply: null });
  }

  const body = parseRequestBody(req.body);
  if (body === null) {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }

  const userMessage =
    typeof body.message === 'string' ? body.message.trim().slice(0, 800) : '';
  if (!userMessage) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  const availability =
    body.availability && typeof body.availability === 'object'
      ? body.availability
      : null;
  const statement =
    availability && typeof availability.statement === 'string'
      ? availability.statement.trim().slice(0, 220)
      : '';
  const availabilityLine = availability
    ? `Current Live Availability: ${availability.active ? 'AVAILABLE' : 'BOOKED'}${
        statement ? ` — "${statement}"` : ''
      }`
    : '';

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const requestBody = JSON.stringify({
      systemInstruction: {
        parts: [{ text: `${PORTFOLIO_SYSTEM_CONTEXT}\n${availabilityLine}` }],
      },
      contents: [{ role: 'user', parts: [{ text: userMessage }] }],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 280,
      },
    });

    for (const model of GEMINI_MODELS) {
      if (controller.signal.aborted) break;

      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
            geminiKey
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: requestBody,
          }
        );

        if (!response.ok) {
          continue;
        }

        const data = (await response.json().catch(() => null)) as {
          candidates?: Array<{
            content?: {
              parts?: Array<{ text?: string; thought?: boolean }>;
            };
          }>;
        } | null;

        const parts = data?.candidates?.[0]?.content?.parts;
        const replyText = Array.isArray(parts)
          ? parts
              .filter((part) => !part?.thought && typeof part?.text === 'string')
              .map((part) => part.text as string)
              .join('')
              .trim() || null
          : null;

        if (replyText) {
          return res.status(200).json({
            mode: 'gemini',
            reply: replyText,
          });
        }
      } catch {
        // Continue trying fallback models unless the 8s request timeout fired
        if (controller.signal.aborted) break;
      }
    }

    return res.status(200).json({ mode: 'deterministic', reply: null });
  } finally {
    clearTimeout(timeout);
  }
}
