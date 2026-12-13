import {
  FormEvent,
  KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Globe,
  Mail,
  MessageCircle,
  MessageSquare,
  Phone,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { PortfolioProject, projects } from '@/data/projects';
import { siteConfig } from '@/config/siteConfig';
import { AvailabilityState, useAvailability } from '@/context/AvailabilityContext';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import './ConciergeChat.css';

type ChatMode = 'chat' | 'brief';
type BriefStep = 1 | 2 | 3 | 'submitted';

type ProjectTypeOption =
  | 'E-Commerce & CMS'
  | 'AI / Computer Vision'
  | 'Startup Web App / SaaS'
  | 'Automation Tool';

type TimelineOption = '2-4 Weeks' | '1-2 Months' | 'Flexible / Exploring';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  source?: 'gemini' | 'deterministic' | 'system';
  proofProjects?: PortfolioProject[];
  suggestBrief?: boolean;
}

interface BriefDraft {
  projectType: ProjectTypeOption | '';
  timeline: TimelineOption | '';
  name: string;
  contact: string;
  details: string;
  website: string; // honeypot
}

const WHATSAPP_NUMBER =
  (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.replace(/\D/g, '') ||
  '919025864446';
const PHONE_DISPLAY = '+91 9025864446';
const CONTACT_EMAIL = siteConfig.contact.email;

const PROJECT_TYPE_OPTIONS: Array<{
  value: ProjectTypeOption;
  hint: string;
}> = [
  {
    value: 'E-Commerce & CMS',
    hint: 'Storefronts, live inventory & role-based admin dashboards',
  },
  {
    value: 'AI / Computer Vision',
    hint: 'Detection, tracking, FaceMesh, or explainable ML pipelines',
  },
  {
    value: 'Startup Web App / SaaS',
    hint: 'Full-stack React, TypeScript, FastAPI & Supabase products',
  },
  {
    value: 'Automation Tool',
    hint: 'Rule-based triggers, messaging flows & internal ops tools',
  },
];

const TIMELINE_OPTIONS: Array<{
  value: TimelineOption;
  hint: string;
}> = [
  { value: '2-4 Weeks', hint: 'Focused sprint or rapid MVP launch' },
  { value: '1-2 Months', hint: 'Full-stack build with custom integrations' },
  { value: 'Flexible / Exploring', hint: 'Scoping architecture, timeline & fit' },
];

const STARTER_PROMPTS = [
  'Show live e-commerce work',
  'AI & computer vision builds',
  'Experience & tech stack',
  'Availability & hiring',
] as const;

const PROJECT_KEYWORDS: Record<string, string[]> = {
  'ss-collection': [
    'ss-collection',
    'ss collection',
    'ecommerce',
    'e-commerce',
    'shop',
    'storefront',
    'retail',
    'cms',
    'supabase',
    'redux',
    'parents',
    'live site',
    'production',
  ],
  'project-garuda': [
    'garuda',
    'uav',
    'drone',
    'flood',
    'thermal',
    'yolo',
    'yolov8',
    'disaster',
    'rescue',
    'aerial',
  ],
  'avoid-ai-proctoring': [
    'avoid',
    'proctor',
    'proctoring',
    'exam',
    'cheating',
    'head pose',
    'sounddevice',
    'mediapipe',
  ],
  'cloud-face-attendance': [
    'attendance',
    'arcface',
    'pgvector',
    'insightface',
    'classroom',
    'biometric',
    'face recognition',
    'liveness',
  ],
  'ai-phishing-detection': [
    'phishing',
    'cybersecurity',
    'security',
    'shap',
    'lime',
    'xai',
    'explainable',
    'email',
    'stylometry',
  ],
  'viktron-tracker': [
    'viktron',
    'tracker',
    'login',
    'employee',
    'work monitoring',
    'startup',
  ],
  'insta-flow': [
    'insta',
    'insta_flow',
    'instagram',
    'manychat',
    'auto-dm',
    'dm',
    'comment',
    'automation',
  ],
  'mvp-studioz': ['mvp', 'studioz', 'studio website', 'prototype'],
};

function findProjectBySlug(slug: string): PortfolioProject | undefined {
  return projects.find((project) => project.slug === slug);
}

function matchProjects(query: string, replyText = ''): PortfolioProject[] {
  const haystack = `${query} ${replyText}`.toLowerCase();
  const scored = projects
    .map((project) => {
      let score = 0;
      const keywords = PROJECT_KEYWORDS[project.slug] || [];
      for (const kw of keywords) {
        if (haystack.includes(kw)) {
          score += kw.length > 5 ? 3 : 2;
        }
      }
      if (haystack.includes(project.title.toLowerCase())) score += 4;
      if (haystack.includes(project.slug.toLowerCase())) score += 4;
      for (const tech of project.technologies) {
        if (haystack.includes(tech.toLowerCase())) score += 1;
      }
      return { project, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length > 0) {
    return scored.slice(0, 3).map((item) => item.project);
  }

  return [];
}

function buildDeterministicResponse(
  rawQuery: string,
  availability: AvailabilityState
): {
  text: string;
  proofProjects: PortfolioProject[];
  suggestBrief: boolean;
} {
  const q = rawQuery.trim().toLowerCase();
  const matched = matchProjects(q);

  const ssCollection = findProjectBySlug('ss-collection');
  const garuda = findProjectBySlug('project-garuda');
  const avoid = findProjectBySlug('avoid-ai-proctoring');
  const attendance = findProjectBySlug('cloud-face-attendance');
  const phishing = findProjectBySlug('ai-phishing-detection');
  const viktron = findProjectBySlug('viktron-tracker');
  const instaFlow = findProjectBySlug('insta-flow');
  const mvpStudioz = findProjectBySlug('mvp-studioz');

  // Specific project deep-dives
  if (
    matched.length === 1 ||
    (matched.length > 0 &&
      ['ss-collection', 'garuda', 'avoid', 'attendance', 'phishing', 'viktron', 'insta', 'mvp'].some(
        (token) => q.includes(token)
      ))
  ) {
    const primary = matched[0];
    const statusLine =
      primary.stage === 'published'
        ? primary.previewUrl
          ? `Status: ${primary.stageBadge} (${primary.previewUrl})`
          : `Status: ${primary.stageBadge}`
        : `Status: ${primary.stageBadge} (transparently marked as ${primary.yearOrPhase.toLowerCase()})`;

    const summary = [
      `${primary.title} — ${primary.shortDescription}`,
      `${statusLine}. Core stack: ${primary.technologies.slice(0, 5).join(', ')}.`,
      `Inspect the case study or source repository below.`,
    ].join('\n\n');

    return {
      text: summary,
      proofProjects: matched.slice(0, 2),
      suggestBrief:
        primary.slug === 'ss-collection' ||
        primary.slug === 'viktron-tracker' ||
        primary.slug === 'insta-flow',
    };
  }

  // Availability / Hiring / Contact / Pricing / Brief
  if (
    /(availab|hire|hiring|open|book|role|job|intern|freelance|contact|whatsapp|call|email|reach|price|cost|quote|budget|rate|build|project)/.test(
      q
    ) &&
    !/(ecommerce|e-commerce|vision|yolo|phishing|attendance)/.test(q)
  ) {
    const statusLabel = availability.active
      ? 'Currently Available'
      : 'Currently Booked / Limited Bandwidth';

    return {
      text: [
        `Live Status: ${statusLabel} — ${availability.statement}`,
        `${availability.responseNote} Scope and timeline depend on whether you need a storefront/CMS, full-stack web app, AI/vision pipeline, or automation tool.`,
        `You can complete the 3-step Project Brief right inside this chat or reach Jeeva directly on WhatsApp (${PHONE_DISPLAY}) or ${CONTACT_EMAIL}.`,
      ].join('\n\n'),
      proofProjects: [ssCollection, viktron].filter((p): p is PortfolioProject => Boolean(p)),
      suggestBrief: true,
    };
  }

  // Experience / Internships / Background / Tech stack
  if (
    /(experience|intern|kittivaasal|eqot|resume|background|about|who|stack|skills|tech|react|fastapi|supabase|python)/.test(
      q
    )
  ) {
    const expLines = siteConfig.about.experience.map(
      (exp) => `• ${exp.role} at ${exp.organization} (${exp.period}): ${exp.summaryPoints[0]}`
    );

    return {
      text: [
        `Jeevanandham S (Jeeva) is a Creative Developer & Full-Stack Builder working across React/TypeScript, Python/FastAPI, Supabase/PostgreSQL, and Computer Vision (YOLOv8, OpenCV, MediaPipe, InsightFace).`,
        `Verified Experience:\n${expLines.join('\n')}`,
      ].join('\n\n'),
      proofProjects: [ssCollection, garuda, phishing].filter((p): p is PortfolioProject =>
        Boolean(p)
      ),
      suggestBrief: false,
    };
  }

  // AI / Computer Vision / Research builds
  if (/(ai|vision|cv|ml|computer vision|research|college|detection|security)/.test(q)) {
    const aiBuilds = [garuda, avoid, attendance, phishing].filter((p): p is PortfolioProject =>
      Boolean(p)
    );
    return {
      text: [
        `Jeeva has built and assisted on four verified AI, Computer Vision, and Explainable ML systems:`,
        `• PROJECT GARUDA: YOLOv8 + OpenCV UAV flood rescue detection (optical & thermal).\n• AVOID: Multi-threaded MediaPipe FaceMesh + audio exam proctoring.\n• Cloud-Based Smart Attendance: FastAPI + ArcFace pgvector + FaceMesh liveness.\n• AI Phishing Detection: Local-first FastAPI + SHAP/LIME explainable risk triage.`,
      ].join('\n\n'),
      proofProjects: aiBuilds.slice(0, 3),
      suggestBrief: true,
    };
  }

  // E-Commerce / Freelance / SaaS / Automation
  if (/(ecommerce|e-commerce|cms|saas|web|automation|work|portfolio|projects|show|list)/.test(q)) {
    const featured = [ssCollection, garuda, viktron, instaFlow, mvpStudioz].filter(
      (p): p is PortfolioProject => Boolean(p)
    );
    return {
      text: [
        `Here are Jeeva's verified builds across production freelance work, AI/vision systems, and active tools:`,
        `• SS-COLLECTION (Live Production at ss-collection.in): Full-stack React + Supabase storefront & admin CMS.\n• Viktron Tracker: Freelance startup login & work monitoring app.\n• Insta_Flow (In Progress): ManyChat-style Instagram auto-DM automation.\n• PROJECT GARUDA & AVOID: YOLOv8 UAV rescue vision & MediaPipe proctoring.`,
      ].join('\n\n'),
      proofProjects: featured.slice(0, 3),
      suggestBrief: true,
    };
  }

  // Grounded default fallback
  return {
    text: [
      `I can walk you through Jeeva's 8 verified builds (including live e-commerce at ss-collection.in, YOLOv8 UAV rescue vision, FastAPI + ArcFace attendance, and SHAP phishing triage), his internship at Kittivaasal Technologies, or his live availability.`,
      `Current status: ${availability.statement}`,
    ].join('\n\n'),
    proofProjects: [ssCollection, garuda, attendance].filter((p): p is PortfolioProject =>
      Boolean(p)
    ),
    suggestBrief: true,
  };
}

function buildWhatsAppUrl(draft: BriefDraft, latestUserQuery?: string): string {
  const hasScopedBrief = Boolean(
    draft.projectType || draft.timeline || draft.name.trim() || draft.details.trim()
  );

  let text = `Hi Jeeva, I'm reaching out from your portfolio.`;
  if (hasScopedBrief) {
    const parts = [
      `Hi Jeeva, I'd like to discuss a project brief from your portfolio:`,
      draft.projectType ? `• Project Type: ${draft.projectType}` : '',
      draft.timeline ? `• Target Timeline: ${draft.timeline}` : '',
      draft.name.trim() ? `• Name: ${draft.name.trim()}` : '',
      draft.contact.trim() ? `• Contact: ${draft.contact.trim()}` : '',
      draft.details.trim() ? `• Brief: ${draft.details.trim()}` : '',
    ].filter(Boolean);
    text = parts.join('\n');
  } else if (latestUserQuery && latestUserQuery.trim()) {
    text = `Hi Jeeva, I'm reaching out from your portfolio regarding: "${latestUserQuery
      .trim()
      .slice(0, 220)}"`;
  }

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

function buildMailtoUrl(draft: BriefDraft): string {
  const subject = draft.projectType
    ? `Project Brief: ${draft.projectType}${draft.name.trim() ? ` — ${draft.name.trim()}` : ''}`
    : 'Portfolio Inquiry — Jeevanandham S';
  const body = [
    draft.name.trim() ? `Name: ${draft.name.trim()}` : '',
    draft.contact.trim() ? `Contact: ${draft.contact.trim()}` : '',
    draft.projectType ? `Project Type: ${draft.projectType}` : '',
    draft.timeline ? `Target Timeline: ${draft.timeline}` : '',
    draft.details.trim() ? `\nProject Brief:\n${draft.details.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    body
  )}`;
}

export function ConciergeChat() {
  const { availability } = useAvailability();
  const reducedMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<ChatMode>('chat');
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [lastUserQuery, setLastUserQuery] = useState('');

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const ss = findProjectBySlug('ss-collection');
    const garuda = findProjectBySlug('project-garuda');
    return [
      {
        id: 'welcome',
        role: 'assistant',
        source: 'system',
        text: `Welcome — I'm Jeeva's portfolio concierge, grounded directly in his 8 real repositories, internship work, and live availability.\n\nAsk about any build, tech stack, or start a 3-step Project Brief.`,
        proofProjects: [ss, garuda].filter((p): p is PortfolioProject => Boolean(p)),
        suggestBrief: true,
      },
    ];
  });

  const [briefStep, setBriefStep] = useState<BriefStep>(1);
  const [briefDraft, setBriefDraft] = useState<BriefDraft>({
    projectType: '',
    timeline: '',
    name: '',
    contact: '',
    details: '',
    website: '',
  });
  const [briefError, setBriefError] = useState('');
  const [isSubmittingBrief, setIsSubmittingBrief] = useState(false);
  const [briefDeliveryNote, setBriefDeliveryNote] = useState('');

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const streamEndRef = useRef<HTMLDivElement | null>(null);
  const wasOpenRef = useRef(false);

  // Scroll message stream to latest entry when messages change
  useEffect(() => {
    if (!isOpen || mode !== 'chat') return;
    streamEndRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'end',
    });
  }, [messages, isSending, isOpen, mode, reducedMotion]);

  // Manage focus on open/close and handle Escape key
  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const timer = window.setTimeout(() => {
        if (mode === 'chat') {
          inputRef.current?.focus();
        } else {
          closeBtnRef.current?.focus();
        }
      }, 40);

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          setIsOpen(false);
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.clearTimeout(timer);
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus();
    }
  }, [isOpen, mode]);

  const whatsAppHref = useMemo(
    () => buildWhatsAppUrl(briefDraft, lastUserQuery),
    [briefDraft, lastUserQuery]
  );

  const mailtoHref = useMemo(() => buildMailtoUrl(briefDraft), [briefDraft]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || isSending) return;

      setLastUserQuery(text);
      setInputValue('');
      setMode('chat');

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        text,
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsSending(true);

      let replyText: string | null = null;
      let replySource: 'gemini' | 'deterministic' = 'deterministic';

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 8500);

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            message: text,
            availability: {
              active: availability.active,
              statement: availability.statement,
            },
          }),
        });

        if (res.ok) {
          const contentType = res.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const data = (await res.json()) as {
              mode?: string;
              reply?: string | null;
            };
            if (
              data.mode === 'gemini' &&
              typeof data.reply === 'string' &&
              data.reply.trim().length > 0
            ) {
              replyText = data.reply.trim();
              replySource = 'gemini';
            }
          }
        }
      } catch {
        // Seamless fallback to deterministic responder
      } finally {
        window.clearTimeout(timeoutId);
      }

      if (replyText && replySource === 'gemini') {
        const proofProjects = matchProjects(text, replyText);
        const wantsBrief = /(hire|book|project|brief|quote|cost|price|build|freelance|contact|availab)/.test(
          `${text} ${replyText}`.toLowerCase()
        );

        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            source: 'gemini',
            text: replyText,
            proofProjects,
            suggestBrief: wantsBrief,
          },
        ]);
      } else {
        const fallback = buildDeterministicResponse(text, availability);
        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            source: 'deterministic',
            text: fallback.text,
            proofProjects: fallback.proofProjects,
            suggestBrief: fallback.suggestBrief,
          },
        ]);
      }

      setIsSending(false);
    },
    [availability, isSending]
  );

  const handleChatSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage(inputValue);
  };

  const openBriefMode = useCallback(() => {
    setMode('brief');
    setBriefError('');
    if (briefStep === 'submitted') {
      setBriefStep(1);
    }
  }, [briefStep]);

  const handleBriefSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBriefError('');

    const name = briefDraft.name.trim();
    const contact = briefDraft.contact.trim();
    const details = briefDraft.details.trim();
    const projectType = briefDraft.projectType || 'Startup Web App / SaaS';
    const timeline = briefDraft.timeline || 'Flexible / Exploring';

    if (!name || !contact || !details) {
      setBriefError('Please enter your name, email or WhatsApp/phone, and a short project brief.');
      return;
    }

    setIsSubmittingBrief(true);
    const deliveredChannels: string[] = [];

    // 1. Submit to /api/lead
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          contact,
          projectType,
          timeline,
          details,
          website: briefDraft.website,
        }),
      });

      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = (await res.json()) as {
            ok?: boolean;
            delivered?: string[];
          };
          if (data.ok && Array.isArray(data.delivered)) {
            deliveredChannels.push(...data.delivered);
          }
        }
      }
    } catch {
      // Fall back to direct Supabase REST or direct mobile hand-off
    }

    // 2. $0 direct Supabase REST fallback if VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY exist
    //    and /api/lead did not already persist to Supabase
    const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
    const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();
    const isHoneypotTriggered = briefDraft.website.trim().length > 0;

    if (
      supabaseUrl &&
      supabaseAnonKey &&
      !deliveredChannels.includes('supabase') &&
      !isHoneypotTriggered
    ) {
      try {
        const cleanBase = supabaseUrl.replace(/\/+$/, '');
        const sbRes = await fetch(`${cleanBase}/rest/v1/portfolio_leads`, {
          method: 'POST',
          headers: {
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${supabaseAnonKey}`,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal',
          },
          body: JSON.stringify({
            name,
            contact,
            project_type: projectType,
            timeline,
            details,
            created_at: new Date().toISOString(),
          }),
        });

        if (sbRes.ok) {
          deliveredChannels.push('supabase-rest');
        }
      } catch {
        // Direct WhatsApp / Email hand-off remains available below
      }
    }

    const deliverySummary =
      deliveredChannels.length > 0
        ? 'Your brief has been logged for Jeeva. For an immediate reply, tap WhatsApp below with your brief pre-filled.'
        : 'Your brief is scoped and ready. Tap WhatsApp or Email below to send it straight to Jeeva in one tap.';

    setBriefDeliveryNote(deliverySummary);
    setBriefStep('submitted');
    setIsSubmittingBrief(false);

    // Record summary inside chat history as well
    setMessages((prev) => [
      ...prev,
      {
        id: `brief-summary-${Date.now()}`,
        role: 'assistant',
        source: 'system',
        text: `Project Brief Scoped — ${projectType} (${timeline}) for ${name}. ${deliverySummary}`,
      },
    ]);
  };

  const handleLinkNavigation = () => {
    if (window.innerWidth <= 640) {
      setIsOpen(false);
    }
  };

  const handleComposerKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(inputValue);
    }
  };

  return (
    <div className="concierge-root">
      {/* Floating bottom-right trigger pill */}
      {!isOpen && (
        <button
          ref={triggerRef}
          type="button"
          className="concierge-trigger"
          onClick={() => setIsOpen(true)}
          aria-expanded={isOpen}
          aria-controls="jeeva-concierge-drawer"
          aria-haspopup="dialog"
        >
          <span
            className={`concierge-trigger__dot ${
              !availability.active ? 'concierge-trigger__dot--booked' : ''
            }`}
            aria-hidden="true"
          />
          <Sparkles size={14} className="concierge-trigger__icon" aria-hidden="true" />
          <span className="concierge-trigger__label">Ask Jeeva&apos;s Assistant</span>
        </button>
      )}

      {/* Mobile backdrop scrim */}
      {isOpen && (
        <div
          className="concierge-backdrop"
          aria-hidden="true"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Responsive Chat / Brief Drawer */}
      {isOpen && (
        <section
          id="jeeva-concierge-drawer"
          role="dialog"
          aria-label="Jeeva's Portfolio Concierge Assistant"
          className="concierge-drawer"
        >
          <div className="concierge-drawer__grabber" aria-hidden="true" />

          {/* Header */}
          <header className="concierge-header">
            <div className="concierge-header__identity">
              <div className="concierge-header__top-row">
                <span className="concierge-header__eyebrow">JEEVA // CONCIERGE</span>
                <span
                  className={`concierge-status-badge ${
                    !availability.active ? 'concierge-status-badge--booked' : ''
                  }`}
                >
                  <span className="concierge-status-badge__dot" aria-hidden="true" />
                  {availability.active ? 'Available' : 'Booked'}
                </span>
              </div>
              <p className="concierge-header__subtitle" title={availability.statement}>
                {availability.statement}
              </p>
            </div>

            <div className="concierge-header__actions">
              <button
                type="button"
                className={`concierge-mode-btn ${
                  mode === 'brief' ? 'concierge-mode-btn--active' : ''
                }`}
                onClick={() => {
                  if (mode === 'chat') {
                    openBriefMode();
                  } else {
                    setMode('chat');
                  }
                }}
              >
                {mode === 'chat' ? 'Start a Project Brief' : 'Back to Chat'}
              </button>

              <button
                ref={closeBtnRef}
                type="button"
                className="concierge-close-btn"
                onClick={() => setIsOpen(false)}
                aria-label="Close Jeeva's Assistant"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Body: Chat Mode */}
          {mode === 'chat' ? (
            <>
              <div
                className="concierge-stream"
                data-lenis-prevent
                aria-live="polite"
              >
                {messages.map((msg) => (
                  <article
                    key={msg.id}
                    className={`concierge-msg concierge-msg--${msg.role}`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="concierge-msg__meta">
                        <MessageSquare size={11} aria-hidden="true" />
                        <span>
                          {msg.source === 'gemini'
                            ? 'AI CONCIERGE'
                            : msg.source === 'system'
                            ? 'PORTFOLIO CONCIERGE'
                            : 'VERIFIED PORTFOLIO'}
                        </span>
                      </div>
                    )}

                    <div className="concierge-msg__body">
                      {msg.text.split('\n\n').map((paragraph, index) => (
                        <p key={`${msg.id}-p-${index}`}>{paragraph}</p>
                      ))}
                    </div>

                    {msg.proofProjects && msg.proofProjects.length > 0 && (
                      <div className="concierge-proof-list" aria-label="Verified project links">
                        {msg.proofProjects.map((project) => (
                          <div key={project.slug} className="concierge-proof-card">
                            <div className="concierge-proof-card__top">
                              <span className="concierge-proof-card__index">
                                {project.index} // {project.stageBadge}
                              </span>
                              <span className="concierge-proof-card__cat">
                                {project.category}
                              </span>
                            </div>

                            <h3 className="concierge-proof-card__title">{project.title}</h3>
                            <p className="concierge-proof-card__desc">
                              {project.shortDescription}
                            </p>

                            <div className="concierge-proof-card__links">
                              <Link
                                to={`/work/${project.slug}`}
                                className="concierge-proof-link concierge-proof-link--primary"
                                onClick={handleLinkNavigation}
                              >
                                <span>Case Study</span>
                                <ArrowUpRight size={12} aria-hidden="true" />
                              </Link>

                              {project.previewUrl && (
                                <a
                                  href={project.previewUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="concierge-proof-link concierge-proof-link--live"
                                >
                                  <Globe size={12} aria-hidden="true" />
                                  <span>Live Site</span>
                                </a>
                              )}

                              {project.repositoryUrl && (
                                <a
                                  href={project.repositoryUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="concierge-proof-link"
                                >
                                  <Code2 size={12} aria-hidden="true" />
                                  <span>GitHub</span>
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {msg.suggestBrief && (
                      <div className="concierge-inline-cta">
                        <button
                          type="button"
                          className="concierge-brief-cta-btn"
                          onClick={openBriefMode}
                        >
                          <span>Start a Project Brief</span>
                          <ArrowRight size={13} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </article>
                ))}

                {isSending && (
                  <div className="concierge-msg concierge-msg--assistant concierge-msg--typing">
                    <span className="concierge-typing-label">
                      Checking verified builds &amp; availability…
                    </span>
                  </div>
                )}

                <div ref={streamEndRef} />
              </div>

              {/* Quick prompts */}
              <div className="concierge-prompts" aria-label="Suggested prompts">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="concierge-prompt-chip"
                    onClick={() => void sendMessage(prompt)}
                    disabled={isSending}
                  >
                    {prompt}
                  </button>
                ))}
                <button
                  type="button"
                  className="concierge-prompt-chip concierge-prompt-chip--accent"
                  onClick={openBriefMode}
                >
                  Start a Project Brief
                </button>
              </div>

              {/* Composer */}
              <form className="concierge-composer" onSubmit={handleChatSubmit}>
                <label htmlFor="concierge-chat-input" className="concierge-sr-only">
                  Ask about Jeeva&apos;s projects, experience, or availability
                </label>
                <input
                  ref={inputRef}
                  id="concierge-chat-input"
                  type="text"
                  className="concierge-composer__input"
                  placeholder="Ask about SS-COLLECTION, GARUDA, stack, or hiring…"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleComposerKeyDown}
                  maxLength={600}
                />
                <button
                  type="submit"
                  className="concierge-composer__send"
                  disabled={!inputValue.trim() || isSending}
                  aria-label="Send message"
                >
                  <Send size={15} aria-hidden="true" />
                </button>
              </form>
            </>
          ) : (
            /* Body: 3-Step Guided Project Brief Mode */
            <div className="concierge-brief" data-lenis-prevent>
              {briefStep !== 'submitted' && (
                <div className="concierge-brief__progress" aria-label="Brief progress">
                  <span className="concierge-brief__step-label">
                    STEP 0{briefStep} / 03
                  </span>
                  <div className="concierge-brief__bars" aria-hidden="true">
                    {[1, 2, 3].map((step) => (
                      <span
                        key={step}
                        className={`concierge-brief__bar ${
                          briefStep >= step ? 'concierge-brief__bar--active' : ''
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {briefStep === 1 && (
                <div className="concierge-brief__stage">
                  <h2 className="concierge-brief__heading">
                    What are we <span className="serif-italic">building</span>?
                  </h2>
                  <p className="concierge-brief__sub">
                    Select the track closest to your project.
                  </p>

                  <div className="concierge-option-grid" role="group" aria-label="Project Type">
                    {PROJECT_TYPE_OPTIONS.map((option) => {
                      const selected = briefDraft.projectType === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={selected}
                          className={`concierge-option-card ${
                            selected ? 'concierge-option-card--selected' : ''
                          }`}
                          onClick={() =>
                            setBriefDraft((prev) => ({
                              ...prev,
                              projectType: option.value,
                            }))
                          }
                        >
                          <span className="concierge-option-card__title">
                            {option.value}
                          </span>
                          <span className="concierge-option-card__hint">
                            {option.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="concierge-brief__footer-nav">
                    <button
                      type="button"
                      className="concierge-nav-btn concierge-nav-btn--ghost"
                      onClick={() => setMode('chat')}
                    >
                      <ArrowLeft size={14} aria-hidden="true" />
                      <span>Chat</span>
                    </button>
                    <button
                      type="button"
                      className="concierge-nav-btn concierge-nav-btn--primary"
                      disabled={!briefDraft.projectType}
                      onClick={() => setBriefStep(2)}
                    >
                      <span>Next: Timeline</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {briefStep === 2 && (
                <div className="concierge-brief__stage">
                  <h2 className="concierge-brief__heading">
                    Target <span className="serif-italic">timeline</span>?
                  </h2>
                  <p className="concierge-brief__sub">
                    Scoped for: <strong>{briefDraft.projectType}</strong>
                  </p>

                  <div className="concierge-option-grid" role="group" aria-label="Target Timeline">
                    {TIMELINE_OPTIONS.map((option) => {
                      const selected = briefDraft.timeline === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={selected}
                          className={`concierge-option-card ${
                            selected ? 'concierge-option-card--selected' : ''
                          }`}
                          onClick={() =>
                            setBriefDraft((prev) => ({
                              ...prev,
                              timeline: option.value,
                            }))
                          }
                        >
                          <span className="concierge-option-card__title">
                            {option.value}
                          </span>
                          <span className="concierge-option-card__hint">
                            {option.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="concierge-brief__footer-nav">
                    <button
                      type="button"
                      className="concierge-nav-btn concierge-nav-btn--ghost"
                      onClick={() => setBriefStep(1)}
                    >
                      <ArrowLeft size={14} aria-hidden="true" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      className="concierge-nav-btn concierge-nav-btn--primary"
                      disabled={!briefDraft.timeline}
                      onClick={() => setBriefStep(3)}
                    >
                      <span>Next: Your Details</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {briefStep === 3 && (
                <form className="concierge-brief__stage" onSubmit={handleBriefSubmit}>
                  <h2 className="concierge-brief__heading">
                    Share your <span className="serif-italic">brief</span>
                  </h2>
                  <p className="concierge-brief__sub">
                    {briefDraft.projectType} · {briefDraft.timeline}
                  </p>

                  <div className="concierge-form-fields">
                    <div className="concierge-field">
                      <label htmlFor="brief-name">Your Name</label>
                      <input
                        id="brief-name"
                        type="text"
                        required
                        maxLength={100}
                        placeholder="e.g. Aarav Nair"
                        value={briefDraft.name}
                        onChange={(e) =>
                          setBriefDraft((prev) => ({ ...prev, name: e.target.value }))
                        }
                      />
                    </div>

                    <div className="concierge-field">
                      <label htmlFor="brief-contact">Email or Phone / WhatsApp</label>
                      <input
                        id="brief-contact"
                        type="text"
                        required
                        maxLength={140}
                        placeholder="e.g. you@company.com or +91 98..."
                        value={briefDraft.contact}
                        onChange={(e) =>
                          setBriefDraft((prev) => ({ ...prev, contact: e.target.value }))
                        }
                      />
                    </div>

                    <div className="concierge-field">
                      <label htmlFor="brief-details">Short Brief</label>
                      <textarea
                        id="brief-details"
                        required
                        rows={3}
                        maxLength={1500}
                        placeholder={`Describe the goals or features for your ${briefDraft.projectType.toLowerCase()} build…`}
                        value={briefDraft.details}
                        onChange={(e) =>
                          setBriefDraft((prev) => ({ ...prev, details: e.target.value }))
                        }
                      />
                    </div>

                    {/* Hidden honeypot field */}
                    <div className="concierge-honeypot" aria-hidden="true">
                      <label htmlFor="brief-website">Website</label>
                      <input
                        id="brief-website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={briefDraft.website}
                        onChange={(e) =>
                          setBriefDraft((prev) => ({ ...prev, website: e.target.value }))
                        }
                      />
                    </div>
                  </div>

                  {briefError && (
                    <p className="concierge-form-error" role="alert">
                      {briefError}
                    </p>
                  )}

                  <div className="concierge-brief__footer-nav">
                    <button
                      type="button"
                      className="concierge-nav-btn concierge-nav-btn--ghost"
                      onClick={() => setBriefStep(2)}
                      disabled={isSubmittingBrief}
                    >
                      <ArrowLeft size={14} aria-hidden="true" />
                      <span>Back</span>
                    </button>
                    <button
                      type="submit"
                      className="concierge-nav-btn concierge-nav-btn--primary"
                      disabled={isSubmittingBrief}
                    >
                      <span>{isSubmittingBrief ? 'Sending Brief…' : 'Submit Project Brief'}</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}

              {briefStep === 'submitted' && (
                <div className="concierge-brief__stage concierge-brief__done">
                  <div className="concierge-done__badge">
                    <CheckCircle2 size={18} aria-hidden="true" />
                    <span>BRIEF SCOPED</span>
                  </div>

                  <h2 className="concierge-brief__heading">
                    Ready for <span className="serif-italic">Jeeva</span>
                  </h2>
                  <p className="concierge-brief__sub">{briefDeliveryNote}</p>

                  <dl className="concierge-summary-box">
                    <div>
                      <dt>Type</dt>
                      <dd>{briefDraft.projectType}</dd>
                    </div>
                    <div>
                      <dt>Timeline</dt>
                      <dd>{briefDraft.timeline}</dd>
                    </div>
                    <div>
                      <dt>Contact</dt>
                      <dd>
                        {briefDraft.name} ({briefDraft.contact})
                      </dd>
                    </div>
                  </dl>

                  <a
                    href={whatsAppHref}
                    target="_blank"
                    rel="noreferrer"
                    className="concierge-whatsapp-hero"
                  >
                    <MessageCircle size={16} aria-hidden="true" />
                    <span>Send Scoped Brief on WhatsApp</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>

                  <div className="concierge-brief__footer-nav">
                    <button
                      type="button"
                      className="concierge-nav-btn concierge-nav-btn--ghost"
                      onClick={() => setMode('chat')}
                    >
                      Back to Chat
                    </button>
                    <button
                      type="button"
                      className="concierge-nav-btn concierge-nav-btn--ghost"
                      onClick={() => {
                        setBriefDraft({
                          projectType: '',
                          timeline: '',
                          name: '',
                          contact: '',
                          details: '',
                          website: '',
                        });
                        setBriefStep(1);
                      }}
                    >
                      New Brief
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Direct Mobile Hand-off Strip (Always available inside drawer) */}
          <footer className="concierge-handoff" aria-label="Direct contact hand-off">
            <a
              href={whatsAppHref}
              target="_blank"
              rel="noreferrer"
              className="concierge-handoff__btn concierge-handoff__btn--wa"
            >
              <MessageCircle size={13} aria-hidden="true" />
              <span>WhatsApp</span>
            </a>

            <a
              href={`tel:${PHONE_DISPLAY.replace(/\s+/g, '')}`}
              className="concierge-handoff__btn"
            >
              <Phone size={13} aria-hidden="true" />
              <span>{PHONE_DISPLAY}</span>
            </a>

            <a href={mailtoHref} className="concierge-handoff__btn" aria-label={`Email ${CONTACT_EMAIL}`}>
              <Mail size={13} aria-hidden="true" />
              <span className="concierge-handoff__email">{CONTACT_EMAIL}</span>
            </a>
          </footer>
        </section>
      )}
    </div>
  );
}
