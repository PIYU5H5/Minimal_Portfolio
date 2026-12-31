import { Globe, Layers, Workflow } from 'lucide-react';
import type {
  CapabilityGroup,
  Chapter,
  IdentityFacet,
  JourneyRow,
  PlaygroundLetter,
  Project,
  Recognition,
  ServiceItem,
  SketchbookCard,
  StudioNotification,
  TrustStat,
} from '../types/portfolio';

export const OWNER_EMAIL = 'piyushjadhavyt@gmail.com';

export const IDENTITY_FACETS: IdentityFacet[] = [
  {
    id: 'builder',
    label: 'product builder',
    color: '#C96F4B',
    softBg: 'rgba(201, 111, 75, 0.12)',
    note: 'Turning messy ideas into calm, fast websites & apps.',
  },
  {
    id: 'automator',
    label: 'workflow automator',
    color: '#4D7C5F',
    softBg: 'rgba(77, 124, 95, 0.12)',
    note: 'Giving teams back 40+ hours every week from repetitive busywork.',
  },
  {
    id: 'finalist',
    label: 'hackathon finalist',
    color: '#5B6C8F',
    softBg: 'rgba(91, 108, 143, 0.12)',
    note: 'Global finalist in San Francisco — shipping big ideas under pressure.',
  },
  {
    id: 'thinker',
    label: 'visual thinker',
    color: '#B5833B',
    softBg: 'rgba(181, 131, 59, 0.13)',
    note: 'Obsessed with clean typography, smooth motion, and human details.',
  },
];

export const STUDIO_NOTIFICATIONS: StudioNotification[] = [
  {
    id: 'elvion',
    time: '09:00',
    title: 'Elvion Portal',
    body: '500+ attendees registered smoothly with zero downtime.',
    impact: '100% Launch Uptime · <45ms Global Edge',
    accent: '#C96F4B',
  },
  {
    id: 'automation',
    time: '11:30',
    title: 'Automation Pipeline',
    body: '42 hrs of manual outreach & CRM sync handled automatically.',
    impact: '+300% Throughput · <0.2% Failures',
    accent: '#4D7C5F',
  },
  {
    id: 'leadlens',
    time: '14:15',
    title: 'LeadLens Dashboard',
    body: 'Sales team call activity & qualification synced in real time.',
    impact: 'Enterprise Clarity · Live Telemetry',
    accent: '#5B6C8F',
  },
  {
    id: 'weblaunch',
    time: '16:40',
    title: 'AI Web Launch',
    body: 'Brand websites & 3D showcases shipped 70% faster.',
    impact: '5 Live Shipped Sites · Gallery Polish',
    accent: '#B5833B',
  },
];

export const TRUST_STATS: TrustStat[] = [
  { target: 500, suffix: '+', label: 'Event Attendees Hosted' },
  { target: 40, suffix: '+ hrs', label: 'Saved Weekly via Automation' },
  { target: 70, prefix: '~', suffix: '%', label: 'Faster Web Delivery' },
  { target: 3, suffix: '×', label: 'Hackathon Finalist' },
];

export const CHAPTERS: Chapter[] = [
  { id: 'cover', num: '00', short: 'Cover', title: 'Sunlit Cover' },
  { id: 'work', num: '01', short: 'Work', title: 'Selected Work' },
  { id: 'craft', num: '02', short: 'Feel', title: 'How It Feels' },
  { id: 'playground', num: '03', short: 'Play', title: 'Playground' },
  { id: 'journey', num: '04', short: 'Journey', title: 'Journey & Honors' },
  { id: 'contact', num: '05', short: 'Say Hi', title: 'Start a Project' },
];

