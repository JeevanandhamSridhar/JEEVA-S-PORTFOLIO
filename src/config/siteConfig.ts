export interface SocialLink {
  id: 'email' | 'whatsapp' | 'call' | 'linkedin' | 'github';
  label: string;
  handle: string;
  href: string;
  external: boolean;
}

export interface NavItem {
  id: string;
  label: string;
  index: string;
  href: string;
}

export interface PracticePillar {
  index: string;
  title: string;
  summary: string;
}

export interface ExperienceEntry {
  role: string;
  organization: string;
  period: string;
  summaryPoints: string[];
}

const rawWhatsappEnv = (import.meta.env.VITE_WHATSAPP_NUMBER || '').trim();
const whatsappDigits =
  rawWhatsappEnv.replace(/[^\d]/g, '') || '919025864446';
const formattedPhone =
  whatsappDigits === '919025864446'
    ? '+91 9025864446'
    : `+${whatsappDigits}`;

export const siteConfig = {
  brand: {
    fullName: 'JEEVANANDHAM S',
    monogram: 'JEEVA',
    title: 'JEEVA — DIGITAL EXPERIENCES',
    roleLine:
      'Creative Developer building digital experiences at the intersection of design, technology and intelligence.',
    supportingStatement:
      'I turn ambitious ideas into interactive digital products.',
    locationLabel: 'JEEVANANDHAM S // CREATIVE DEVELOPER',
    foundationNotice:
      'Selected Builds — Full-Stack Products, Computer Vision & AI Systems.',
  },

  availability: {
    active: true,
    statement:
      import.meta.env.VITE_AVAILABILITY_STATUS ||
      'Open for Software Engineering roles, freelance builds & creative product collaborations.',
    responseNote: 'Direct response via email, WhatsApp, or LinkedIn.',
  },

  contact: {
    email: 'jeevasridhar80@gmail.com',
    phone: formattedPhone,
    whatsappNumber: whatsappDigits,
    whatsappUrl: `https://wa.me/${whatsappDigits}`,
    telUrl: `tel:+${whatsappDigits}`,
    linkedin: 'https://www.linkedin.com/in/jeevanandham-sridhar/',
    github: 'https://github.com/JeevanandhamSridhar',
    existingRepo: 'https://github.com/JeevanandhamSridhar/My_Portfolio',
  },

  socialLinks: [
    {
      id: 'email',
      label: 'Email',
      handle: 'jeevasridhar80@gmail.com',
      href: 'mailto:jeevasridhar80@gmail.com',
      external: false,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      handle: formattedPhone,
      href: `https://wa.me/${whatsappDigits}`,
      external: true,
    },
    {
      id: 'call',
      label: 'Call',
      handle: formattedPhone,
      href: `tel:+${whatsappDigits}`,
      external: false,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: '/in/jeevanandham-sridhar',
      href: 'https://www.linkedin.com/in/jeevanandham-sridhar/',
      external: true,
    },
    {
      id: 'github',
      label: 'GitHub',
      handle: '@JeevanandhamSridhar',
      href: 'https://github.com/JeevanandhamSridhar',
      external: true,
    },
  ] satisfies SocialLink[],

  navigation: [
    { id: 'home', label: 'Home', index: '01', href: '/#home' },
    { id: 'work', label: 'Work', index: '02', href: '/#work' },
    { id: 'about', label: 'About', index: '03', href: '/#about' },
    { id: 'playground', label: 'Playground', index: '04', href: '/#playground' },
    { id: 'contact', label: 'Contact', index: '05', href: '/#contact' },
  ] satisfies NavItem[],

  about: {
    portraits: {
      dark: '/images/jeeva-portrait-dark.jpg',
    },
    headline: 'Engineering interfaces with editorial clarity and real-time depth.',
    manifesto:
      'I am Jeevanandham S (Jeeva) — a creative developer and full-stack builder crafting web applications, computer vision pipelines, and AI-assisted digital products. Rather than treating visual direction and backend architecture as separate phases, I build them as one cohesive system.',
    secondaryBio:
      'From shipping a live e-commerce platform for my family’s business and tracking tools for startups to building YOLOv8 rescue vision and proctoring systems in college, I focus on turning complex technical problems into intuitive software.',
    pillars: [
      {
        index: '01',
        title: 'Creative Problem Solving',
        summary:
          'Translating real-world operational bottlenecks—from retail inventory to disaster reconnaissance—into practical software systems.',
      },
      {
        index: '02',
        title: 'AI & Computer Vision',
        summary:
          'Experience with YOLOv8, OpenCV, InsightFace, MediaPipe, and explainable ML pipelines bridged into responsive web interfaces.',
      },
      {
        index: '03',
        title: 'Modern Full-Stack Web',
        summary:
          'TypeScript, React, Vite, FastAPI, Python, PostgreSQL/Supabase, GSAP, and Three.js engineered for clarity and speed.',
      },
      {
        index: '04',
        title: 'Product & UI/UX Craft',
        summary:
          'Editorial hierarchy, purposeful scroll-driven storytelling, admin ergonomics, and accessible responsive layouts.',
      },
    ] satisfies PracticePillar[],
    experience: [
      {
        role: 'Freelance Full-Stack Developer',
        organization: 'SS-COLLECTION (E-Commerce & Live Admin CMS)',
        period: 'Oct 2025 – Dec 2025',
        summaryPoints: [
          'Built and deployed a full-stack storefront (ss-collection.in) and role-based admin dashboard for live content and catalog updates.',
          'Modeled a 3-level nested category architecture in Supabase (PostgreSQL) with real-time WebSocket synchronization.',
          'Added in-browser image cropping and automated product background removal via Python (rembg, Pillow).',
        ],
      },
      {
        role: 'Software Development Intern (Full-Time)',
        organization: 'Kittivaasal Technologies Pvt. Ltd., Chennai',
        period: 'Jun 2025 – Sep 2025',
        summaryPoints: [
          'Developed and tested Python backend modules for Eqot, a live B2C application, alongside senior engineering leadership.',
          'Contributed across requirement analysis, structured SDLC delivery, iterative testing, and peer code reviews.',
        ],
      },
    ] satisfies ExperienceEntry[],
  },
};
