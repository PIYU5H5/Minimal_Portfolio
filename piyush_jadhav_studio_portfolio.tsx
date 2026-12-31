import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useMotionValue,
  useMotionTemplate,
  useTransform,
  useInView,
} from 'framer-motion';
import * as THREE from 'three';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Mail,
  RefreshCw,
  Send,
  Sparkles,
  X,
  MoveHorizontal,
  Layers,
  Workflow,
  Globe,
  Compass,
  Award,
  Calendar,
} from 'lucide-react';

// ============================================================================
// 1. SPRINGIFY PHYSICS ENGINE (FRAMER MOTION PRESETS)
// ============================================================================
const SPRINGS = {
  gentle: { type: 'spring', stiffness: 120, damping: 20, mass: 0.9 },
  snappy: { type: 'spring', stiffness: 360, damping: 28, mass: 0.7 },
  bouncy: { type: 'spring', stiffness: 280, damping: 16, mass: 0.8 },
  silk: { type: 'spring', stiffness: 90, damping: 22, mass: 1.1 },
  magnetic: { type: 'spring', stiffness: 260, damping: 18, mass: 0.5 },
  modal: { type: 'spring', stiffness: 320, damping: 30, mass: 0.85 },
};

// ============================================================================
// 2. COMPLETE VERIFIED DATA (PIYUSH JADHAV — PUNE, INDIA)
// ============================================================================
const IDENTITY_FACETS = [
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

const STUDIO_NOTIFICATIONS = [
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

const TRUST_STATS = [
  { target: 500, suffix: '+', label: 'Event Attendees Hosted' },
  { target: 40, suffix: '+ hrs', label: 'Saved Weekly via Automation' },
  { target: 70, prefix: '~', suffix: '%', label: 'Faster Web Delivery' },
  { target: 3, suffix: '×', label: 'Hackathon Finalist' },
];

const CHAPTERS = [
  { id: 'cover', num: '00', short: 'Cover', title: 'Sunlit Cover' },
  { id: 'work', num: '01', short: 'Work', title: 'Selected Work' },
  { id: 'craft', num: '02', short: 'Feel', title: 'How It Feels' },
  { id: 'playground', num: '03', short: 'Play', title: 'Playground' },
  { id: 'journey', num: '04', short: 'Journey', title: 'Journey & Honors' },
  { id: 'contact', num: '05', short: 'Say Hi', title: 'Start a Project' },
];

const PROJECTS = [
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
      { name: 'Porsche 911 3D Experience', desc: 'Interactive 3D automotive showroom', url: 'https://porsche9113dwebsite.vercel.app/' },
      { name: 'Lushio', desc: 'Refined brand & e-commerce storefront', url: 'https://lushio.vercel.app/' },
      { name: 'LeadLens', desc: 'Enterprise sales intelligence web app', url: 'https://leadlens.in/' },
      { name: 'Sample Portfolio', desc: 'Minimal editorial creative showcase', url: 'https://sampleportfolio-roan.vercel.app/' },
      { name: 'Portfolio Archive', desc: 'Previous live interactive portfolio', url: 'https://piyu5h.vercel.app/#/home' },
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

const SERVICES = [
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

const PLAYGROUND_LETTERS = [
  { char: 'P', color: '#C96F4B', title: 'Pune-based builder', caption: 'Rooted in Pune, India — crafting calm digital products for founders everywhere.' },
  { char: 'I', color: '#5B6C8F', title: 'Interactive motion lover', caption: 'Every hover, drag, and transition should feel physically grounded and effortless.' },
  { char: 'Y', color: '#B5833B', title: 'Yes to big sprints', caption: '3× hackathon finalist — from 36-hour sprints to San Francisco global finals.' },
  { char: 'U', color: '#4D7C5F', title: 'Uncluttered interfaces', caption: 'Removing ten noisy elements is almost always better than adding one shiny button.' },
  { char: 'S', color: '#C96F4B', title: 'Sports & team trust', caption: 'Volleyball & hockey on the court shape how I communicate and collaborate.' },
  { char: 'H', color: '#5B6C8F', title: 'Handcrafted systems', caption: 'From pure-math neural networks to automations saving 40+ hours every week.' },
];

const SKETCHBOOK_CARDS = [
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

const JOURNEY_ROWS = [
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

const RECOGNITIONS = [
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

const CAPABILITIES = [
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

// ============================================================================
// 3. SMOOTH INERTIA SCROLL CONTROLLER (LENIS-STYLE + MODAL-SAFE)
// ============================================================================
function useSmoothInertiaScroll(paused) {
  useEffect(() => {
    if (paused) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (prefersReduced || isTouch) return;

    let current = window.scrollY;
    let target = window.scrollY;
    let rafId = null;

    const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

    const animate = () => {
      current += (target - current) * 0.11;
      if (Math.abs(target - current) < 0.45) {
        current = target;
        window.scrollTo(0, current);
        rafId = null;
        return;
      }
      window.scrollTo(0, current);
      rafId = requestAnimationFrame(animate);
    };

    const onWheel = (e) => {
      // Allow native scroll inside any scrollable container (modals, drawers)
      if (e.target.closest('[data-native-scroll="true"]')) return;
      e.preventDefault();
      target = Math.max(0, Math.min(maxScroll(), target + e.deltaY * 0.92));
      if (!rafId) {
        current = window.scrollY;
        rafId = requestAnimationFrame(animate);
      }
    };

    const onScrollSync = () => {
      if (!rafId) {
        current = window.scrollY;
        target = window.scrollY;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScrollSync, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScrollSync);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [paused]);
}

// ============================================================================
// 4. THREE.JS WEBGL #1: SERENE SUNLIT SILK & CLAY AMBIENT BACKDROP
// ============================================================================
function ThreeSilkBackdrop() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0.2, 8.2);

    // Warm Sunlit Studio Lighting
    const ambient = new THREE.AmbientLight(0xfff8ee, 1.35);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xffe7c4, 1.4);
    sunLight.position.set(5, 6, 6);
    scene.add(sunLight);

    const sageFill = new THREE.DirectionalLight(0xd9eadf, 0.7);
    sageFill.position.set(-5, -3, 4);
    scene.add(sageFill);

    // Undulating Translucent Silk Wave Mesh
    const planeGeo = new THREE.PlaneGeometry(16, 9, 44, 24);
    const baseZ = new Float32Array(planeGeo.attributes.position.count);
    for (let i = 0; i < planeGeo.attributes.position.count; i++) {
      baseZ[i] = planeGeo.attributes.position.getZ(i);
    }
    const silkMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4ede1,
      roughness: 0.65,
      metalness: 0.0,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
    });
    const silkMesh = new THREE.Mesh(planeGeo, silkMat);
    silkMesh.rotation.x = -0.58;
    silkMesh.position.set(0, -1.6, -2.5);
    scene.add(silkMesh);

    // Floating Matte Clay & Frosted Glass Sculptural Orbs
    const orbGroup = new THREE.Group();
    scene.add(orbGroup);

    const orbSpecs = [
      { r: 1.15, color: 0xefe8dc, pos: [-3.4, 1.4, -1.2], rough: 0.72, op: 0.85, speed: 0.5 },
      { r: 0.85, color: 0xb8cbb8, pos: [3.3, 1.5, -0.8], rough: 0.48, op: 0.78, speed: 0.65 },
      { r: 0.68, color: 0xe5b89b, pos: [2.6, -1.4, 0.2], rough: 0.55, op: 0.8, speed: 0.75 },
      { r: 0.95, color: 0xf6dfb8, pos: [-2.4, -1.5, -0.5], rough: 0.62, op: 0.75, speed: 0.55 },
    ];

    const orbs = orbSpecs.map((spec) => {
      const geo = new THREE.SphereGeometry(spec.r, 40, 40);
      const mat = new THREE.MeshPhysicalMaterial({
        color: spec.color,
        roughness: spec.rough,
        metalness: 0.02,
        clearcoat: 0.25,
        clearcoatRoughness: 0.45,
        transparent: true,
        opacity: spec.op,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...spec.pos);
      mesh.userData = { origin: [...spec.pos], speed: spec.speed };
      orbGroup.add(mesh);
      return mesh;
    });

    let mouseX = 0;
    let mouseY = 0;
    let scrollDepth = 0;

    const onPointerMove = (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onScroll = () => {
      scrollDepth = Math.min(1, window.scrollY / 900);
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Gentle breathing silk wave
      const posAttr = planeGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const y = posAttr.getY(i);
        const wave = Math.sin(x * 0.42 + t * 0.65) * 0.26 + Math.cos(y * 0.5 + t * 0.5) * 0.22;
        posAttr.setZ(i, baseZ[i] + wave);
      }
      posAttr.needsUpdate = true;

      // Floating organic orbs
      orbs.forEach((orb, idx) => {
        const { origin, speed } = orb.userData;
        orb.position.y = origin[1] + Math.sin(t * speed + idx * 1.4) * 0.22;
        orb.position.x = origin[0] + Math.cos(t * speed * 0.7 + idx) * 0.14;
        orb.rotation.y = t * 0.15;
      });

      // Silky camera parallax + scroll drift
      camera.position.x += (mouseX * 0.45 - camera.position.x) * 0.04;
      camera.position.y += (-mouseY * 0.3 + 0.2 - scrollDepth * 0.85 - camera.position.y) * 0.04;
      camera.lookAt(0, -scrollDepth * 0.4, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      planeGeo.dispose();
      silkMat.dispose();
      orbs.forEach((o) => {
        o.geometry.dispose();
        o.material.dispose();
      });
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
    />
  );
}

// ============================================================================
// 5. THREE.JS WEBGL #2: INTERACTIVE PLAYGROUND SCULPTURE
// ============================================================================
const SCULPTURE_MOODS = {
  clay: { label: 'Morning Clay', color: 0xdfb295, roughness: 0.62, metalness: 0.04, clearcoat: 0.2 },
  sage: { label: 'Sage Glass', color: 0x8fb39b, roughness: 0.16, metalness: 0.08, clearcoat: 0.95 },
  gold: { label: 'Sunlit Gold', color: 0xe6c37a, roughness: 0.28, metalness: 0.48, clearcoat: 0.7 },
};

function ThreePlaygroundSculpture() {
  const mountRef = useRef(null);
  const [mood, setMood] = useState('clay');
  const materialRef = useRef(null);

  useEffect(() => {
    const mat = materialRef.current;
    if (!mat) return;
    const cfg = SCULPTURE_MOODS[mood];
    mat.color.setHex(cfg.color);
    mat.roughness = cfg.roughness;
    mat.metalness = cfg.metalness;
    mat.clearcoat = cfg.clearcoat;
  }, [mood]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      50
    );
    camera.position.set(0, 0, 4.6);

    scene.add(new THREE.AmbientLight(0xfff9f0, 1.3));
    const keyLight = new THREE.DirectionalLight(0xffead0, 1.7);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc7ded0, 0.9);
    rimLight.position.set(-4, -3, 3);
    scene.add(rimLight);

    const geo = new THREE.TorusKnotGeometry(0.92, 0.32, 140, 28);
    const cfg = SCULPTURE_MOODS.clay;
    const mat = new THREE.MeshPhysicalMaterial({
      color: cfg.color,
      roughness: cfg.roughness,
      metalness: cfg.metalness,
      clearcoat: cfg.clearcoat,
      clearcoatRoughness: 0.2,
    });
    materialRef.current = mat;

    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0.008;
    let velY = 0.012;
    let targetScale = 1;
    let currentScale = 1;

    const onDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      targetScale = 0.9; // tactile squish
    };

    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.012;
      velX = dy * 0.012;
      mesh.rotation.y += velY;
      mesh.rotation.x += velX;
    };

    const onUp = () => {
      dragging = false;
      targetScale = 1;
    };

    const el = renderer.domElement;
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let rafId;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!dragging) {
        mesh.rotation.y += velY;
        mesh.rotation.x += velX;
        velY += (0.007 - velY) * 0.04;
        velX += (0.003 - velX) * 0.04;
      }
      currentScale += (targetScale - currentScale) * 0.16;
      mesh.scale.setScalar(currentScale);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (el.parentNode === container) container.removeChild(el);
    };
  }, []);

  return (
    <div className="bg-[#FFFFFF] rounded-[28px] border border-[#1A1917]/[0.08] p-5 sm:p-6 flex flex-col justify-between h-full shadow-[0_12px_36px_rgba(26,25,23,0.03)]">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#6B665E]">
          3D Tactile Object
        </span>
        <span className="text-[11px] text-[#6B665E]">Click &amp; drag to spin</span>
      </div>

      <div
        ref={mountRef}
        className="w-full h-60 sm:h-64 rounded-2xl bg-[#FAF8F5] border border-[#1A1917]/[0.06] cursor-grab active:cursor-grabbing overflow-hidden touch-none"
      />

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {Object.entries(SCULPTURE_MOODS).map(([key, item]) => {
          const active = mood === key;
          return (
            <button
              key={key}
              onClick={() => setMood(key)}
              className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                active ? 'text-[#FAF8F5]' : 'text-[#6B665E] hover:text-[#1A1917] bg-[#F4F0E8]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="sculptureMoodPill"
                  transition={SPRINGS.snappy}
                  className="absolute inset-0 rounded-full bg-[#1A1917] -z-0"
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 6. REACT BITS-STYLE INTERACTIVE COMPONENTS
// ============================================================================

// A. BlurText: Staggered word spring reveal with blur-to-sharp entrance
function BlurText({ text, className = '', delay = 0 }) {
  const words = text.split(' ');
  return (
    <span className={className}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, filter: 'blur(8px)', y: 12 }}
          whileInView={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ ...SPRINGS.gentle, delay: delay + idx * 0.045 }}
          className="inline-block mr-[0.26em]"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

// B. RotatingText: Smooth vertical spring-morphing identity pill
function RotatingText({ facet, onClick }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      transition={SPRINGS.bouncy}
      style={{ backgroundColor: facet.softBg, color: facet.color }}
      className="relative inline-flex items-center overflow-hidden rounded-2xl px-3.5 py-0.5 align-baseline cursor-pointer font-serif italic font-normal"
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={facet.id}
          initial={{ y: 22, opacity: 0, filter: 'blur(4px)' }}
          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: -22, opacity: 0, filter: 'blur(4px)' }}
          transition={SPRINGS.bouncy}
          className="inline-block"
        >
          {facet.label}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

// C. Magnet: Magnetic pointer-following spring wrapper
function Magnet({ children, strength = 0.24, className = '' }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, SPRINGS.magnetic);
  const springY = useSpring(y, SPRINGS.magnetic);

  const handleMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

// D. SpotlightTiltedCard: 3D perspective tilt + sunlit radial spotlight sheen
function SpotlightTiltedCard({ children, onClick, className = '' }) {
  const cardRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useMotionValue(0), SPRINGS.gentle);
  const rotateY = useSpring(useMotionValue(0), SPRINGS.gentle);

  const handleMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    mouseX.set(px);
    mouseY.set(py);
    const rx = ((py / rect.height) - 0.5) * -6;
    const ry = ((px / rect.width) - 0.5) * 6;
    rotateX.set(rx);
    rotateY.set(ry);
  };

  const handleLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  const spotlightBg = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, rgba(245, 230, 200, 0.45), transparent 72%)`;

  return (
    <motion.article
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      whileHover={{ y: -4 }}
      transition={SPRINGS.gentle}
      className={`relative group bg-[#FFFFFF] rounded-[26px] border border-[#1A1917]/[0.08] overflow-hidden cursor-pointer shadow-[0_10px_30px_rgba(26,25,23,0.03)] hover:shadow-[0_24px_54px_rgba(26,25,23,0.07)] ${className}`}
    >
      <motion.div
        style={{ background: spotlightBg }}
        className="pointer-events-none absolute inset-0 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />
      {children}
    </motion.article>
  );
}

// E. CountUp: Spring-interpolated animated number on viewport entry
function CountUp({ target, prefix = '', suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const mv = useMotionValue(0);
  const springVal = useSpring(mv, { stiffness: 60, damping: 18, mass: 1 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (inView) mv.set(target);
  }, [inView, mv, target]);

  useEffect(() => {
    return springVal.on('change', (latest) => setDisplay(Math.round(latest)));
  }, [springVal]);

  return (
    <span ref={ref}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

// F. BounceCards: Fanned spring-interactive sketchbook deck
function BounceCards({ cards }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  return (
    <div className="bg-[#FFFFFF] rounded-[28px] border border-[#1A1917]/[0.08] p-5 sm:p-6 flex flex-col justify-between h-full shadow-[0_12px_36px_rgba(26,25,23,0.03)]">
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#6B665E]">
          Bounce Sketchbook
        </span>
        <span className="text-[11px] text-[#6B665E]">Click any card to bring forward</span>
      </div>

      <div className="relative h-60 sm:h-64 flex items-center justify-center">
        {cards.map((card, idx) => {
          const isFront = idx === activeIdx;
          const offset = idx - activeIdx;
          const spread = hoveredIdx !== null ? (idx - hoveredIdx) * 14 : 0;
          const xPos = offset * 28 + spread;
          const rotateDeg = offset * 6.5;

          return (
            <motion.button
              key={card.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              animate={{
                x: xPos,
                y: isFront ? -6 : Math.abs(offset) * 8,
                rotate: isFront ? 0 : rotateDeg,
                scale: isFront ? 1 : 0.93 - Math.abs(offset) * 0.03,
                zIndex: isFront ? 30 : 20 - Math.abs(offset),
              }}
              whileHover={{ y: isFront ? -10 : -4 }}
              transition={SPRINGS.bouncy}
              className="absolute w-56 sm:w-64 p-5 rounded-2xl bg-[#FAF8F5] border border-[#1A1917]/[0.1] shadow-[0_14px_30px_rgba(26,25,23,0.08)] text-left cursor-pointer"
            >
              <span
                style={{ color: card.accent }}
                className="font-mono text-[10px] uppercase tracking-wider font-medium"
              >
                {card.tag}
              </span>
              <h4 className="text-base font-medium text-[#1A1917] mt-1 mb-2">{card.title}</h4>
              <p className="text-xs text-[#6B665E] leading-relaxed">{card.body}</p>
            </motion.button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-center gap-1.5">
        {cards.map((c, idx) => (
          <button
            key={c.id}
            onClick={() => setActiveIdx(idx)}
            aria-label={`Select ${c.title}`}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              idx === activeIdx ? 'w-6 bg-[#1A1917]' : 'w-1.5 bg-[#1A1917]/20'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

// G. FloatingSpringDock: macOS / yyk.now inspired bottom glass dock with proximity magnification
function DockItem({ chapter, active, mouseX, onSelect }) {
  const ref = useRef(null);
  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });
  const scaleRaw = useTransform(distance, [-110, 0, 110], [1, 1.18, 1]);
  const scale = useSpring(scaleRaw, SPRINGS.magnetic);

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={() => onSelect(chapter.id)}
      style={{ scale }}
      className={`relative px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition-colors cursor-pointer ${
        active ? 'text-[#FAF8F5]' : 'text-[#6B665E] hover:text-[#1A1917]'
      }`}
    >
      {active && (
        <motion.span
          layoutId="dockActivePill"
          transition={SPRINGS.snappy}
          className="absolute inset-0 rounded-full bg-[#1A1917] -z-0"
        />
      )}
      <span className="relative z-10 flex items-center gap-1">
        <span className="hidden sm:inline font-mono text-[10px] opacity-65">{chapter.num}</span>
        <span>{chapter.short}</span>
      </span>
    </motion.button>
  );
}

function FloatingSpringDock({ activeChapterId, onSelect, onOpenContact }) {
  const mouseX = useMotionValue(Infinity);

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[65] max-w-[95vw]">
      <motion.div
        onPointerMove={(e) => mouseX.set(e.clientX)}
        onPointerLeave={() => mouseX.set(Infinity)}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ ...SPRINGS.gentle, delay: 0.3 }}
        className="flex items-center gap-0.5 sm:gap-1 px-2 py-1.5 rounded-full bg-[#FFFFFF]/88 backdrop-blur-xl border border-[#1A1917]/[0.1] shadow-[0_14px_40px_rgba(26,25,23,0.1)]"
      >
        {CHAPTERS.map((ch) => (
          <DockItem
            key={ch.id}
            chapter={ch}
            active={activeChapterId === ch.id}
            mouseX={mouseX}
            onSelect={onSelect}
          />
        ))}
        <div className="w-px h-4 bg-[#1A1917]/10 mx-1 hidden sm:block" />
        <button
          onClick={onOpenContact}
          className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#4D7C5F] text-[#FAF8F5] text-xs font-medium hover:bg-[#3f674e] transition-colors cursor-pointer"
        >
          Book <Sparkles className="w-3 h-3" />
        </button>
      </motion.div>
    </div>
  );
}

// ============================================================================
// 7. SMOOTH SPRING MODAL (FRAMER MOTION ANIMATEPRESENCE + ESC + NATIVE SCROLL)
// ============================================================================
function SmoothModal({ open, onClose, maxWidth = 'max-w-2xl', children }) {
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6 bg-[#1A1917]/30 backdrop-blur-md"
        >
          <motion.div
            data-native-scroll="true"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={SPRINGS.modal}
            className={`relative w-full ${maxWidth} max-h-[88vh] overflow-y-auto rounded-[28px] bg-[#FFFFFF] border border-[#1A1917]/10 shadow-[0_32px_90px_rgba(26,25,23,0.18)] text-[#1A1917]`}
          >
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="sticky top-4 float-right mr-4 mt-4 z-30 w-9 h-9 rounded-full bg-[#FAF8F5]/90 hover:bg-[#EFEBE2] border border-[#1A1917]/10 flex items-center justify-center text-[#1A1917] transition-transform hover:scale-105 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ============================================================================
// 8. BESPOKE SUNLIT PROJECT THUMBNAILS
// ============================================================================
function ProjectThumbnail({ type, accent }) {
  return (
    <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-[#F4F0E8]/75 border-b border-[#1A1917]/[0.06] flex items-center justify-center p-6">
      <div
        className="absolute inset-0 opacity-35"
        style={{
          backgroundImage: 'radial-gradient(rgba(26,25,23,0.15) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      />
      <div
        style={{ background: `radial-gradient(circle, ${accent}26 0%, transparent 70%)` }}
        className="absolute w-56 h-56 rounded-full transition-transform duration-700 group-hover:scale-125"
      />

      {type === 'elvion' && (
        <div className="relative z-10 w-full max-w-[240px] bg-white rounded-2xl border border-[#1A1917]/10 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-[10px] text-[#6B665E]">ELVION &apos;26</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#4D7C5F]/12 text-[#4D7C5F] font-medium">
              Live · 500+
            </span>
          </div>
          <div className="h-2.5 w-3/4 rounded-full bg-[#1A1917]/80 mb-2" />
          <div className="h-2 w-1/2 rounded-full bg-[#1A1917]/15 mb-4" />
          <div className="grid grid-cols-3 gap-1.5">
            <div className="h-7 rounded-lg bg-[#FAF8F5]" />
            <div className="h-7 rounded-lg bg-[#C96F4B]/18" />
            <div className="h-7 rounded-lg bg-[#FAF8F5]" />
          </div>
        </div>
      )}

      {type === 'websites' && (
        <div className="relative z-10 flex items-center justify-center">
          <div className="w-32 h-24 rounded-xl bg-white border border-[#1A1917]/10 shadow-sm -rotate-6 -mr-7 p-3">
            <div className="w-2 h-2 rounded-full bg-[#B5833B] mb-2" />
            <div className="h-2 w-14 rounded-full bg-[#1A1917]/65 mb-1.5" />
            <div className="h-1.5 w-10 rounded-full bg-[#1A1917]/15" />
          </div>
          <div className="w-40 h-28 rounded-xl bg-white border border-[#1A1917]/12 shadow-md z-10 p-3.5">
            <div className="flex gap-1 mb-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C96F4B]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#B5833B]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#4D7C5F]" />
            </div>
            <div className="font-serif italic text-xl leading-none text-[#1A1917] mb-1">5 Live Sites</div>
            <div className="text-[10px] text-[#6B665E]">3D · Brand · SaaS</div>
          </div>
        </div>
      )}

      {type === 'automation' && (
        <div className="relative z-10 flex items-center gap-2">
          {['Inbox', 'AI', 'CRM'].map((node, idx) => (
            <React.Fragment key={node}>
              <div className="px-3.5 py-2.5 rounded-xl bg-white border border-[#1A1917]/10 shadow-sm text-xs font-medium">
                {node}
              </div>
              {idx < 2 && <ArrowRight className="w-3.5 h-3.5 text-[#4D7C5F]" />}
            </React.Fragment>
          ))}
        </div>
      )}

      {type === 'admission' && (
        <div className="relative z-10 w-full max-w-[230px] bg-white rounded-2xl border border-[#1A1917]/10 p-4 shadow-sm">
          <div className="flex items-center justify-between text-[10px] font-mono text-[#6B665E] mb-2">
            <span>REDIS CACHE</span>
            <span className="text-[#5B6C8F] font-semibold">142ms</span>
          </div>
          <div className="space-y-2">
            {[82, 94, 70].map((w, i) => (
              <div key={i} className="h-2 rounded-full bg-[#F4F0E8] overflow-hidden">
                <div style={{ width: `${w}%` }} className="h-full rounded-full bg-[#5B6C8F]/80" />
              </div>
            ))}
          </div>
        </div>
      )}

      {type === 'leadlens' && (
        <div className="relative z-10 w-full max-w-[230px] bg-white rounded-2xl border border-[#1A1917]/10 p-4 shadow-sm">
          <div className="flex items-end justify-between h-16 gap-2 px-1">
            {[35, 55, 45, 78, 65, 92].map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className={`flex-1 rounded-t-md ${i === 5 ? 'bg-[#5B6C8F]' : 'bg-[#5B6C8F]/22'}`}
              />
            ))}
          </div>
          <div className="mt-2.5 flex justify-between text-[10px] text-[#6B665E] font-mono">
            <span>LEAD LENS</span>
            <span className="text-[#4D7C5F]">Live Sync</span>
          </div>
        </div>
      )}

      {type === 'neptune' && (
        <svg viewBox="0 0 240 120" className="relative z-10 w-56 h-28">
          <path d="M20,90 Q120,15 220,45" fill="none" stroke="#4D7C5F" strokeWidth="2" strokeDasharray="4 4" />
          <path d="M20,90 Q120,75 220,45" fill="none" stroke="#1A1917" strokeWidth="1.4" opacity="0.25" />
          <circle cx="20" cy="90" r="5" fill="#4D7C5F" />
          <circle cx="220" cy="45" r="5" fill="#1A1917" />
        </svg>
      )}

      {type === 'neural' && (
        <svg viewBox="0 0 220 110" className="relative z-10 w-52 h-28">
          {[25, 55, 85].map((y1) =>
            [35, 75].map((y2) => (
              <line key={`${y1}-${y2}`} x1="45" y1={y1} x2="115" y2={y2} stroke="#B5833B" strokeWidth="1" opacity="0.4" />
            ))
          )}
          {[35, 75].map((y2) => (
            <line key={y2} x1="115" y1={y2} x2="175" y2="55" stroke="#1A1917" strokeWidth="1.2" opacity="0.35" />
          ))}
          {[25, 55, 85].map((y) => (
            <circle key={y} cx="45" cy={y} r="6" fill="#FFFFFF" stroke="#B5833B" strokeWidth="2" />
          ))}
          {[35, 75].map((y) => (
            <circle key={y} cx="115" cy={y} r="6" fill="#FFFFFF" stroke="#1A1917" strokeWidth="1.8" />
          ))}
          <circle cx="175" cy="55" r="8" fill="#B5833B" />
        </svg>
      )}

      {type === 'truthteller' && (
        <div className="relative z-10 bg-white rounded-2xl border border-[#1A1917]/10 px-5 py-4 shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full border-2 border-[#C96F4B] flex items-center justify-center font-mono text-xs font-semibold text-[#C96F4B]">
            98%
          </div>
          <div>
            <div className="text-xs font-medium text-[#1A1917]">Authentic Capture</div>
            <div className="text-[10px] text-[#6B665E] font-mono">EXIF · Gemini Vision</div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 9. MAIN APPLICATION
// ============================================================================
export default function App() {
  // Hero & Scroll State
  const [facetIdx, setFacetIdx] = useState(0);
  const [activeNotifId, setActiveNotifId] = useState(STUDIO_NOTIFICATIONS[0].id);
  const [activeChapterId, setActiveChapterId] = useState('cover');

  // Work & Modals
  const [workFilter, setWorkFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);
  const [showTechAccordion, setShowTechAccordion] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedAward, setSelectedAward] = useState(null);
  const [skillsOpen, setSkillsOpen] = useState(false);
  const [servicesOverviewOpen, setServicesOverviewOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  // Craft Lab Interactive Toys
  const [sliderPos, setSliderPos] = useState(52);
  const [workflowStep, setWorkflowStep] = useState(0);
  const [isRunningFlow, setIsRunningFlow] = useState(false);
  const [hoursSaved, setHoursSaved] = useState(40);

  // Playground Letter Ribbon
  const [activeLetterIdx, setActiveLetterIdx] = useState(0);

  // Contact Form & Toast
  const [contactTopic, setContactTopic] = useState('Website & Brand');
  const [contactBudget, setContactBudget] = useState('2 – 4 weeks');
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSent, setContactSent] = useState(false);
  const [toastText, setToastText] = useState('');

  const anyModalOpen = Boolean(
    selectedProject ||
      selectedService ||
      selectedAward ||
      skillsOpen ||
      servicesOverviewOpen ||
      contactOpen
  );

  // Activate Smooth Inertia Scrolling (auto-pauses when any modal is open)
  useSmoothInertiaScroll(anyModalOpen);

  // Top Reading Progress Hairline (Framer Motion useScroll + useSpring)
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, SPRINGS.silk);

  // Auto-cycle RotatingText & Live Notifications gently
  useEffect(() => {
    const t = setInterval(() => {
      setFacetIdx((prev) => (prev + 1) % IDENTITY_FACETS.length);
    }, 3600);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setActiveNotifId((prev) => {
        const idx = STUDIO_NOTIFICATIONS.findIndex((n) => n.id === prev);
        return STUDIO_NOTIFICATIONS[(idx + 1) % STUDIO_NOTIFICATIONS.length].id;
      });
    }, 4800);
    return () => clearInterval(t);
  }, []);

  // Track Active Chapter on Scroll
  useEffect(() => {
    const onScroll = () => {
      const offset = window.scrollY + window.innerHeight * 0.36;
      for (let i = CHAPTERS.length - 1; i >= 0; i--) {
        const el = document.getElementById(CHAPTERS[i].id);
        if (el && el.offsetTop <= offset) {
          setActiveChapterId(CHAPTERS[i].id);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const triggerToast = (msg) => {
    setToastText(msg);
    setTimeout(() => setToastText(''), 2400);
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText('piyushjadhavyt@gmail.com');
    triggerToast('Email copied — piyushjadhavyt@gmail.com');
  };

  const runWorkflowSim = () => {
    if (isRunningFlow) return;
    setIsRunningFlow(true);
    setWorkflowStep(1);
    setTimeout(() => setWorkflowStep(2), 450);
    setTimeout(() => setWorkflowStep(3), 900);
    setTimeout(() => {
      setWorkflowStep(4);
      setHoursSaved((h) => h + 2);
    }, 1350);
    setTimeout(() => setIsRunningFlow(false), 2100);
  };

  const filteredProjects = useMemo(() => {
    if (workFilter === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.category === workFilter);
  }, [workFilter]);

  const currentFacet = IDENTITY_FACETS[facetIdx];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1917] selection:bg-[#C96F4B]/18 relative overflow-x-hidden pb-28">
      {/* Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        body {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          background-color: #FAF8F5;
          color: #1A1917;
          -webkit-font-smoothing: antialiased;
        }
        .font-serif { font-family: 'Instrument Serif', Georgia, serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
      `}</style>

      {/* Top Spring Reading Progress Hairline */}
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="fixed top-0 left-0 right-0 h-[2.5px] bg-[#C96F4B] z-[80]"
      />

      {/* Serene Three.js WebGL Sunlit Silk & Clay Backdrop */}
      <ThreeSilkBackdrop />

      {/* ================================================================== */}
      {/* MINIMAL TOP NAVIGATION                                             */}
      {/* ================================================================== */}
      <header className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] w-[93%] max-w-6xl">
        <nav className="flex items-center justify-between px-4 sm:px-6 py-2.5 rounded-full bg-[#FFFFFF]/82 backdrop-blur-xl border border-[#1A1917]/[0.08] shadow-[0_8px_28px_rgba(26,25,23,0.04)]">
          <button
            onClick={() => scrollToSection('cover')}
            className="flex items-center gap-3 cursor-pointer"
          >
            <span className="font-semibold text-sm sm:text-base tracking-tight">Piyush Jadhav</span>
            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] text-[#4D7C5F] px-2.5 py-0.5 rounded-full bg-[#4D7C5F]/10 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4D7C5F] animate-pulse" />
              Available for select freelance projects
            </span>
          </button>

          <div className="flex items-center gap-2 sm:gap-5">
            <div className="hidden lg:flex items-center gap-5 text-sm text-[#6B665E]">
              {['work', 'craft', 'playground', 'journey'].map((id) => {
                const ch = CHAPTERS.find((c) => c.id === id);
                return (
                  <button
                    key={id}
                    onClick={() => scrollToSection(id)}
                    className="hover:text-[#1A1917] transition-colors cursor-pointer"
                  >
                    {ch.short}
                  </button>
                );
              })}
            </div>

            <Magnet>
              <button
                onClick={() => {
                  setContactSent(false);
                  setContactOpen(true);
                }}
                className="px-4 py-2 rounded-full bg-[#1A1917] text-[#FAF8F5] text-xs sm:text-sm font-medium hover:bg-[#2d2b28] transition-colors cursor-pointer"
              >
                Start a conversation
              </button>
            </Magnet>
          </div>
        </nav>
      </header>

      {/* ================================================================== */}
      {/* CHAPTER 00 — SUNLIT COVER (HERO)                                   */}
      {/* ================================================================== */}
      <section
        id="cover"
        className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-32 sm:pt-40 pb-20 sm:pb-24"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Editorial Greeting */}
          <div className="lg:col-span-7 space-y-6">
            <div className="font-mono text-xs text-[#6B665E] tracking-wider">00 · SUNLIT COVER</div>

            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-medium tracking-tight leading-[1.12] text-[#1A1917]">
              <BlurText text="Hi, I'm Piyush — a" />{' '}
              <RotatingText
                facet={currentFacet}
                onClick={() => setFacetIdx((i) => (i + 1) % IDENTITY_FACETS.length)}
              />{' '}
              <BlurText text="crafting calm, fast websites & effortless workflows." delay={0.18} />
            </h1>

            <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-[#6B665E]">
              <button
                onClick={() => setFacetIdx((i) => (i + 1) % IDENTITY_FACETS.length)}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[#1A1917] border-b border-dashed border-[#6B665E] pb-0.5 cursor-pointer"
              >
                Tap to cycle <RefreshCw className="w-3 h-3" />
              </button>
              <span>·</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentFacet.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={SPRINGS.gentle}
                >
                  {currentFacet.note}
                </motion.span>
              </AnimatePresence>
            </div>

            <p className="text-base sm:text-lg text-[#6B665E] leading-relaxed max-w-xl">
              Third-year CS student &amp; product builder in Pune helping founders, teams, and
              growing brands turn messy ideas into websites people love to use and automations that
              give back 40+ hours a week.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Magnet>
                <button
                  onClick={() => scrollToSection('work')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1A1917] text-[#FAF8F5] text-sm font-medium hover:bg-[#2f2d2a] transition-colors cursor-pointer"
                >
                  Explore selected work <ArrowDown className="w-4 h-4" />
                </button>
              </Magnet>
              <Magnet>
                <button
                  onClick={() => {
                    setContactSent(false);
                    setContactOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FFFFFF]/90 border border-[#1A1917]/12 text-sm font-medium text-[#1A1917] hover:border-[#1A1917]/30 transition-colors cursor-pointer"
                >
                  Start a project
                </button>
              </Magnet>
              <button
                onClick={() => setServicesOverviewOpen(true)}
                className="px-4 py-3 text-sm font-medium text-[#6B665E] hover:text-[#1A1917] underline underline-offset-4 decoration-[#1A1917]/20 cursor-pointer"
              >
                See what I can build
              </button>
            </div>
          </div>

          {/* Right: Interactive "A day with what I build" Live Notification Stack */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRINGS.gentle, delay: 0.15 }}
              className="bg-[#FFFFFF]/88 backdrop-blur-xl rounded-[28px] border border-[#1A1917]/[0.08] p-5 sm:p-6 shadow-[0_16px_48px_rgba(26,25,23,0.05)]"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#6B665E]">
                  A day with what I build
                </span>
                <span className="text-[11px] text-[#4D7C5F] font-medium flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4D7C5F]" />
                  Live outcomes
                </span>
              </div>

              <div className="space-y-2.5">
                {STUDIO_NOTIFICATIONS.map((item) => {
                  const isActive = activeNotifId === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      layout
                      onClick={() => setActiveNotifId(item.id)}
                      transition={SPRINGS.snappy}
                      className={`w-full text-left p-3.5 rounded-2xl border cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#FAF8F5] border-[#1A1917]/15 shadow-sm'
                          : 'bg-[#FFFFFF] border-[#1A1917]/[0.06] hover:bg-[#FAF8F5]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span
                            style={{ backgroundColor: item.accent }}
                            className="w-2 h-2 rounded-full"
                          />
                          <span className="text-xs font-semibold text-[#1A1917]">{item.title}</span>
                        </div>
                        <span className="font-mono text-[11px] text-[#6B665E]">{item.time}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#6B665E] leading-snug">{item.body}</p>
                      <AnimatePresence>
                        {isActive && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={SPRINGS.gentle}
                            style={{ color: item.accent }}
                            className="mt-2 pt-2 border-t border-[#1A1917]/[0.06] font-mono text-[11px] overflow-hidden"
                          >
                            ✦ {item.impact}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>

        {/* CountUp Trust Strip */}
        <div className="mt-14 pt-8 border-t border-[#1A1917]/[0.08] grid grid-cols-2 md:grid-cols-4 gap-6">
          {TRUST_STATS.map((stat) => (
            <div key={stat.label}>
              <div className="font-serif text-3xl sm:text-4xl text-[#1A1917]">
                <CountUp target={stat.target} prefix={stat.prefix} suffix={stat.suffix} />
              </div>
              <div className="text-xs sm:text-sm text-[#6B665E] mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================== */}
      {/* CHAPTER 01 — SELECTED WORK                                         */}
      {/* ================================================================== */}
      <section
        id="work"
        className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-24 border-t border-[#1A1917]/[0.08]"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="font-mono text-xs text-[#6B665E] tracking-wider mb-3">
              01 · SELECTED WORK
            </div>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">
              <BlurText text="Work that feels" />{' '}
              <span className="font-serif italic font-normal text-[#C96F4B]">effortless.</span>
            </h2>
          </div>

          {/* Framer Motion layoutId Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {['All', 'Websites & Brands', 'AI & Automation', 'Platforms & Apps'].map((tab) => {
              const active = workFilter === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setWorkFilter(tab)}
                  className={`relative px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    active ? 'text-[#FAF8F5]' : 'text-[#6B665E] hover:text-[#1A1917] bg-[#FFFFFF]/80 border border-[#1A1917]/[0.08]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="workFilterPill"
                      transition={SPRINGS.snappy}
                      className="absolute inset-0 rounded-full bg-[#1A1917] -z-0"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={SPRINGS.gentle}
              >
                <SpotlightTiltedCard
                  onClick={() => {
                    setShowTechAccordion(false);
                    setSelectedProject(project);
                  }}
                  className="h-full flex flex-col"
                >
                  <ProjectThumbnail type={project.artwork} accent={project.accent} />
                  <div className="p-6 sm:p-7 flex flex-col justify-between flex-1">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="font-mono text-[11px] text-[#6B665E]">
                          {project.index} · {project.category}
                        </span>
                        <span
                          style={{ color: project.accent, backgroundColor: `${project.accent}16` }}
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-medium"
                        >
                          {project.badge}
                        </span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-medium tracking-tight mb-2">
                        {project.title}
                      </h3>
                      <p className="text-sm text-[#6B665E] leading-relaxed">{project.oneLiner}</p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-[#1A1917]/[0.06] flex items-center justify-between text-xs sm:text-sm font-medium">
                      <span>Read story</span>
                      <ArrowUpRight className="w-4 h-4 text-[#6B665E] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1A1917] transition-transform" />
                    </div>
                  </div>
                </SpotlightTiltedCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* ================================================================== */}
      {/* CHAPTER 02 — HOW WORKING TOGETHER FEELS                            */}
      {/* ================================================================== */}
      <section
        id="craft"
        className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-24 border-t border-[#1A1917]/[0.08]"
      >
        <div className="max-w-2xl mb-12">
          <div className="font-mono text-xs text-[#6B665E] tracking-wider mb-3">
            02 · HOW IT FEELS
          </div>
          <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">
            Less clutter.{' '}
            <span className="font-serif italic font-normal text-[#4D7C5F]">More momentum.</span>
          </h2>
        </div>

        {/* Interactive Draggable Before/After + Tap-to-Automate Simulator */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
          {/* Before / After Slider */}
          <div className="bg-[#FFFFFF]/90 backdrop-blur-md rounded-[28px] border border-[#1A1917]/[0.08] p-6 sm:p-7 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#6B665E]">
                Drag to compare
              </span>
              <span className="text-xs text-[#6B665E] flex items-center gap-1">
                <MoveHorizontal className="w-3.5 h-3.5" /> Before / After
              </span>
            </div>

            <div className="relative h-56 rounded-2xl overflow-hidden border border-[#1A1917]/10 select-none">
              {/* AFTER */}
              <div className="absolute inset-0 bg-[#FAF8F5] p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#4D7C5F] px-2.5 py-0.5 rounded-full bg-[#4D7C5F]/12">
                    After · Calm &amp; Automated
                  </span>
                  <span className="font-mono text-[11px] text-[#4D7C5F]">40+ hrs/wk saved</span>
                </div>
                <div className="space-y-2.5">
                  <div className="p-3 rounded-xl bg-white border border-[#1A1917]/[0.08] flex items-center justify-between text-xs">
                    <span className="font-medium">Custom brand website</span>
                    <span className="text-[#4D7C5F]">Instant loads ✓</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-[#1A1917]/[0.08] flex items-center justify-between text-xs">
                    <span className="font-medium">Incoming leads &amp; follow-ups</span>
                    <span className="text-[#4D7C5F]">Auto-synced ✓</span>
                  </div>
                </div>
              </div>

              {/* BEFORE */}
              <div
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                className="absolute inset-0 bg-[#EAE4D9] p-5 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#C96F4B] px-2.5 py-0.5 rounded-full bg-[#C96F4B]/12">
                    Before · Cluttered &amp; Manual
                  </span>
                  <span className="font-mono text-[11px] text-[#C96F4B]">4.8s load</span>
                </div>
                <div className="space-y-2">
                  <div className="p-2.5 rounded-lg bg-white/70 border border-dashed border-[#C96F4B]/40 text-xs text-[#6B665E]">
                    ⚠ Messy spreadsheets &amp; slow template site
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/70 border border-dashed border-[#C96F4B]/40 text-xs text-[#6B665E]">
                    ⚠ Manual follow-ups eating every evening
                  </div>
                </div>
              </div>

              <div
                style={{ left: `${sliderPos}%` }}
                className="absolute top-0 bottom-0 w-0.5 bg-[#1A1917] pointer-events-none"
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#1A1917] text-white flex items-center justify-center shadow-md">
                  <MoveHorizontal className="w-4 h-4" />
                </div>
              </div>

              <input
                type="range"
                min="8"
                max="92"
                value={sliderPos}
                onChange={(e) => setSliderPos(Number(e.target.value))}
                aria-label="Compare before and after"
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
              />
            </div>
          </div>

          {/* Tap to Automate 4-Step Simulator */}
          <div className="bg-[#FFFFFF]/90 backdrop-blur-md rounded-[28px] border border-[#1A1917]/[0.08] p-6 sm:p-7 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#6B665E]">
                Tap to automate
              </span>
              <span className="font-mono text-xs text-[#4D7C5F] font-medium">
                {hoursSaved}+ hrs/wk reclaimed
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 my-2">
              {[
                { step: 1, label: '1. Client inquiry' },
                { step: 2, label: '2. AI qualification' },
                { step: 3, label: '3. Calendar & CRM' },
                { step: 4, label: '4. Warm reply sent' },
              ].map((item) => {
                const done = workflowStep >= item.step;
                return (
                  <motion.div
                    key={item.step}
                    animate={{ scale: done ? 1.02 : 1 }}
                    transition={SPRINGS.bouncy}
                    className={`p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between transition-colors ${
                      done
                        ? 'bg-[#4D7C5F]/12 border-[#4D7C5F]/30 text-[#1A1917]'
                        : 'bg-[#FAF8F5] border-[#1A1917]/[0.06] text-[#6B665E]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {done && <Check className="w-3.5 h-3.5 text-[#4D7C5F]" />}
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <p className="text-xs text-[#6B665E]">Watch a real automation run in 2 seconds.</p>
              <Magnet>
                <button
                  onClick={runWorkflowSim}
                  className="px-4 py-2.5 rounded-full bg-[#1A1917] text-[#FAF8F5] text-xs font-medium hover:bg-[#2f2d2a] cursor-pointer shrink-0"
                >
                  {isRunningFlow ? 'Running...' : 'Run workflow ✦'}
                </button>
              </Magnet>
            </div>
          </div>
        </div>

        {/* 3 Freelance Service Cards (Each opens smooth Service Details Pop-up) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <motion.button
                key={svc.id}
                type="button"
                onClick={() => setSelectedService(svc)}
                whileHover={{ y: -4 }}
                transition={SPRINGS.gentle}
                className="text-left bg-[#FFFFFF]/90 backdrop-blur-md rounded-[24px] border border-[#1A1917]/[0.08] p-6 flex flex-col justify-between cursor-pointer hover:shadow-[0_16px_40px_rgba(26,25,23,0.06)]"
              >
                <div>
                  <div
                    style={{ backgroundColor: `${svc.accent}15`, color: svc.accent }}
                    className="w-10 h-10 rounded-2xl flex items-center justify-center mb-4"
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-medium tracking-tight mb-2">{svc.title}</h3>
                  <p className="text-sm text-[#6B665E] leading-relaxed">{svc.short}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#1A1917]/[0.06] flex items-center justify-between text-xs font-medium text-[#1A1917]">
                  <span className="font-mono text-[#6B665E]">{svc.timeline}</span>
                  <span className="inline-flex items-center gap-1">
                    View details <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* ================================================================== */}
      {/* CHAPTER 03 — TACTILE PLAYGROUND                                    */}
      {/* ================================================================== */}
      <section
        id="playground"
        className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-24 border-t border-[#1A1917]/[0.08]"
      >
        <div className="mb-10">
          <div className="font-mono text-xs text-[#6B665E] tracking-wider mb-3">
            03 · TACTILE PLAYGROUND
          </div>
          <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">
            Playful details{' '}
            <span className="font-serif italic font-normal text-[#B5833B]">worth touching.</span>
          </h2>
        </div>

        {/* Magnetic Spring Letter Ribbon: P I Y U S H */}
        <div className="bg-[#FFFFFF]/90 backdrop-blur-md rounded-[28px] border border-[#1A1917]/[0.08] p-8 sm:p-10 mb-6 text-center">
          <div className="flex items-center justify-center gap-3 sm:gap-8 select-none">
            {PLAYGROUND_LETTERS.map((item, idx) => {
              const isActive = activeLetterIdx === idx;
              return (
                <motion.button
                  key={item.char}
                  type="button"
                  onMouseEnter={() => setActiveLetterIdx(idx)}
                  onClick={() => setActiveLetterIdx(idx)}
                  animate={{
                    y: isActive ? -14 : 0,
                    rotate: isActive ? (idx % 2 === 0 ? -7 : 7) : 0,
                    scale: isActive ? 1.15 : 1,
                    color: isActive ? item.color : '#1A1917',
                  }}
                  transition={SPRINGS.bouncy}
                  className="font-serif text-5xl sm:text-7xl md:text-8xl cursor-pointer focus:outline-none"
                >
                  {item.char}
                </motion.button>
              );
            })}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeLetterIdx}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={SPRINGS.gentle}
              className="mt-6 pt-5 border-t border-[#1A1917]/[0.06] max-w-md mx-auto"
            >
              <span
                style={{ color: PLAYGROUND_LETTERS[activeLetterIdx].color }}
                className="font-mono text-xs uppercase tracking-wider font-medium"
              >
                {PLAYGROUND_LETTERS[activeLetterIdx].char} — {PLAYGROUND_LETTERS[activeLetterIdx].title}
              </span>
              <p className="text-sm text-[#6B665E] mt-1">
                {PLAYGROUND_LETTERS[activeLetterIdx].caption}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Side-by-Side: ThreePlaygroundSculpture + BounceCards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ThreePlaygroundSculpture />
          <BounceCards cards={SKETCHBOOK_CARDS} />
        </div>
      </section>

      {/* ================================================================== */}
      {/* CHAPTER 04 — JOURNEY, LEADERSHIP & RECOGNITION                     */}
      {/* ================================================================== */}
      <section
        id="journey"
        className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-24 border-t border-[#1A1917]/[0.08]"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="font-mono text-xs text-[#6B665E] tracking-wider mb-3">
              04 · JOURNEY &amp; HONORS
            </div>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">
              Rooted in Pune.{' '}
              <span className="font-serif italic font-normal text-[#5B6C8F]">
                Shipping everywhere.
              </span>
            </h2>
          </div>

          <button
            onClick={() => setSkillsOpen(true)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1A1917] border-b border-[#1A1917]/30 pb-0.5 hover:border-[#1A1917] cursor-pointer self-start md:self-auto"
          >
            View full toolkit &amp; skills <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {/* Editorial Timeline */}
        <div className="bg-[#FFFFFF]/90 backdrop-blur-md rounded-[28px] border border-[#1A1917]/[0.08] divide-y divide-[#1A1917]/[0.06] overflow-hidden mb-10">
          {JOURNEY_ROWS.map((row) => (
            <motion.div
              key={row.org}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={SPRINGS.gentle}
              className="p-6 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start hover:bg-[#FAF8F5]/70 transition-colors"
            >
              <div className="md:col-span-3 font-mono text-xs text-[#6B665E] pt-1">{row.period}</div>
              <div className="md:col-span-9 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-base sm:text-lg font-medium">{row.role}</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-[#F4F0E8] text-[#6B665E]">
                    {row.badge}
                  </span>
                </div>
                <div className="text-sm text-[#6B665E]">{row.org}</div>
                <p className="text-sm text-[#6B665E] leading-relaxed pt-1">{row.summary}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Recognition & Awards Pill Grid (Clickable for Pop-up Detail) */}
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#6B665E] mb-3">
            Recognition &amp; Awards (click any for story)
          </div>
          <div className="flex flex-wrap gap-2">
            {RECOGNITIONS.map((award) => (
              <motion.button
                key={award.title}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={SPRINGS.snappy}
                onClick={() => setSelectedAward(award)}
                className="px-4 py-2 rounded-full bg-[#FFFFFF]/90 border border-[#1A1917]/[0.08] text-xs sm:text-sm text-[#1A1917] hover:border-[#1A1917]/25 cursor-pointer"
              >
                ✦ {award.title}
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* CHAPTER 05 — WARM INVITATION & FOOTER                              */}
      {/* ================================================================== */}
      <section
        id="contact"
        className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 py-24 sm:py-28 border-t border-[#1A1917]/[0.08] text-center"
      >
        <div className="font-mono text-xs text-[#6B665E] tracking-wider mb-4">05 · SAY HI</div>
        <h2 className="text-4xl sm:text-6xl font-medium tracking-tight leading-tight mb-5">
          Have an idea that deserves to feel{' '}
          <span className="font-serif italic font-normal text-[#C96F4B]">effortless?</span>
        </h2>
        <p className="text-base sm:text-lg text-[#6B665E] max-w-xl mx-auto leading-relaxed mb-9">
          Whether it&apos;s a serene brand website, a custom web app, or an automation that gives
          your team back 40+ hours a week — let&apos;s chat.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-14">
          <Magnet>
            <button
              onClick={() => {
                setContactSent(false);
                setContactOpen(true);
              }}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1A1917] text-[#FAF8F5] text-sm font-medium hover:bg-[#2f2d2a] cursor-pointer"
            >
              Start a project <ArrowRight className="w-4 h-4" />
            </button>
          </Magnet>

          <button
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#FFFFFF]/90 border border-[#1A1917]/12 text-sm font-medium text-[#1A1917] hover:border-[#1A1917]/30 cursor-pointer"
          >
            <Mail className="w-4 h-4 text-[#6B665E]" />
            <span>piyushjadhavyt@gmail.com</span>
            <Copy className="w-3.5 h-3.5 text-[#6B665E]" />
          </button>
        </div>

        <footer className="pt-8 border-t border-[#1A1917]/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[#6B665E]">
          <p>Crafted with calm precision by Piyush Jadhav · Pune, India.</p>
          <div className="flex items-center gap-5">
            <a
              href="https://github.com/PIYU5H5"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1A1917] transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/piyush-jadhav5/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1A1917] transition-colors"
            >
              LinkedIn
            </a>
            <a
              href="https://leetcode.com/u/Piyush_op/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1A1917] transition-colors"
            >
              LeetCode
            </a>
          </div>
        </footer>
      </section>

      {/* FLOATING SPRING DOCK */}
      <FloatingSpringDock
        activeChapterId={activeChapterId}
        onSelect={scrollToSection}
        onOpenContact={() => {
          setContactSent(false);
          setContactOpen(true);
        }}
      />

      {/* SPRING TOAST NOTIFICATION */}
      <AnimatePresence>
        {toastText && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={SPRINGS.snappy}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[100] px-4 py-2 rounded-full bg-[#1A1917] text-[#FAF8F5] text-xs font-medium shadow-lg"
          >
            {toastText}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================================================================== */}
      {/* POP-UP 1: PROJECT CASE STUDY MODAL                                 */}
      {/* ================================================================== */}
      <SmoothModal
        open={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        maxWidth="max-w-2xl"
      >
        {selectedProject && (
          <div className="p-6 sm:p-9 space-y-6">
            <div>
              <div className="font-mono text-xs text-[#6B665E] mb-2">
                {selectedProject.index} · {selectedProject.category} · {selectedProject.period}
              </div>
              <h3 className="text-2xl sm:text-4xl font-medium tracking-tight">
                {selectedProject.title}
              </h3>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {selectedProject.metrics.map((m) => (
                <div
                  key={m.label}
                  className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#1A1917]/[0.06] text-center"
                >
                  <div
                    style={{ color: selectedProject.accent }}
                    className="text-lg sm:text-2xl font-semibold"
                  >
                    {m.value}
                  </div>
                  <div className="text-[11px] text-[#6B665E] mt-0.5">{m.label}</div>
                </div>
              ))}
            </div>

            <div className="space-y-4 text-sm sm:text-base text-[#6B665E] leading-relaxed">
              <div>
                <h4 className="font-mono text-xs uppercase tracking-wider text-[#1A1917] mb-1">
                  The Challenge
                </h4>
                <p>{selectedProject.problem}</p>
              </div>
              <div>
                <h4 className="font-mono text-xs uppercase tracking-wider text-[#1A1917] mb-1">
                  What I Crafted
                </h4>
                <p>{selectedProject.solution}</p>
              </div>
              <div>
                <h4 className="font-mono text-xs uppercase tracking-wider text-[#1A1917] mb-1">
                  The Result
                </h4>
                <p>{selectedProject.impact}</p>
              </div>
            </div>

            {selectedProject.showcaseSites && (
              <div className="space-y-2.5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#6B665E]">
                  Explore all 5 live websites
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedProject.showcaseSites.map((site) => (
                    <a
                      key={site.url}
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#1A1917]/[0.08] flex items-center justify-between hover:border-[#1A1917]/25 transition-colors"
                    >
                      <div>
                        <div className="text-sm font-medium text-[#1A1917]">{site.name}</div>
                        <div className="text-xs text-[#6B665E]">{site.desc}</div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-[#6B665E] shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {selectedProject.demoLinks && (
              <div className="space-y-2.5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#6B665E]">
                  Published LinkedIn Workflow Demos
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedProject.demoLinks.map((demo) => (
                    <a
                      key={demo.url}
                      href={demo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#1A1917]/[0.08] flex items-center justify-between text-xs sm:text-sm font-medium text-[#1A1917] hover:border-[#1A1917]/25 transition-colors"
                    >
                      <span>{demo.name}</span>
                      <ArrowUpRight className="w-4 h-4 text-[#4D7C5F]" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {selectedProject.liveUrl && (
                <a
                  href={selectedProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A1917] text-[#FAF8F5] text-sm font-medium"
                >
                  Visit Live Site <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
              {selectedProject.githubUrl && (
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FAF8F5] border border-[#1A1917]/12 text-sm font-medium text-[#1A1917]"
                >
                  View GitHub <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </div>

            {/* Discreet Technical Accordion */}
            <div className="pt-4 border-t border-[#1A1917]/[0.08]">
              <button
                onClick={() => setShowTechAccordion((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-mono text-[#6B665E] hover:text-[#1A1917] cursor-pointer"
              >
                <span>Under the hood (for technical teams)</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${showTechAccordion ? 'rotate-180' : ''}`}
                />
              </button>
              <AnimatePresence>
                {showTechAccordion && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={SPRINGS.gentle}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 p-4 rounded-2xl bg-[#FAF8F5] border border-[#1A1917]/[0.08] space-y-3 text-xs">
                      <div className="flex flex-wrap gap-1.5">
                        {selectedProject.stack.map((t) => (
                          <span
                            key={t}
                            className="px-2.5 py-1 rounded-full bg-[#FFFFFF] border border-[#1A1917]/[0.08]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <p className="text-[#6B665E] leading-relaxed">
                        {selectedProject.architecture}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </SmoothModal>

      {/* ================================================================== */}
      {/* POP-UP 2: SERVICE DETAILS MODAL                                    */}
      {/* ================================================================== */}
      <SmoothModal
        open={Boolean(selectedService)}
        onClose={() => setSelectedService(null)}
        maxWidth="max-w-lg"
      >
        {selectedService && (
          <div className="p-6 sm:p-8 space-y-5">
            <span
              style={{ color: selectedService.accent }}
              className="font-mono text-xs uppercase tracking-wider"
            >
              Typical Timeline · {selectedService.timeline}
            </span>
            <h3 className="text-2xl sm:text-3xl font-medium tracking-tight">
              {selectedService.title}
            </h3>
            <p className="text-sm text-[#6B665E] leading-relaxed">{selectedService.idealFor}</p>

            <div className="space-y-2.5 pt-1">
              {selectedService.deliverables.map((d) => (
                <div
                  key={d}
                  className="p-3 rounded-xl bg-[#FAF8F5] border border-[#1A1917]/[0.06] text-sm flex items-center gap-2.5"
                >
                  <Check className="w-4 h-4 text-[#4D7C5F] shrink-0" />
                  <span>{d}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                setContactTopic(selectedService.title);
                setSelectedService(null);
                setContactSent(false);
                setContactOpen(true);
              }}
              className="w-full py-3 rounded-full bg-[#1A1917] text-[#FAF8F5] text-sm font-medium cursor-pointer"
            >
              Inquire about this
            </button>
          </div>
        )}
      </SmoothModal>

      {/* ================================================================== */}
      {/* POP-UP 3: SERVICES OVERVIEW MODAL (FROM HERO)                      */}
      {/* ================================================================== */}
      <SmoothModal
        open={servicesOverviewOpen}
        onClose={() => setServicesOverviewOpen(false)}
        maxWidth="max-w-2xl"
      >
        <div className="p-6 sm:p-8 space-y-5">
          <div>
            <div className="font-mono text-xs text-[#6B665E] mb-1">WHAT I CAN BUILD</div>
            <h3 className="text-2xl sm:text-3xl font-medium tracking-tight">
              Three ways we can work together.
            </h3>
          </div>
          <div className="space-y-3">
            {SERVICES.map((svc) => (
              <button
                key={svc.id}
                onClick={() => {
                  setServicesOverviewOpen(false);
                  setSelectedService(svc);
                }}
                className="w-full text-left p-4 rounded-2xl bg-[#FAF8F5] border border-[#1A1917]/[0.08] hover:border-[#1A1917]/25 flex items-center justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="text-base font-medium text-[#1A1917]">{svc.title}</div>
                  <div className="text-xs text-[#6B665E] mt-0.5">{svc.short}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#6B665E] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </SmoothModal>

      {/* ================================================================== */}
      {/* POP-UP 4: AWARD DETAIL MODAL                                       */}
      {/* ================================================================== */}
      <SmoothModal
        open={Boolean(selectedAward)}
        onClose={() => setSelectedAward(null)}
        maxWidth="max-w-md"
      >
        {selectedAward && (
          <div className="p-6 sm:p-8 space-y-3">
            <div className="font-mono text-xs text-[#C96F4B] uppercase tracking-wider">
              Recognition
            </div>
            <h3 className="text-2xl font-medium tracking-tight">{selectedAward.title}</h3>
            <div className="text-xs font-mono text-[#6B665E]">{selectedAward.org}</div>
            <p className="text-sm sm:text-base text-[#6B665E] leading-relaxed pt-2">
              {selectedAward.desc}
            </p>
          </div>
        )}
      </SmoothModal>

      {/* ================================================================== */}
      {/* POP-UP 5: CAPABILITIES & SKILLS MODAL (WITH LEETCODE BREAKDOWN)    */}
      {/* ================================================================== */}
      <SmoothModal open={skillsOpen} onClose={() => setSkillsOpen(false)} maxWidth="max-w-2xl">
        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <div className="font-mono text-xs text-[#6B665E] mb-1">FULL TOOLKIT</div>
            <h3 className="text-2xl sm:text-3xl font-medium tracking-tight">
              Capabilities &amp; Craft.
            </h3>
          </div>

          <div className="space-y-4">
            {CAPABILITIES.map((cat) => (
              <div
                key={cat.group}
                className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#1A1917]/[0.08] space-y-3"
              >
                <div>
                  <h4 className="text-base font-medium text-[#1A1917]">{cat.group}</h4>
                  <p className="text-xs text-[#6B665E]">{cat.desc}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {cat.skills.map((s) => (
                    <div key={s.name} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[#1A1917]">{s.name}</span>
                        <span className="font-mono text-[#6B665E]">{s.level}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#1A1917]/10 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${s.level}%` }}
                          transition={SPRINGS.silk}
                          style={{ backgroundColor: cat.accent }}
                          className="h-full rounded-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* LeetCode Breakdown */}
          <div className="p-5 rounded-2xl bg-[#F4F0E8] border border-[#1A1917]/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-[#1A1917]">
                Problem Solving · 200+ LeetCode (@Piyush_op)
              </div>
              <div className="text-xs text-[#6B665E] mt-0.5">
                Dynamic Programming · Trees &amp; Graphs · Two Pointers · Binary Search
              </div>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs shrink-0">
              <span className="px-2.5 py-1 rounded-full bg-white text-[#4D7C5F]">80 Easy</span>
              <span className="px-2.5 py-1 rounded-full bg-white text-[#B5833B]">105 Med</span>
              <span className="px-2.5 py-1 rounded-full bg-white text-[#C96F4B]">15+ Hard</span>
            </div>
          </div>
        </div>
      </SmoothModal>

      {/* ================================================================== */}
      {/* POP-UP 6: SMOOTH CONTACT MODAL                                     */}
      {/* ================================================================== */}
      <SmoothModal open={contactOpen} onClose={() => setContactOpen(false)} maxWidth="max-w-lg">
        <div className="p-6 sm:p-8">
          {contactSent ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={SPRINGS.bouncy}
              className="py-8 text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-full bg-[#4D7C5F]/15 text-[#4D7C5F] flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-medium">
                Wonderful to meet you, {contactForm.name}.
              </h3>
              <p className="text-sm text-[#6B665E] max-w-sm mx-auto leading-relaxed">
                Your note about <strong className="text-[#1A1917]">{contactTopic}</strong> ({contactBudget}) is ready to send.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href={`mailto:piyushjadhavyt@gmail.com?subject=${encodeURIComponent(
                    `${contactTopic} (${contactBudget}) — from ${contactForm.name}`
                  )}&body=${encodeURIComponent(
                    `Hi Piyush,\n\nName: ${contactForm.name}\nEmail: ${contactForm.email}\nProject: ${contactTopic}\nTimeline: ${contactBudget}\n\nMessage:\n${contactForm.message}`
                  )}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A1917] text-[#FAF8F5] text-sm font-medium"
                >
                  <Mail className="w-4 h-4" /> Open Email App
                </a>
                <button
                  onClick={() => setContactOpen(false)}
                  className="px-4 py-2.5 rounded-full border border-[#1A1917]/15 text-sm text-[#6B665E] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!contactForm.name.trim() || !contactForm.email.trim()) return;
                setContactSent(true);
              }}
              className="space-y-5"
            >
              <div>
                <div className="font-mono text-xs text-[#6B665E] mb-1">START A PROJECT</div>
                <h3 className="text-2xl sm:text-3xl font-medium tracking-tight">
                  Tell me what you&apos;re dreaming up.
                </h3>
              </div>

              <div>
                <label className="block text-xs text-[#6B665E] mb-2">Project type</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Website & Brand',
                    'Custom Web App',
                    'AI & Automation',
                    'Internship / Role',
                  ].map((topic) => {
                    const active = contactTopic === topic;
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => setContactTopic(topic)}
                        className={`px-3.5 py-1.5 rounded-full text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1A1917] text-[#FAF8F5] border-[#1A1917]'
                            : 'bg-[#FAF8F5] text-[#6B665E] border-[#1A1917]/[0.08]'
                        }`}
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#6B665E] mb-2">Ideal timeline</label>
                <div className="flex flex-wrap gap-2">
                  {['1 – 2 weeks', '2 – 4 weeks', '1 – 2 months', 'Flexible'].map((t) => {
                    const active = contactBudget === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setContactBudget(t)}
                        className={`px-3 py-1 rounded-full text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#4D7C5F] text-[#FAF8F5] border-[#4D7C5F]'
                            : 'bg-[#FAF8F5] text-[#6B665E] border-[#1A1917]/[0.08]'
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs text-[#6B665E] mb-1">Your name *</label>
                  <input
                    required
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder="Alex Rivera"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#1A1917]/10 text-sm outline-none focus:border-[#1A1917]/40"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6B665E] mb-1">Email address *</label>
                  <input
                    required
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    placeholder="alex@studio.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#1A1917]/10 text-sm outline-none focus:border-[#1A1917]/40"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#6B665E] mb-1">Short message</label>
                <textarea
                  rows={3}
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  placeholder="Share a quick overview of your idea or goals..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#1A1917]/10 text-sm outline-none focus:border-[#1A1917]/40 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#1A1917] text-[#FAF8F5] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#2f2d2a] cursor-pointer"
              >
                Send message <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </SmoothModal>
    </div>
  );
}