export const PROJECTS: Project[] = [
  {
    id: 'elvion',
    index: '01',
    title: 'Elvion Hackathon Official Platform',
    category: 'Platforms & Apps',
    badge: '500+ Registrations',
    accent: '#C96F4B',
    period: 'Aug 2025 – Present · TECH Club President & Co-Builder',
    oneLiner:
      'Flagship inter-college event hub handling 500+ participant registrations smoothly with zero downtime.',
    problem:
      'Sinhgad TECH Club needed a calm, high-capacity home to announce problem statements, onboard 500+ student participants, and share live schedules without crashing during peak registration.',
    solution:
      'Co-built and deployed the official Elvion hackathon portal with effortless team onboarding, live schedule updates, and an edge-cached global layout.',
    impact:
      'Successfully handled 500+ participant registrations with 100% launch uptime, <45ms global latency, and served as the live hub for industry sponsors.',
    metrics: [
      { value: '500+', label: 'Registered' },
      { value: '100%', label: 'Launch SLA' },
      { value: '<45ms', label: 'Edge Latency' },
    ],
    liveUrl: 'https://elvion26.vercel.app/',
    stack: ['Next.js', 'React 19', 'TypeScript', 'Tailwind CSS', 'Supabase'],
    architecture:
      'Participant Portal (Next.js App Router, CLS < 0.05) → Vercel Edge Network (HTTP/3 QUIC, SSG) → Next.js Server Actions (Zod) → Supabase Auth & RLS → PostgreSQL 15.',
    artwork: 'elvion',
  },
  {
    id: 'ai-websites',
    index: '02',
    title: 'AI-Assisted Websites & 3D Showcases',
    category: 'Websites & Brands',
    badge: '5 Live Sites · ~70% Faster',
    accent: '#B5833B',
    period: 'Nov 2024 – Mar 2026',
    oneLiner:
      'Tailored digital experiences across 3D showcases, e-commerce, SaaS, and portfolios — shipped 70% faster.',
    problem:
      'Founders and creative teams often wait months for a website that feels bespoke, fast, and thoughtfully crafted across every device.',
    solution:
      'Engineered full-stack client architectures, interactive 3D showcases, and brand platforms using modular design tokens and AI-assisted workflows.',
    impact:
      'Compressed standard delivery cycles by ~70% while shipping 5 production-ready live websites across portfolios, e-commerce, SaaS, and 3D.',
    metrics: [
      { value: '5', label: 'Live Websites' },
      { value: '~70%', label: 'Faster Launch' },
      { value: '100%', label: 'Responsive' },
    ],
    showcaseSites: [
      {
        name: 'Porsche 911 3D Experience',
        desc: 'Interactive 3D automotive showroom',
        url: 'https://porsche9113dwebsite.vercel.app/',
      },
      {
        name: 'Lushio',
        desc: 'Refined brand & e-commerce storefront',
        url: 'https://lushio.vercel.app/',
      },
      {
        name: 'LeadLens',
        desc: 'Enterprise sales intelligence web app',
        url: 'https://leadlens.in/',
      },
      {
        name: 'Sample Portfolio',
        desc: 'Minimal editorial creative showcase',
        url: 'https://sampleportfolio-roan.vercel.app/',
      },
      {
        name: 'Portfolio Archive',
        desc: 'Previous live interactive portfolio',
        url: 'https://piyu5h.vercel.app/#/home',
      },
    ],
    stack: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Zustand', 'Cursor & Lovable'],
    architecture:
      'Modular design tokens, type-safe component libraries, smooth 3D/canvas scenes, and edge-optimized deployments on Vercel.',
    artwork: 'websites',
  },
  {
    id: 'automation',
    index: '03',
    title: 'Enterprise AI & Automation Pipelines',
    category: 'AI & Automation',
    badge: '40+ hrs/wk Saved',
    accent: '#4D7C5F',
    period: 'Aug 2024 – Dec 2024',
    oneLiner:
      'Quiet background systems saving teams 40+ hours every week and scaling data throughput by 300%.',
    problem:
      'Repetitive outbound operations, unstructured lead scraping, and manual CRM synchronization consumed entire workweeks of manual effort.',
    solution:
      'Designed self-healing automated workflows with n8n, OpenAI API, Apify, and Gmail API that gather, qualify, and sync validated leads automatically.',
    impact:
      'Automated 40+ hours/week of manual operations, scaled end-to-end throughput by +300%, and maintained <0.2% failure rates.',
    metrics: [
      { value: '40+ hrs', label: 'Saved Weekly' },
      { value: '+300%', label: 'Throughput' },
      { value: '<0.2%', label: 'Failure Rate' },
    ],
    demoLinks: [
      { name: 'n8n AI Workflow Demo #1', url: 'https://lnkd.in/p/d3sWCJ7Q' },
      { name: 'Autonomous Pipeline Demo #2', url: 'https://lnkd.in/p/dx5WFkuT' },
      { name: 'Data Extraction & Sync #3', url: 'https://lnkd.in/p/dJz-Bs5a' },
      { name: 'Enterprise Integration #4', url: 'https://lnkd.in/p/dRk2KSVt' },
    ],
    stack: ['n8n', 'OpenAI GPT-4o API', 'Gmail API', 'Apify', 'Node.js', 'Webhooks'],
    architecture:
      'Apify Crawlers & Gmail Webhooks → Self-Hosted n8n (Docker, exponential backoff) → OpenAI GPT-4o JSON Schema (~40% token savings) → Deduplicated CRM Dispatch.',
    artwork: 'automation',
  },
  {
    id: 'admission',
    index: '04',
    title: 'Student Admission Management System',
    category: 'Platforms & Apps',
    badge: '<180ms Response',
    accent: '#5B6C8F',
    period: 'May 2026 – Jul 2026',
    oneLiner:
      'Calm, high-throughput admission portal serving 500+ simultaneous student applications seamlessly.',
    problem:
      'Legacy university admission portals froze and timed out during peak enrollment windows under concurrent traffic bursts.',
    solution:
      'Architected a fault-tolerant portal with smart distributed caching to offload repetitive reads and queue concurrent student profile submissions.',
    impact:
      'Eliminated ~60% of redundant database load via Redis caching, serving 500+ simultaneous applications with <180ms P95 response latency.',
    metrics: [
      { value: '500+', label: 'Concurrent Users' },
      { value: '<180ms', label: 'P95 Latency' },
      { value: '~60%', label: 'DB Load Offload' },
    ],
    stack: ['Next.js', 'Prisma ORM', 'Redis', 'PostgreSQL 15', 'TypeScript', 'Tailwind CSS'],
    architecture:
      'Next.js Portal (auto-save, WCAG) → API Gateway (Zod, rate-limiting) → Redis Distributed Cache (RESP <2ms, TTL, mutex locks) → PostgreSQL 15 + Prisma ACID.',
    artwork: 'admission',
  },
  {
    id: 'leadlens',
    index: '05',
    title: 'Lead Lens (Shoption)',
    category: 'Platforms & Apps',
    badge: 'Enterprise SDE',
    accent: '#5B6C8F',
    period: '2026 – Present',
    oneLiner:
      'Real-time sales & agent performance dashboard with auto-dialing integrations and live lead qualification.',
    problem:
      'Enterprise sales teams needed unified visibility over call activities, conversion funnels, and agent efficiency without cluttered tables.',
    solution:
      'Contributed to the core frontend and service integration layer, crafting modular dashboards for call telemetry, auto-dialing, and live qualification.',
    impact:
      'Delivered clean, responsive operational views built for everyday enterprise speed and clarity.',
    metrics: [
      { value: 'Live', label: 'Call Telemetry' },
      { value: 'Modular', label: 'Agent Views' },
      { value: 'Shoption', label: 'Enterprise Scale' },
    ],
    liveUrl: 'https://leadlens.in/',
    stack: ['Next.js', 'React', 'TypeScript', 'Fast APIs / REST', 'Tailwind CSS'],
    architecture:
      'High-concurrency frontend integration layer with real-time conversion analytics and auto-dialer workflows. Private organization repo.',
    artwork: 'leadlens',
  },
  {
    id: 'neptuneroute',
    index: '06',
    title: 'NeptuneRoute (Ocean Route Master)',
    category: 'Platforms & Apps',
    badge: '50+ Global Ports',
    accent: '#4D7C5F',
    period: '2024 · Smart India Hackathon',
    oneLiner:
      'Interactive maritime route planner comparing sea corridors across 50+ global ports and 6 vessel classes.',
    problem:
      'Evaluating international shipping corridors and fuel burn is usually locked inside closed proprietary maritime software.',
    solution:
      'Built an interactive Smart India Hackathon prototype with async port lookup across 50+ hubs and side-by-side optimized vs. great-circle sea tracks.',
    impact:
      'Rendered live route comparisons with distance, duration, and fuel-burn telemetry for national technical evaluation.',
    metrics: [
      { value: '50+', label: 'Global Hubs' },
      { value: '6', label: 'Vessel Classes' },
      { value: 'SIH', label: 'National Eval' },
    ],
    githubUrl: 'https://github.com/PIYU5H5/ocean-route-master',
    stack: ['Next.js 14', 'TypeScript', 'Tailwind CSS', 'Leaflet', 'SeaRoutes API'],
    architecture:
      'Leaflet GeoMap → Next.js Spatial Gateway (caching & fallback coords) → SeaRoutes Marine Engine (bathymetry, Suez/Panama) → Vessel Burn & ETA Calculator.',
    artwork: 'neptune',
  },
  {
    id: 'neuralnet',
    index: '07',
    title: 'Neural Network from Scratch',
    category: 'AI & Automation',
    badge: '85.4% Accuracy',
    accent: '#B5833B',
    period: 'Oct 2024 – Jan 2025',
    oneLiner:
      'Pure mathematical deep learning built from first principles — 85.4% MNIST accuracy with zero ML libraries.',
    problem:
      'High-level machine learning libraries obscure the underlying gradient dynamics and matrix math behind how neural networks learn.',
    solution:
      'Hand-coded a vectorized multi-layer perceptron strictly in Python and NumPy, deriving forward propagation, backpropagation, and gradient descent by hand.',
    impact:
      'Benchmarked on MNIST handwritten digits, reaching 85.4% test accuracy with 0 external machine learning frameworks.',
    metrics: [
      { value: '85.4%', label: 'Test Accuracy' },
      { value: '0', label: 'ML Libraries' },
      { value: '100%', label: 'Matrix Math' },
    ],
    githubUrl: 'https://github.com/PIYU5H5/Neural-Network',
    stack: ['Python', 'NumPy', 'Linear Algebra', 'Calculus'],
    architecture:
      'MNIST Vectorizer (784×m) → Dense Hidden (He init, ReLU) → Numerically Stable Softmax → Categorical Cross-Entropy → Vectorized Backprop & SGD/Adam.',
    artwork: 'neural',
  },
  {
    id: 'truthteller',
    index: '08',
    title: 'Truth-Teller Media Authenticity Detector',
    category: 'AI & Automation',
    badge: 'Active Prototype',
    accent: '#C96F4B',
    period: '2026',
    oneLiner:
      'Multimodal AI prototype checking whether photos and media are authentic or synthetically altered.',
    problem:
      'As generative media grows harder to judge by eye, everyday people and teams need a clear way to verify media provenance.',
    solution:
      'Building a verification harness combining client EXIF metadata forensics with Google Gemini multimodal inspection for clear authenticity scores.',
    impact:
      'Active research prototype delivering real-time 0–100% tamper probability indicators.',
    metrics: [
      { value: '0–100%', label: 'Tamper Score' },
      { value: 'EXIF', label: 'Forensics' },
      { value: 'Gemini', label: 'Multimodal AI' },
    ],
    githubUrl: 'https://github.com/PIYU5H5/truth-teller',
    stack: ['Vite', 'React', 'TypeScript', 'Google Gemini 1.5 Pro', 'Supabase Edge Functions'],
    architecture:
      'Forensic Uploader (SHA-256, EXIF) → Supabase Edge Functions (Deno anomaly check) → Google Gemini 1.5 Pro Vision → Probability Scorer.',
    artwork: 'truthteller',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'websites',
    icon: Globe,
    accent: '#C96F4B',
    title: 'Websites & Interactive Brand Experiences',
    short: 'Landing pages, portfolios, 3D showcases, and storefronts that feel unmistakably yours.',
    timeline: '1 – 3 weeks',
    idealFor: 'Founders, studios, creative brands, and product launches.',
    deliverables: [
      'Bespoke visual direction & responsive design',
      'Silky Framer Motion & interactive 3D/canvas polish',
      'Sub-second load speeds & SEO readiness',
      'Zero-drama deployment & simple handoff',
    ],
  },
  {
    id: 'webapps',
    icon: Layers,
    accent: '#5B6C8F',
    title: 'Custom Web Apps & Dashboards',
    short: 'Client portals, SaaS MVPs, and high-traffic event platforms built to stay calm under pressure.',
    timeline: '2 – 6 weeks',
    idealFor: 'Startups, growing teams, and organizations replacing messy spreadsheets.',
    deliverables: [
      'Clean, intuitive user & admin dashboards',
      'Secure authentication & scalable PostgreSQL/Redis backends',
      'Real-time updates & mobile-friendly layouts',
      'Production monitoring & clean documentation',
    ],
  },
  {
    id: 'automation',
    icon: Workflow,
    accent: '#4D7C5F',
    title: 'AI & Workflow Automation',
    short: 'Quiet background pipelines that handle lead routing, inbox triage, and data sync automatically.',
    timeline: '5 – 14 days',
    idealFor: 'Agencies, sales teams, and founders losing hours to repetitive admin work.',
    deliverables: [
      'Self-healing n8n & webhook orchestrations',
      'Smart OpenAI / Claude / Gemini enrichment',
      'Seamless Gmail, CRM, and scraping integrations',
      'Built-in error alerts & 40+ hrs/wk time savings',
    ],
  },
];

