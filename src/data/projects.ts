export type ProjectCategory =
  | 'Full-Stack & Freelance'
  | 'AI & Computer Vision'
  | 'Automation & SaaS'
  | 'College & Research';

export type ProjectStage = 'published' | 'in-development' | 'awaiting-specs';

export type InteractiveDemoKey = 'ss-collection' | 'garuda' | 'avoid';

export type CustomVisualKey = 'viktron' | 'insta-flow' | 'mvp-studioz';

export interface ProjectMedia {
  type: 'image' | 'video';
  src: string;
  alt: string;
  caption?: string;
}

export interface ProjectStoryStep {
  label: string;
  title: string;
  description: string;
}

export interface ProjectCaseStudy {
  introduction: string;
  problemAndObjective: string;
  conceptAndDirection: string;
  researchBasis?: string;
  designDecisions: string[];
  developmentProcess: string[];
  featureShowcase: {
    title: string;
    detail: string;
  }[];
}

export interface PortfolioProject {
  slug: string;
  index: string;
  title: string;
  shortDescription: string;
  category: ProjectCategory;
  yearOrPhase: string;
  stage: ProjectStage;
  stageBadge: string;
  featured: boolean;
  interactiveDemo?: InteractiveDemoKey;
  customVisual?: CustomVisualKey;
  storySteps?: ProjectStoryStep[];
  technologies: string[];
  coverMedia?: ProjectMedia;
  accentTone: string;
  previewUrl?: string;
  repositoryUrl?: string;
  narrative: string;
  gallery: ProjectMedia[];
  caseStudy: ProjectCaseStudy;
}