export const PLAYGROUND_LETTERS: PlaygroundLetter[] = [
  {
    char: 'P',
    color: '#C96F4B',
    title: 'Pune-based builder',
    caption: 'Rooted in Pune, India — crafting calm digital products for founders everywhere.',
  },
  {
    char: 'I',
    color: '#5B6C8F',
    title: 'Interactive motion lover',
    caption: 'Every hover, drag, and transition should feel physically grounded and effortless.',
  },
  {
    char: 'Y',
    color: '#B5833B',
    title: 'Yes to big sprints',
    caption: '3× hackathon finalist — from 36-hour sprints to San Francisco global finals.',
  },
  {
    char: 'U',
    color: '#4D7C5F',
    title: 'Uncluttered interfaces',
    caption: 'Removing ten noisy elements is almost always better than adding one shiny button.',
  },
  {
    char: 'S',
    color: '#C96F4B',
    title: 'Sports & team trust',
    caption: 'Volleyball & hockey on the court shape how I communicate and collaborate.',
  },
  {
    char: 'H',
    color: '#5B6C8F',
    title: 'Handcrafted systems',
    caption: 'From pure-math neural networks to automations saving 40+ hours every week.',
  },
];

export const SKETCHBOOK_CARDS: SketchbookCard[] = [
  {
    id: 'sports',
    tag: 'Teamwork',
    title: 'Volleyball & Hockey',
    accent: '#C96F4B',
    body: 'High-trust teamwork, split-second communication, and competitive discipline on the court.',
  },
  {
    id: 'fitness',
    tag: 'Endurance',
    title: 'Strength & Focus',
    accent: '#4D7C5F',
    body: 'Consistent strength training and running to build mental clarity for demanding builds.',
  },
  {
    id: 'narrative',
    tag: 'Storytelling',
    title: 'Games & Anime Worlds',
    accent: '#B5833B',
    body: 'Story-driven strategy games and long-form anime inspire how I pace digital experiences.',
  },
  {
    id: 'leetcode',
    tag: 'Craft',
    title: '200+ LeetCode Solved',
    accent: '#5B6C8F',
    body: 'Consistent algorithmic practice across dynamic programming, graphs, and trees (@Piyush_op).',
  },
  {
    id: 'elvion-host',
    tag: 'Community',
    title: '500+ Builders at Elvion',
    accent: '#C96F4B',
    body: 'Leading a 12-member TECH Club committee to host our flagship inter-college hackathon.',
  },
];

export const JOURNEY_ROWS: JourneyRow[] = [
  {
    period: 'Oct 2026 – Present',
    role: 'SDE Intern',
    org: 'Shoption · Pune, India',
    badge: 'Current',
    summary:
      'Contributing to the core frontend and integration architecture for Lead Lens — modular call-activity dashboards, conversion telemetry, and auto-dialing pipelines.',
  },
  {
    period: 'Aug 2026',
    role: 'Full Stack Developer Intern',
    org: 'Indux Technology · Pune, India',
    badge: '99.8% Crash-Free',
    summary:
      'Cut static rendering latency by 35%, patched 15+ production UI race conditions to reach 99.8% stability, and built 8+ modular React Native mobile views across iOS & Android.',
  },
  {
    period: 'Aug 2025 – Present',
    role: 'President',
    org: 'TECH Club, Sinhgad Technical Institutes Campus',
    badge: '500+ Attendees',
    summary:
      'Directed a 12-member organizing committee delivering the flagship Elvion Hackathon for 500+ participants and industry sponsors.',
  },
  {
    period: 'Aug 2024 – Jun 2028',
    role: 'B.Tech in Computer Science & Engineering',
    org: 'RMD Sinhgad Technical Institutes Campus (SPPU) · Sheryians Coding School Cohort 3',
    badge: 'SGPA 8.73 / 8.64 / 8.32',
    summary:
      'Third-year undergraduate (Class of 2028) combining strong academic fundamentals with hands-on production engineering.',
  },
];