export const projects: PortfolioProject[] = [
  {
    slug: 'ss-collection',
    index: '01',
    title: 'SS-COLLECTION',
    shortDescription:
      'Full-stack e-commerce storefront and live admin CMS built for my parents’ shop—supporting real-time catalog updates, 3-level nested categories, and automated product photo prep.',
    category: 'Full-Stack & Freelance',
    yearOrPhase: 'OCT – DEC 2025 // FREELANCE & FAMILY BUSINESS',
    stage: 'published',
    stageBadge: 'Live Production',
    featured: true,
    interactiveDemo: 'ss-collection',
    coverMedia: {
      type: 'image',
      src: '/projects/ss-collection/cover.png',
      alt: 'SS-COLLECTION boutique e-commerce storefront showcase',
      caption: 'Live production storefront visual (ss-collection.in)',
    },
    storySteps: [
      {
        label: '01 / Storefront',
        title: 'Live Retail Experience (ss-collection.in)',
        description:
          'Responsive customer storefront engineered with React 18, Vite, Redux Toolkit, and Tailwind CSS, featuring smooth Framer Motion transitions and an adaptive boutique catalog.',
      },
      {
        label: '02 / Live Admin CMS',
        title: 'Real-Time Content & Inventory Control',
        description:
          'Role-based admin dashboard enabling my parents’ shop to modify products, pricing, banners, and 3-level nested categories live via Supabase PostgreSQL WebSocket sync.',
      },
      {
        label: '03 / Asset Pipeline',
        title: 'In-Browser Cropping & Python Image Prep',
        description:
          'Pairs an in-browser image cropper inside the admin dashboard with a Python (rembg, Pillow) background-removal script for consistent, studio-clean product cards.',
      },
    ],
    technologies: [
      'React 18',
      'Vite',
      'Redux Toolkit',
      'Tailwind CSS',
      'Supabase',
      'PostgreSQL',
      'Python (rembg, Pillow)',
    ],
    accentTone: '#D4AF37',
    previewUrl: 'https://www.ss-collection.in/',
    repositoryUrl: 'https://github.com/JeevanandhamSridhar/SS-COLLECTION',
    narrative:
      'End-to-end e-commerce platform built for my parents’ shop, pairing a fast customer storefront with an operational admin dashboard for live content management.',
    gallery: [
      {
        type: 'image',
        src: '/projects/ss-collection/cover.png',
        alt: 'SS-COLLECTION storefront hero artwork',
        caption: 'Storefront visual identity deployed on ss-collection.in',
      },
    ],
    caseStudy: {
      introduction:
        'SS-COLLECTION was built from the ground up as a real-world retail platform for my parents’ shop, deployed live at ss-collection.in.',
      problemAndObjective:
        'Non-technical store owners need to update seasonal products, categories, and storefront content quickly without touching code or waiting on developer edits.',
      conceptAndDirection:
        'Designed a clean dual-surface architecture: a refined storefront for shoppers and an intuitive, role-protected CMS dashboard where inventory and layout updates sync instantaneously.',
      designDecisions: [
        'Modeled a 3-level nested category hierarchy in Supabase PostgreSQL with real-time WebSocket updates.',
        'Built an in-browser image cropping workflow directly inside the admin dashboard to keep product ratios uniform.',
      ],
      developmentProcess: [
        'Implemented the storefront and admin interfaces with React 18, Vite, Redux Toolkit, and Tailwind CSS.',
        'Created a Python (rembg, Pillow) preprocessing script to automate product photo background removal prior to upload, and deployed the site on Vercel.',
      ],
      featureShowcase: [
        {
          title: 'Live Storefront & WebSocket Sync',
          detail:
            'Changes made in the admin dashboard reflect across catalog views via Supabase real-time channels.',
        },
        {
          title: 'Role-Based Admin CMS',
          detail:
            'Full CRUD control over products, 3-level nested categories, orders, and storefront content.',
        },
        {
          title: 'Automated Media Preparation',
          detail:
            'Browser-side cropping paired with Python background-removal scripts for consistent product cards.',
        },
      ],
    },
  },
  {
    slug: 'project-garuda',
    index: '02',
    title: 'PROJECT GARUDA',
    shortDescription:
      'College main project: UAV computer vision system powered by YOLOv8 and OpenCV to detect, count, and track stranded people across optical and thermal flood footage.',
    category: 'AI & Computer Vision',
    yearOrPhase: '2024 // COLLEGE MAIN PROJECT',
    stage: 'published',
    stageBadge: 'College Main Project',
    featured: true,
    interactiveDemo: 'garuda',
    coverMedia: {
      type: 'image',
      src: '/projects/garuda/detection-2.png',
      alt: 'PROJECT GARUDA YOLOv8 flood zone person detection output',
      caption: 'YOLOv8 UAV inference frame over flood disaster footage',
    },
    storySteps: [
      {
        label: '01 / Aerial Recon',
        title: 'Disaster Rescue & Optical Flood Assessment',
        description:
          'Processes real-world UAV disaster footage (Nepal Flood 2022) through OpenCV with dynamic frame scaling (`main2.py`) for rapid situational assessment over wide flood zones.',
      },
      {
        label: '02 / Thermal & YOLOv8',
        title: 'Optical + Thermal Stranded Personnel Detection',
        description:
          'Runs Ultralytics YOLOv8 (`yolov8s.pt`) inference and custom centroid ID tracking (`tracker.py`) across both optical and thermal drone video to locate stranded individuals in low visibility.',
      },
      {
        label: '03 / Ground Intel',
        title: 'System Architecture & Rescue Telemetry',
        description:
          'Combines persistent tracked IDs with COCO class filtering and coordinate overlays so rescue teams can estimate stranded headcounts and dispatch efficiently.',
      },
    ],
    technologies: [
      'Python',
      'YOLOv8 (Ultralytics)',
      'OpenCV',
      'NumPy',
      'Pandas',
      'Centroid Tracker',
    ],
    accentTone: '#E8FF5A',
    repositoryUrl: 'https://github.com/JeevanandhamSridhar/PROJECT_GARUDA',
    narrative:
      'An Unmanned Aerial Vehicle (UAV) computer vision system built as my college main project to assist disaster management teams in spotting stranded people from optical and thermal drone footage.',
    gallery: [
      {
        type: 'video',
        src: '/projects/garuda/flood.webm',
        alt: 'PROJECT GARUDA optical flood drone reconnaissance stream',
        caption: 'Optical UAV flood reconnaissance stream (Nepal Flood 2022)',
      },
      {
        type: 'video',
        src: '/projects/garuda/thermal.mp4',
        alt: 'PROJECT GARUDA thermal UAV detection feed',
        caption: 'Thermal aerial capture used for low-visibility detection',
      },
      {
        type: 'image',
        src: '/projects/garuda/detection-1.png',
        alt: 'YOLOv8 object detection screenshot 1',
        caption: 'YOLOv8 bounding-box detection output',
      },
      {
        type: 'image',
        src: '/projects/garuda/detection-2.png',
        alt: 'YOLOv8 object detection screenshot 2',
        caption: 'Multi-person flood zone detection & tracking frame',
      },
      {
        type: 'image',
        src: '/projects/garuda/system-diagram.png',
        alt: 'PROJECT GARUDA system architecture diagram',
        caption: 'System architecture diagram from project documentation',
      },
    ],
    caseStudy: {
      introduction:
        'PROJECT GARUDA applies real-time YOLOv8 object detection and centroid ID tracking to drone video streams captured over disaster and flood zones.',
      problemAndObjective:
        'During floods or wide-area disasters, manual scanning of drone footage delays rescue dispatch and increases the risk of missing stranded individuals in low-visibility regions.',
      conceptAndDirection:
        'Paired Ultralytics YOLOv8 (`yolov8s.pt`) with a lightweight Euclidean centroid tracker (`tracker.py`) so ground operators receive persistent target IDs and reliable headcounts.',
      researchBasis:
        'Grounded in the project’s base paper (`BASE PAPER 2023.pdf`) and full UML documentation (`GARUDA.pdf`, system, sequence, activity, class, and use-case diagrams) evaluating YOLO-based aerial human detection in flood scenarios.',
      designDecisions: [
        'Implemented frame-skipping (`count % 3`) and 50% frame scaling in `main2.py` to maintain smooth inference throughput on standard laptop hardware.',
        'Validated across both optical flood captures (`Nepal Flood 2022.webm`) and thermal UAV clips (`thermal shot - Trim.mp4`).',
      ],
      developmentProcess: [
        'Integrated Ultralytics YOLOv8 (`yolov8s.pt`) with OpenCV video pipelines and COCO class label filtering (`coco.txt`).',
        'Built a custom centroid distance tracker (`tracker.py`) to assign persistent IDs across consecutive video frames.',
      ],
      featureShowcase: [
        {
          title: 'Dual Optical & Thermal Support',
          detail:
            'Tested on optical flood drone streams and thermal aerial captures for low-visibility rescue assessment.',
        },
        {
          title: 'Persistent Target Tracking',
          detail:
            'Custom centroid tracker maintains object identity across frames to avoid duplicate counting.',
        },
      ],
    },
  },
  {
    slug: 'avoid-ai-proctoring',
    index: '03',
    title: 'AVOID',
    shortDescription:
      'College mini project: Multi-threaded AI exam proctoring engine combining MediaPipe FaceMesh 3D head-pose estimation, audio spike monitoring, and anomaly logging.',
    category: 'AI & Computer Vision',
    yearOrPhase: '2024 // COLLEGE MINI PROJECT',
    stage: 'published',
    stageBadge: 'College Mini Project',
    featured: true,
    interactiveDemo: 'avoid',
    coverMedia: {
      type: 'image',
      src: '/projects/avoid/cover.png',
      alt: 'AVOID AI vision-based online cheating detection interface backdrop',
      caption: 'AVOID proctoring system interface backdrop (bg.png)',
    },
    storySteps: [
      {
        label: '01 / Multi-Thread Core',
        title: 'Concurrent Vision & Audio Pipeline',
        description:
          'Spawns parallel threads in `main.py` (`head_pose.pose`, `audio.sound`, `detection.run_detection`) so visual landmarks, audio levels, and anomaly rules evaluate simultaneously.',
      },
      {
        label: '02 / MediaPipe FaceMesh',
        title: '3D PnP Head Pose & Gaze Vectoring',
        description:
          'Uses MediaPipe FaceMesh (`FACEMESH_TESSELATION`) and 6 facial keypoint landmarks (`[33, 263, 1, 61, 291, 199]`) to calculate real-time X/Y yaw and pitch deviations.',
      },
      {
        label: '03 / Multimodal Scoring',
        title: 'Audio Spikes, Devices & Session Graphs',
        description:
          'Fuses ambient microphone amplitude (`sounddevice` in `audio.py`), unauthorized object/person triggers (`detection.py`), and timeline plotting (`graph.py`) into the desktop UI.',
      },
    ],
    technologies: [
      'Python',
      'OpenCV',
      'MediaPipe FaceMesh',
      'NumPy',
      'SoundDevice',
      'Multi-Threading',
    ],
    accentTone: '#E8FF5A',
    repositoryUrl: 'https://github.com/JeevanandhamSridhar/AVOID',
    narrative:
      'AI Vision-based Online Cheating Interception and Detection (AVOID)—a multi-threaded Python computer vision and audio proctoring system built as my college mini project.',
    gallery: [
      {
        type: 'image',
        src: '/projects/avoid/cover.png',
        alt: 'AVOID visual backdrop',
        caption: 'AVOID desktop monitor backdrop (`bg.png`)',
      },
    ],
    caseStudy: {
      introduction:
        'AVOID addresses integrity challenges in remote online assessments by analyzing webcam video and microphone audio simultaneously.',
      problemAndObjective:
        'Manual proctoring across remote assessments cannot easily catch rapid off-screen glances, ambient whispers, or secondary individuals entering the room.',
      conceptAndDirection:
        'Architected a multi-threaded Python pipeline (`main.py`) where `head_pose.py`, `audio.py`, and `detection.py` run concurrently and report into `graph.py` and `ui.py`.',
      researchBasis:
        'Documented in `MINI-3.pdf` and `proj_desc.txt`, applying PnP perspective projection over MediaPipe FaceMesh facial tessellation landmarks alongside RMS audio thresholding.',
      designDecisions: [
        'Mapped 6 stable 2D/3D facial landmarks (`[33, 263, 1, 61, 291, 199]`) via OpenCV `solvePnP` to classify X-axis and Y-axis head turns accurately.',
        'Isolated audio monitoring, head-pose tracking, and timeline plotting into separate modules for clean concurrent execution.',
      ],
      developmentProcess: [
        'Implemented real-time webcam tessellation rendering with MediaPipe FaceMesh and OpenCV.',
        'Added `sounddevice` volume-norm tracking and a desktop status window (`window.py`, `ui.py`).',
      ],
      featureShowcase: [
        {
          title: 'MediaPipe FaceMesh Head Pose',
          detail:
            'Tracks 3D facial orientation in real time to flag sustained off-screen looking.',
        },
        {
          title: 'Multi-Threaded Audio & Anomaly Graph',
          detail:
            'Logs concurrent microphone spikes and cheat probability timelines across the session.',
        },
      ],
    },
  },
  {
    slug: 'cloud-face-attendance',
    index: '04',
    title: 'Cloud-Based Smart Attendance System',
    shortDescription:
      'College project built with students: Privacy-first FastAPI + React + InsightFace ArcFace & MediaPipe FaceMesh attendance platform with continuous presence validation and pgvector.',
    category: 'College & Research',
    yearOrPhase: '2026 // COLLEGE COLLABORATION',
    stage: 'published',
    stageBadge: 'College Collaboration',
    featured: true,
    coverMedia: {
      type: 'image',
      src: '/projects/attendance/scanner-hud.png',
      alt: 'Classroom Live Scanner HUD showing facial recognition checkpoints',
      caption: 'Classroom Live Scanner HUD (`05_classroom_scanner_hud.png`)',
    },
    storySteps: [],
    technologies: [
      'Python 3.11',
      'FastAPI',
      'React 18',
      'InsightFace ArcFace',
      'MediaPipe FaceMesh',
      'PostgreSQL pgvector',
    ],
    accentTone: '#E8FF5A',
    repositoryUrl:
      'https://github.com/JeevanandhamSridhar/Cloud--Based-Attendance-System-using-face-recognition',
    narrative:
      'A college project I helped students architect and build—combining ArcFace 512-d vector matching, MediaPipe FaceMesh liveness checks, continuous presence validation, and a React analytics dashboard.',
    gallery: [
      {
        type: 'image',
        src: '/projects/attendance/scanner-hud.png',
        alt: 'Classroom scanner HUD interface',
        caption: 'Classroom Live Scanner HUD',
      },
      {
        type: 'image',
        src: '/projects/attendance/dashboard.png',
        alt: 'Faculty attendance dashboard',
        caption: 'Faculty Analytics Dashboard',
      },
      {
        type: 'image',
        src: '/projects/attendance/enrollment.png',
        alt: '5-shot face enrollment modal',
        caption: '5-Shot Biometric Enrollment Flow',
      },
      {
        type: 'image',
        src: '/projects/attendance/reports.png',
        alt: 'Attendance reports and review screen',
        caption: 'Session Reports & Presence Review',
      },
    ],
    caseStudy: {
      introduction:
        'Built alongside college students as a final-year B.Sc Computer Science project focusing on reliable, privacy-conscious facial recognition attendance.',
      problemAndObjective:
        'Single-frame morning check-ins fail to catch proxy spoofing or early departures during long lectures.',
      conceptAndDirection:
        'Implemented Continuous Presence Validation checkpoints paired with ArcFace embeddings in PostgreSQL `pgvector` and MediaPipe FaceMesh liveness detection.',
      researchBasis:
        'Inspired by AttenFace (Rao et al., IEEE CICT 2022): calculates Presence Score % = (Successful Checkpoints / Total Session Checkpoints) × 100%, enforcing zero raw biometric image retention.',
      designDecisions: [
        'Decoupled FastAPI computer vision endpoints from the React 18 + Vite faculty dashboard.',
        'Stored 512-d ArcFace embeddings directly in PostgreSQL `pgvector` instead of flat files, supporting fast cosine similarity queries.',
      ],
      developmentProcess: [
        'Built 5-shot student enrollment, live classroom scanner HUD, session scheduler, and automated `pytest` suites.',
      ],
      featureShowcase: [
        {
          title: 'Continuous Presence Score %',
          detail:
            'Evaluates periodic lecture checkpoints (≥75% Present, 50–74% Partial, <50% Absent).',
        },
        {
          title: 'Zero-Raw-Biometric Storage',
          detail:
            'Stores mathematical embeddings in `pgvector` with MediaPipe FaceMesh anti-spoof liveness.',
        },
      ],
    },
  },
  {
    slug: 'ai-phishing-detection',
    index: '05',
    title: 'AI Phishing Detection & Risk Analysis',
    shortDescription:
      'College capstone project (assisted): Local-first FastAPI + React defensive cybersecurity platform combining explainable SHAP/LIME phishing triage with stylometric AI-authorship analysis.',
    category: 'College & Research',
    yearOrPhase: '2026 // COLLEGE CAPSTONE',
    stage: 'published',
    stageBadge: 'College Capstone',
    featured: true,
    coverMedia: {
      type: 'image',
      src: '/projects/phishing/xai-waterfall.png',
      alt: 'Explainable AI SHAP attribution waterfall chart inside phishing risk analyzer',
      caption: 'XAI Attribution Waterfall (`07_xai_attribution_waterfall.png`)',
    },
    technologies: [
      'Python 3.11',
      'FastAPI',
      'React 18',
      'SHAP & LIME XAI',
      'Tfidf + LogisticRegression',
      'Stylometry',
    ],
    accentTone: '#E8FF5A',
    repositoryUrl:
      'https://github.com/JeevanandhamSridhar/AI-Based-Phishing-Email-Detection-and-Explainable-Risk-Analysis-System',
    narrative:
      'A local-first defensive cybersecurity capstone project I helped students build—pairing multi-signal phishing risk scoring with analytical SHAP explanations, stylometric AI-authorship checks, and adversarial evasion testing.',
    gallery: [
      {
        type: 'image',
        src: '/projects/phishing/triage-radar.png',
        alt: 'Triage radar scan progress view',
        caption: 'Triage Radar Scan Progress',
      },
      {
        type: 'image',
        src: '/projects/phishing/incident-overview.png',
        alt: 'Incident report overview screen',
        caption: 'Incident Risk Overview',
      },
      {
        type: 'image',
        src: '/projects/phishing/xai-waterfall.png',
        alt: 'XAI attribution waterfall UI',
        caption: 'SHAP Token Attribution Waterfall',
      },
      {
        type: 'image',
        src: '/projects/phishing/forensic-xai.png',
        alt: 'Forensic in-body XAI highlight screen',
        caption: 'Forensic In-Body XAI Highlighting',
      },
      {
        type: 'image',
        src: '/projects/phishing/architecture.png',
        alt: 'End-to-end system architecture figure',
        caption: 'End-to-End Architecture Diagram',
      },
    ],
    caseStudy: {
      introduction:
        'A final-year B.Sc Computer Science capstone engineered to run completely locally at zero software cost while delivering transparent email phishing triage.',
      problemAndObjective:
        'Black-box phishing detectors rarely explain why an email was flagged, and modern phishing campaigns increasingly rely on LLM-generated social engineering text.',
      conceptAndDirection:
        'Synthesized static email header/URL forensics, TF-IDF + LogisticRegression risk scoring, exact SHAP `LinearExplainer` attributions, and stylometric AI-authorship indicators in one React + FastAPI workspace.',
      researchBasis:
        'Contextualized against contemporary XAI literature including EXPLICATE (Lim et al., 2025, arXiv:2503.20796), pairing exact analytical Shapley token attributions (φ_j) with honest reporting of adversarial evasion limits.',
      designDecisions: [
        'Kept inference 100% local-first (`Rs. 0` external API dependency) so sensitive emails never leave the machine.',
        'Used `shap.LinearExplainer` over regularized TF-IDF (10k 1–2 gram features) for deterministic, exact token-level explanations.',
      ],
      developmentProcess: [
        'Built modular FastAPI forensics, React triage radar UI, XAI waterfall charts, investigation ledger, and research telemetry docs.',
      ],
      featureShowcase: [
        {
          title: 'SHAP Attribution Waterfall',
          detail:
            'Visualizes positive and negative token contributions driving each phishing classification.',
        },
        {
          title: 'AI-Authorship & Adversarial Eval',
          detail:
            'Evaluates stylometric LLM-authorship cues and documents self-directed evasion boundaries.',
        },
      ],
    },
  },
  {
    slug: 'viktron-tracker',
    index: '06',
    title: 'Viktron Tracker',
    shortDescription:
      'Freelance application built for a startup to track daily team logins, active sessions, and ongoing work monitoring in one structured workspace.',
    category: 'Full-Stack & Freelance',
    yearOrPhase: '2026 // FREELANCE STARTUP BUILD',
    stage: 'published',
    stageBadge: 'Freelance Build',
    featured: false,
    customVisual: 'viktron',
    technologies: ['Web Application', 'Login Tracking', 'Work Monitoring', 'Dashboard UI'],
    accentTone: '#E8FF5A',
    repositoryUrl: 'https://github.com/JeevanandhamSridhar/Viktron-Tracker',
    narrative:
      'A freelance operational tracking application created for a startup to monitor daily employee logins and day-to-day work logs cleanly.',
    gallery: [],
    caseStudy: {
      introduction:
        'Viktron Tracker was built as a freelance project for a startup looking for lightweight visibility into daily team logins and work progress.',
      problemAndObjective:
        'Early-stage remote or hybrid teams often lose clarity over daily check-ins and task continuity without a dedicated lightweight tracker.',
      conceptAndDirection:
        'Focused on fast check-in ergonomics and clear daily activity logs without bloated enterprise PM overhead.',
      designDecisions: [
        'Prioritized immediate login timestamp capture and clean work-monitoring views for team leads.',
      ],
      developmentProcess: [
        'Scoped directly around the startup’s daily operational check-in and monitoring requirements.',
      ],
      featureShowcase: [
        {
          title: 'Daily Login Logs',
          detail:
            'Captures structured check-in and session records for team members.',
        },
        {
          title: 'Work Activity Monitoring',
          detail:
            'Provides clear visibility into active tasks and daily work status.',
        },
      ],
    },
  },
  {
    slug: 'insta-flow',
    index: '07',
    title: 'Insta_Flow',
    shortDescription:
      'Building in progress: ManyChat-style Instagram automation platform for rule-based auto-DM sequences and comment-triggered engagement workflows.',
    category: 'Automation & SaaS',
    yearOrPhase: '2026 // BUILDING IN PROGRESS',
    stage: 'in-development',
    stageBadge: 'In Progress',
    featured: false,
    customVisual: 'insta-flow',
    technologies: ['TypeScript', 'Automation Engine', 'Auto-DM Flows', 'Comment Triggers'],
    accentTone: '#E8FF5A',
    repositoryUrl: 'https://github.com/JeevanandhamSridhar/Insta_Flow',
    narrative:
      'An active build exploring automated Instagram messaging workflows—enabling creators and businesses to trigger instant DMs from post comments and keyword rules.',
    gallery: [],
    caseStudy: {
      introduction:
        'Insta_Flow is an in-progress automation tool modeled around conversational triggers like ManyChat for Instagram auto-DM and auto-comment workflows.',
      problemAndObjective:
        'Creators and small brands manually replying to hundreds of comment inquiries miss leads and spend hours repeating links. Automated trigger rules solve this delay.',
      conceptAndDirection:
        'Designing a clear trigger-to-action flow builder where comment keywords map cleanly to structured DM sequences and rate-safe delivery.',
      designDecisions: [
        'Keeping workflow rules transparent and modular so trigger conditions, delays, and message templates stay easy to audit.',
      ],
      developmentProcess: [
        'Currently in active development—iterating on the automation engine, webhook/event handling, and campaign builder UI.',
      ],
      featureShowcase: [
        {
          title: 'Comment-to-DM Automation (WIP)',
          detail:
            'Maps keyword comments on posts or reels directly to automated direct-message replies.',
        },
        {
          title: 'Auto-Commenting Rules (WIP)',
          detail:
            'Supports structured reply templates and workflow triggers currently under development.',
        },
      ],
    },
  },
  {
    slug: 'mvp-studioz',
    index: '08',
    title: 'MVP STUDIOZ',
    shortDescription:
      'Freelance studio website currently built with placeholder free materials while awaiting finalized branding, copy, and project specifications from the client.',
    category: 'Full-Stack & Freelance',
    yearOrPhase: '2026 // AWAITING CLIENT SPECS',
    stage: 'awaiting-specs',
    stageBadge: 'Awaiting Client Specs',
    featured: false,
    customVisual: 'mvp-studioz',
    technologies: ['React', 'Responsive Layout', 'Component Architecture'],
    accentTone: '#9B9A94',
    repositoryUrl: 'https://github.com/JeevanandhamSridhar/MVP-STUDIOZ',
    narrative:
      'An early-stage freelance studio build intentionally marked as in-discovery—using temporary free assets as a structural prototype until client requirements are finalized.',
    gallery: [],
    caseStudy: {
      introduction:
        'MVP STUDIOZ is an in-progress freelance project currently at the structural prototype stage.',
      problemAndObjective:
        'Establishing an initial interactive layout shell early so the client can review visual pacing before supplying finalized content and feature requirements.',
      conceptAndDirection:
        'Using clean modular sections and free placeholder assets as a stepping stone toward the final client-specific build.',
      designDecisions: [
        'Kept layout sections decoupled so client copy, real imagery, and brand tokens can be swapped cleanly once approved.',
      ],
      developmentProcess: [
        'Paused at prototype baseline pending formal client requirements and asset handoff.',
      ],
      featureShowcase: [
        {
          title: 'Prototype Foundation',
          detail:
            'Initial responsive layout scaffold prepared for real client content integration.',
        },
      ],
    },
  },
];

export const projectCategories: Array<'All' | ProjectCategory> = [
  'All',
  'Full-Stack & Freelance',
  'AI & Computer Vision',
  'Automation & SaaS',
  'College & Research',
];

export function getProjectBySlug(slug: string): PortfolioProject | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getAdjacentProjects(slug: string): {
  next: PortfolioProject;
  previous: PortfolioProject;
} {
  const currentIndex = projects.findIndex((project) => project.slug === slug);
  if (currentIndex === -1) {
    return { next: projects[0], previous: projects[projects.length - 1] };
  }
  const nextIndex = (currentIndex + 1) % projects.length;
  const prevIndex = (currentIndex - 1 + projects.length) % projects.length;
  return {
    next: projects[nextIndex],
    previous: projects[prevIndex],
  };
}