export const RECOGNITIONS: Recognition[] = [
  {
    title: 'Global Finalist (San Francisco)',
    org: 'AMD Developer Hackathon · lablab.ai (2025)',
    desc: "Advanced to the global on-site finals in San Francisco with team 'Sheads', engineering AI acceleration architectures on AMD hardware.",
  },
  {
    title: 'SuperNova 2.0 Finalist',
    org: 'National Inter-College Hackathon (2025)',
    desc: 'Built and pitched a full-stack autonomous solution under strict 36-hour sprint constraints, finishing in the top final rankings.',
  },
  {
    title: 'Void Hackathon 8.0 Finalist',
    org: 'Void Hack (2024)',
    desc: 'Architected rapid client-server workflows addressing real-world problem statements.',
  },
  {
    title: 'Smart India Hackathon',
    org: 'Ministry of Education, Govt. of India (2024–2025)',
    desc: 'Advanced through national technical evaluation with NeptuneRoute, an interactive maritime route-planning prototype.',
  },
  {
    title: 'OpenAI Academy × NxtWave Qualifier',
    org: 'State-Level Buildathon (2024)',
    desc: 'Recognized for building practical generative AI applications leveraging OpenAI completion and embedding endpoints.',
  },
  {
    title: 'National Data Science Olympiad',
    org: 'NDSO India (2024)',
    desc: 'Demonstrated statistical inference, exploratory data analysis, and mathematical problem-solving.',
  },
  {
    title: 'HackerRank Certified',
    org: 'React (Basic) & Software Engineer Intern (2024)',
    desc: 'Verified competency in software engineering fundamentals and React.js frontend architecture.',
  },
  {
    title: '200+ LeetCode Problems',
    org: 'LeetCode (@Piyush_op)',
    desc: 'Consistent algorithmic problem solving: 80 Easy, 105 Medium, and 15+ Hard across DP, Graphs, Trees, and Binary Search.',
  },
];

export const CAPABILITIES: CapabilityGroup[] = [
  {
    group: 'Websites & Interfaces',
    accent: '#C96F4B',
    desc: 'Fast, responsive websites, mobile views, and expressive motion.',
    skills: [
      { name: 'React & Next.js', level: 92 },
      { name: 'TypeScript & JavaScript', level: 92 },
      { name: 'Tailwind CSS & Framer Motion', level: 94 },
      { name: 'React Native (iOS & Android)', level: 84 },
    ],
  },
  {
    group: 'AI & Workflow Automation',
    accent: '#4D7C5F',
    desc: 'Self-healing pipelines and practical multimodal AI integrations.',
    skills: [
      { name: 'n8n & Webhook Orchestration', level: 90 },
      { name: 'OpenAI, Claude & Gemini APIs', level: 88 },
      { name: 'Gmail API & Apify Scrapers', level: 85 },
      { name: 'Prompt & JSON Schema Design', level: 90 },
    ],
  },
  {
    group: 'Backends & Scaling',
    accent: '#5B6C8F',
    desc: 'Reliable data layers designed for calm speed under peak traffic.',
    skills: [
      { name: 'Node.js, Express & REST APIs', level: 88 },
      { name: 'PostgreSQL, Prisma & Supabase', level: 87 },
      { name: 'Redis Caching & Queues', level: 84 },
      { name: 'Python & NumPy', level: 88 },
    ],
  },
];
