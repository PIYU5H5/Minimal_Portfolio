import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Leaf,
  Mail,
  Moon,
  MoveHorizontal,
  Pause,
  Play,
  Sun,
} from 'lucide-react';
import { AutumnLeaves } from './components/AutumnLeaves';
import { ContactModal } from './components/ContactModal';
import { FloatingSpringDock } from './components/FloatingSpringDock';
import { IntroCurtain } from './components/IntroCurtain';
import { MagneticCursor } from './components/MagneticCursor';
import {
  BounceCards,
  CountUp,
  Magnet,
  RotatingText,
  SpotlightTiltedCard,
} from './components/InteractivePrimitives';
import {
  AwardModal,
  ProjectModal,
  ServiceDetailModal,
  ServicesOverviewModal,
  SkillsModal,
} from './components/modals/PortfolioModals';
import { ProjectThumbnail } from './components/ProjectThumbnail';
import {
  CHAPTERS,
  IDENTITY_FACETS,
  JOURNEY_ROWS,
  OWNER_EMAIL,
  PLAYGROUND_LETTERS,
  PROJECTS,
  RECOGNITIONS,
  SERVICES,
  SKETCHBOOK_CARDS,
  TRUST_STATS,
} from './data/portfolio';
import { useActiveChapter } from './hooks/useActiveChapter';
import { useLenisScroll } from './hooks/useLenisScroll';
import { useTheme } from './hooks/useTheme';
import { EASE_SILK, SPRINGS } from './lib/motion';
import type { Project, Recognition, ServiceItem } from './types/portfolio';

const ThreeSilkBackdrop = lazy(() => import('./components/ThreeSilkBackdrop'));
const ThreePlaygroundSculpture = lazy(() => import('./components/ThreePlaygroundSculpture'));
const InteractiveKoiPond = lazy(() => import('./components/InteractiveKoiPond'));

const WORK_FILTERS = ['All', 'Websites & Brands', 'AI & Automation', 'Platforms & Apps'] as const;

export default function App() {
  const { isDark, toggleTheme } = useTheme();

  const [introVisible, setIntroVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [siteRevealed, setSiteRevealed] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [facetIdx, setFacetIdx] = useState(0);
  const [autoCyclePaused, setAutoCyclePaused] = useState(false);
  const [leavesEnabled, setLeavesEnabled] = useState(true);

  const [workFilter, setWorkFilter] = useState<(typeof WORK_FILTERS)[number]>('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedAward, setSelectedAward] = useState<Recognition | null>(null);
  const [skillsOpen, setSkillsOpen] = useState(false);
  const [servicesOverviewOpen, setServicesOverviewOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactTopic, setContactTopic] = useState('Website & Brand');

  const [demoTab, setDemoTab] = useState<'compare' | 'automate'>('compare');
  const [sliderPos, setSliderPos] = useState(52);
  const [workflowStep, setWorkflowStep] = useState(0);
  const [isRunningFlow, setIsRunningFlow] = useState(false);
  const [hoursSaved, setHoursSaved] = useState(40);
  const flowTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const [activeLetterIdx, setActiveLetterIdx] = useState(0);
  const [toastText, setToastText] = useState('');
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const anyModalOpen = Boolean(
    selectedProject ||
      selectedService ||
      selectedAward ||
      skillsOpen ||
      servicesOverviewOpen ||
      contactOpen
  );

  const { scrollToSection } = useLenisScroll(introVisible || anyModalOpen);
  const activeChapterId = useActiveChapter(CHAPTERS);

  const [supportsScrollTimeline] = useState(() =>
    typeof window !== 'undefined' && typeof CSS !== 'undefined'
      ? CSS.supports('animation-timeline', 'scroll()')
      : false
  );
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, SPRINGS.silk);

  useEffect(() => {
    if (!siteRevealed || autoCyclePaused || anyModalOpen) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const facetTimer = setInterval(() => {
      setFacetIdx((prev) => (prev + 1) % IDENTITY_FACETS.length);
    }, 3600);

    return () => clearInterval(facetTimer);
  }, [siteRevealed, autoCyclePaused, anyModalOpen]);

  useEffect(() => {
    return () => {
      flowTimersRef.current.forEach(clearTimeout);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleIntroEnter = useCallback(() => {
    setSiteRevealed(true);
    setIntroVisible(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleIntroExited = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const triggerToast = useCallback((msg: string) => {
    setToastText(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastText(''), 2600);
  }, []);

  const handleCopyEmail = useCallback(() => {
    navigator.clipboard?.writeText(OWNER_EMAIL);
    triggerToast(`Copied ${OWNER_EMAIL}`);
  }, [triggerToast]);

  const openContact = useCallback((topic?: string) => {
    if (topic) setContactTopic(topic);
    setContactOpen(true);
  }, []);

  const runWorkflowSim = useCallback(() => {
    if (isRunningFlow) return;
    flowTimersRef.current.forEach(clearTimeout);
    setIsRunningFlow(true);
    setWorkflowStep(1);
    flowTimersRef.current = [
      setTimeout(() => setWorkflowStep(2), 450),
      setTimeout(() => setWorkflowStep(3), 900),
      setTimeout(() => {
        setWorkflowStep(4);
        setHoursSaved((h) => h + 2);
      }, 1350),
      setTimeout(() => setIsRunningFlow(false), 2100),
    ];
  }, [isRunningFlow]);

  const filteredProjects = useMemo(() => {
    if (workFilter === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.category === workFilter);
  }, [workFilter]);

  const currentFacet = IDENTITY_FACETS[facetIdx];
  const showFloatingDock = siteRevealed && activeChapterId !== 'cover';

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] selection:bg-[#E4AE6B]/28 relative pb-[calc(6.5rem+env(safe-area-inset-bottom))] transition-colors duration-500">
      {/* Subtle analog rice-paper / warm-felt grain */}
      <div aria-hidden="true" className="paper-grain" />

      {/* Warm lantern ambient halo in dusk/evening mode */}
      <div aria-hidden="true" className="dusk-lantern-glow" />

      {/* Organic drifting autumn leaves */}
      <AutumnLeaves enabled={leavesEnabled && siteRevealed} isDark={isDark} />

      {/* Smooth magnetic dot cursor that flows into nearby buttons */}
      <MagneticCursor isDark={isDark} />

      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      {/* Minimal First-Load Intro Curtain */}
      <IntroCurtain
        visible={introVisible}
        onEnter={handleIntroEnter}
        onExited={handleIntroExited}
      />

      {/* Reading progress hairline */}
      {siteRevealed &&
        (supportsScrollTimeline ? (
          <div
            aria-hidden="true"
            className="scroll-progress-native fixed top-0 left-0 right-0 h-[2px] bg-[var(--amber)] z-[80]"
          />
        ) : (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
            className="fixed top-0 left-0 right-0 h-[2px] bg-[var(--amber)] z-[80]"
          />
        ))}

      {/* Serene Three.js WebGL ambient backdrop */}
      <Suspense fallback={null}>
        <ThreeSilkBackdrop isDark={isDark} />
      </Suspense>

      {/* Ultra-minimal Top Navigation with Day/Dusk toggle */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={siteRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
        transition={{ duration: 0.7, delay: 0.18, ease: EASE_SILK }}
        className="fixed top-[max(0.85rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-1.5rem)] sm:w-[92%] max-w-5xl"
      >
        <nav
          aria-label="Primary"
          className="surface-calm flex items-center justify-between gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-full backdrop-blur-xl border"
        >
          <button
            type="button"
            onClick={() => scrollToSection('cover')}
            className="font-semibold text-sm tracking-tight text-[var(--ink)] cursor-pointer pl-1 whitespace-nowrap shrink-0"
          >
            Piyush Jadhav
          </button>

          <div className="hidden md:flex items-center gap-7 text-sm text-[var(--muted)]">
            {[
              { id: 'work', label: 'Work' },
              { id: 'craft', label: 'Services' },
              { id: 'playground', label: 'Pond & Play' },
              { id: 'journey', label: 'Journey' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to sunlit day mode' : 'Switch to evening dusk mode'}
              title={isDark ? 'Day mode' : 'Dusk mode'}
              className="w-9 h-9 rounded-full bg-[var(--sand)] hover:bg-[var(--sand-hover)] border border-[var(--border)] flex items-center justify-center text-[var(--ink)] transition-colors cursor-pointer shrink-0"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isDark ? (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -60, opacity: 0, scale: 0.6 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 60, opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.25, ease: EASE_SILK }}
                    className="inline-flex text-[var(--amber)]"
                  >
                    <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ rotate: 60, opacity: 0, scale: 0.6 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: -60, opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.25, ease: EASE_SILK }}
                    className="inline-flex text-[var(--ink)]"
                  >
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <Magnet>
              <button
                type="button"
                onClick={() => openContact()}
                className="btn-primary px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium cursor-pointer"
              >
                Contact
              </button>
            </Magnet>
          </div>
        </nav>
      </motion.header>

      <main id="main-content" tabIndex={-1} className="outline-none">
        {/* HERO — Calm, Centered, Generous Whitespace */}
        <section
          id="cover"
          className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 min-h-[100svh] flex flex-col justify-center pt-24 sm:pt-28 pb-12 sm:pb-16 text-center"
        >
          <div className="space-y-6 sm:space-y-7">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={siteRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.65, delay: 0.22, ease: EASE_SILK }}
              className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--sage)] status-pulse shrink-0" />
              Pune, India · Available for select projects
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={siteRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.8, delay: 0.3, ease: EASE_SILK }}
              className="text-[clamp(1.95rem,7.2vw,4rem)] font-medium tracking-tight leading-[1.14] text-[var(--ink)]"
            >
              Hi, I&apos;m Piyush — a{' '}
              <RotatingText
                facet={currentFacet}
                facets={IDENTITY_FACETS}
                onClick={() => setFacetIdx((i) => (i + 1) % IDENTITY_FACETS.length)}
              />
              <span className="block mt-1">crafting calm, fast websites.</span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={siteRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.7, delay: 0.4, ease: EASE_SILK }}
              className="flex flex-col items-center gap-2"
            >
              <div className="grid place-items-center text-sm sm:text-base text-[var(--muted)] max-w-lg min-h-[2.8rem]">
                {IDENTITY_FACETS.map((item) => (
                  <span
                    key={`note-sizer-${item.id}`}
                    aria-hidden="true"
                    className="col-start-1 row-start-1 invisible pointer-events-none select-none"
                  >
                    {item.note}
                  </span>
                ))}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={currentFacet.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={SPRINGS.gentle}
                    className="col-start-1 row-start-1"
                  >
                    {currentFacet.note}
                  </motion.span>
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={() => setAutoCyclePaused((p) => !p)}
                aria-label={autoCyclePaused ? 'Play rotating intro' : 'Pause rotating intro'}
                className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                {autoCyclePaused ? (
                  <>
                    <Play className="w-2.5 h-2.5" aria-hidden="true" /> Resume
                  </>
                ) : (
                  <>
                    <Pause className="w-2.5 h-2.5" aria-hidden="true" /> Pause
                  </>
                )}
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={siteRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.7, delay: 0.48, ease: EASE_SILK }}
              className="flex flex-wrap items-center justify-center gap-3.5 pt-2"
            >
              <Magnet>
                <button
                  type="button"
                  onClick={() => scrollToSection('work')}
                  className="btn-primary inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-medium cursor-pointer"
                >
                  View work <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </button>
              </Magnet>
              <Magnet>
                <button
                  type="button"
                  onClick={() => openContact()}
                  className="surface-solid inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[var(--border-strong)] text-sm font-medium hover:border-[var(--amber)] transition-colors cursor-pointer"
                >
                  Start a project
                </button>
              </Magnet>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={siteRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.75, delay: 0.58, ease: EASE_SILK }}
            className="mt-14 sm:mt-20 pt-8 border-t border-[var(--border)] grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8"
          >
            {TRUST_STATS.map((stat) => (
              <div key={stat.label}>
                <div className="font-serif text-3xl sm:text-4xl text-[var(--ink)]">
                  <CountUp target={stat.target} prefix={stat.prefix} suffix={stat.suffix} />
                </div>
                <div className="text-xs text-[var(--muted)] mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </section>

        {/* SELECTED WORK */}
        <section
          id="work"
          className="cv-auto relative z-10 max-w-5xl mx-auto px-4 sm:px-8 py-16 sm:py-24 border-t border-[var(--border)]"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: EASE_SILK }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14"
          >
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)] mb-3">
                Selected Work
              </div>
              <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-[var(--ink)]">
                Made to feel{' '}
                <span className="font-serif italic font-normal text-[var(--clay)]">effortless.</span>
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter projects">
              {WORK_FILTERS.map((tab) => {
                const active = workFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setWorkFilter(tab)}
                    className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'text-[var(--btn-ink)]'
                        : 'text-[var(--muted)] hover:text-[var(--ink)] bg-[var(--surface)] border border-[var(--border)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="workFilterPill"
                        transition={SPRINGS.snappy}
                        className="absolute inset-0 rounded-full bg-[var(--btn-bg)] z-0"
                      />
                    )}
                    <span className="relative z-10">
                      {tab === 'Websites & Brands' ? 'Websites' : tab}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-7">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project) => (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.45, ease: EASE_SILK }}
                >
                  <SpotlightTiltedCard
                    label={`Open case study for ${project.title}`}
                    onClick={() => setSelectedProject(project)}
                    className="h-full flex flex-col"
                  >
                    <ProjectThumbnail type={project.artwork} accent={project.accent} />
                    <div className="p-6 flex flex-col justify-between flex-1">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <span className="font-mono text-[11px] text-[var(--muted)]">
                            {project.category}
                          </span>
                          <span
                            style={{ color: project.accent }}
                            className="font-mono text-[11px] font-medium"
                          >
                            {project.badge}
                          </span>
                        </div>
                        <h3 className="text-xl font-medium tracking-tight mb-2 text-[var(--ink)]">
                          {project.title}
                        </h3>
                        <p className="text-sm text-[var(--muted)] leading-relaxed">
                          {project.oneLiner}
                        </p>
                      </div>
                      <div className="mt-5 flex items-center justify-between text-xs font-medium text-[var(--ink)]">
                        <span>Read story</span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="w-4 h-4 text-[var(--muted)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--amber)] transition-all"
                        />
                      </div>
                    </div>
                  </SpotlightTiltedCard>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </section>

        {/* SERVICES + SINGLE CLEAN INTERACTIVE LAB */}
        <section
          id="craft"
          className="cv-auto relative z-10 max-w-5xl mx-auto px-4 sm:px-8 py-16 sm:py-24 border-t border-[var(--border)]"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: EASE_SILK }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12"
          >
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)] mb-3">
                Services
              </div>
              <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-[var(--ink)]">
                Less clutter.{' '}
                <span className="font-serif italic font-normal text-[var(--sage)]">
                  More momentum.
                </span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setServicesOverviewOpen(true)}
              className="text-sm text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4 decoration-[var(--border-strong)] cursor-pointer self-start sm:self-auto"
            >
              Compare all three
            </button>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
            {SERVICES.map((svc, idx) => {
              const Icon = svc.icon;
              return (
                <motion.button
                  key={svc.id}
                  type="button"
                  onClick={() => setSelectedService(svc)}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: idx * 0.06, ease: EASE_SILK }}
                  whileHover={{ y: -3 }}
                  className="surface-calm text-left backdrop-blur-md rounded-[24px] border p-6 flex flex-col justify-between cursor-pointer hover:border-[var(--border-strong)]"
                >
                  <div>
                    <div
                      style={{ backgroundColor: `${svc.accent}1C`, color: svc.accent }}
                      className="w-9 h-9 rounded-xl flex items-center justify-center mb-4"
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <h3 className="text-base sm:text-lg font-medium tracking-tight mb-2 text-[var(--ink)]">
                      {svc.title}
                    </h3>
                    <p className="text-sm text-[var(--muted)] leading-relaxed">{svc.short}</p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[var(--border)] flex items-center justify-between text-xs">
                    <span className="font-mono text-[var(--muted)]">{svc.timeline}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[var(--ink)]">
                      Details <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* One Sleek Tabbed Interactive Demo Card */}
          <div className="surface-calm backdrop-blur-md rounded-[28px] border p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div
                className="inline-flex p-1 rounded-full bg-[var(--sand)]"
                role="tablist"
                aria-label="Interactive workflow preview"
              >
                {[
                  { id: 'compare' as const, label: 'Before & After' },
                  { id: 'automate' as const, label: 'Live Automation' },
                ].map((tab) => {
                  const active = demoTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setDemoTab(tab.id)}
                      className={`relative px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                        active
                          ? 'text-[var(--btn-ink)]'
                          : 'text-[var(--muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="demoTabPill"
                          transition={SPRINGS.snappy}
                          className="absolute inset-0 rounded-full bg-[var(--btn-bg)] z-0"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-xs text-[var(--muted)]">
                {demoTab === 'compare'
                  ? 'Drag the handle to compare'
                  : `${hoursSaved}+ hrs/wk reclaimed`}
              </span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {demoTab === 'compare' ? (
                <motion.div
                  key="compare"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: EASE_SILK }}
                  className="relative min-h-[15.5rem] sm:h-56 rounded-2xl overflow-hidden border border-[var(--border)] select-none"
                >
                  <div className="absolute inset-0 bg-[var(--bg)] p-4 sm:p-6 flex flex-col justify-between gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-xs font-semibold text-[var(--sage)]">
                        After · Calm &amp; Automated
                      </span>
                      <span className="font-mono text-[11px] text-[var(--sage)]">
                        40+ hrs/wk saved
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                      <div className="surface-solid p-3 sm:p-3.5 rounded-xl border text-xs flex items-center justify-between">
                        <span className="font-medium text-[var(--ink)]">Brand website</span>
                        <span className="text-[var(--sage)]">Instant ✓</span>
                      </div>
                      <div className="surface-solid p-3 sm:p-3.5 rounded-xl border text-xs flex items-center justify-between">
                        <span className="font-medium text-[var(--ink)]">Leads &amp; follow-ups</span>
                        <span className="text-[var(--sage)]">Auto-synced ✓</span>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                    className="absolute inset-0 bg-[var(--sand)] p-4 sm:p-6 flex flex-col justify-between gap-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-xs font-semibold text-[var(--clay)]">
                        Before · Cluttered &amp; Manual
                      </span>
                      <span className="font-mono text-[11px] text-[var(--clay)]">4.8s load</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                      <div className="p-3 sm:p-3.5 rounded-xl bg-[var(--surface)]/80 border border-dashed border-[var(--clay)]/40 text-xs text-[var(--muted)]">
                        Messy spreadsheets &amp; slow template
                      </div>
                      <div className="p-3 sm:p-3.5 rounded-xl bg-[var(--surface)]/80 border border-dashed border-[var(--clay)]/40 text-xs text-[var(--muted)]">
                        Manual replies every evening
                      </div>
                    </div>
                  </div>

                  <div
                    aria-hidden="true"
                    style={{ left: `${sliderPos}%` }}
                    className="absolute top-0 bottom-0 w-0.5 bg-[var(--amber)] pointer-events-none"
                  >
                    <div className="btn-primary absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full flex items-center justify-center shadow-md">
                      <MoveHorizontal className="w-4 h-4" />
                    </div>
                  </div>

                  <input
                    type="range"
                    min={8}
                    max={92}
                    value={sliderPos}
                    onChange={(e) => setSliderPos(Number(e.target.value))}
                    aria-label="Compare before and after workflow"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="automate"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: EASE_SILK }}
                  className="min-h-[14rem] flex flex-col justify-between gap-6"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    {[
                      { step: 1, label: '01 · Inquiry' },
                      { step: 2, label: '02 · AI Qualify' },
                      { step: 3, label: '03 · CRM Sync' },
                      { step: 4, label: '04 · Reply Sent' },
                    ].map((item) => {
                      const done = workflowStep >= item.step;
                      return (
                        <motion.div
                          key={item.step}
                          animate={{ scale: done ? 1.02 : 1 }}
                          transition={SPRINGS.bouncy}
                          className={`p-4 rounded-2xl border text-xs font-medium flex flex-col gap-2 transition-colors ${
                            done
                              ? 'bg-[var(--sage)]/16 border-[var(--sage)]/40 text-[var(--ink)]'
                              : 'bg-[var(--bg)] border-[var(--border)] text-[var(--muted)]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span>{item.label}</span>
                            {done && (
                              <Check className="w-3.5 h-3.5 text-[var(--sage)]" aria-hidden="true" />
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-[var(--muted)]">
                      See a 4-step client pipeline complete in two seconds.
                    </p>
                    <Magnet>
                      <button
                        type="button"
                        onClick={runWorkflowSim}
                        disabled={isRunningFlow}
                        className="btn-primary px-5 py-2.5 rounded-full text-xs font-medium disabled:opacity-75 cursor-pointer"
                      >
                        {isRunningFlow ? 'Running...' : 'Run simulation ✦'}
                      </button>
                    </Magnet>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* PLAYGROUND & QUIET POND */}
        <section
          id="playground"
          className="cv-auto relative z-10 max-w-5xl mx-auto px-4 sm:px-8 py-16 sm:py-24 border-t border-[var(--border)]"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: EASE_SILK }}
            className="mb-12"
          >
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)] mb-3">
              Playground &amp; Quiet Pond
            </div>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-[var(--ink)]">
              Details{' '}
              <span className="font-serif italic font-normal text-[var(--amber)]">
                worth pausing for.
              </span>
            </h2>
          </motion.div>

          {/* Interactive Koi Pond — adapts smoothly to moonlit lantern dusk */}
          <div className="mb-7">
            <Suspense
              fallback={
                <div className="surface-calm rounded-[30px] border p-6 h-[380px] flex items-center justify-center text-xs font-mono text-[var(--muted)]">
                  Preparing pond...
                </div>
              }
            >
              <InteractiveKoiPond isDark={isDark} />
            </Suspense>
          </div>

          <div className="surface-calm backdrop-blur-md rounded-[28px] border p-5 sm:p-10 mb-6 text-center">
            <div className="flex items-center justify-center gap-1.5 sm:gap-6 md:gap-8 select-none">
              {PLAYGROUND_LETTERS.map((item, idx) => {
                const isActive = activeLetterIdx === idx;
                return (
                  <motion.button
                    key={item.char}
                    type="button"
                    aria-pressed={isActive}
                    onMouseEnter={() => setActiveLetterIdx(idx)}
                    onFocus={() => setActiveLetterIdx(idx)}
                    onClick={() => setActiveLetterIdx(idx)}
                    animate={{
                      y: isActive ? -12 : 0,
                      rotate: isActive ? (idx % 2 === 0 ? -6 : 6) : 0,
                      scale: isActive ? 1.12 : 1,
                      color: isActive ? item.color : isDark ? '#EDE6DA' : '#26231F',
                    }}
                    transition={SPRINGS.bouncy}
                    className="font-serif text-[clamp(2.35rem,11vw,5.75rem)] leading-none cursor-pointer rounded-xl px-0.5 sm:px-1"
                  >
                    {item.char}
                  </motion.button>
                );
              })}
            </div>
            <div className="mt-6 pt-5 border-t border-[var(--border)] max-w-md mx-auto grid place-items-center min-h-[3.5rem]">
              {PLAYGROUND_LETTERS.map((item) => (
                <div
                  key={`letter-sizer-${item.char}`}
                  aria-hidden="true"
                  className="col-start-1 row-start-1 invisible pointer-events-none select-none"
                >
                  <span className="font-mono text-xs uppercase tracking-wider">
                    {item.char} — {item.title}
                  </span>
                  <p className="text-sm mt-1">{item.caption}</p>
                </div>
              ))}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeLetterIdx}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={SPRINGS.gentle}
                  className="col-start-1 row-start-1"
                >
                  <span
                    style={{ color: PLAYGROUND_LETTERS[activeLetterIdx].color }}
                    className="font-mono text-xs uppercase tracking-wider font-medium"
                  >
                    {PLAYGROUND_LETTERS[activeLetterIdx].char} —{' '}
                    {PLAYGROUND_LETTERS[activeLetterIdx].title}
                  </span>
                  <p className="text-sm text-[var(--muted)] mt-1">
                    {PLAYGROUND_LETTERS[activeLetterIdx].caption}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Suspense
              fallback={
                <div className="surface-calm rounded-[28px] border p-6 h-[340px] flex items-center justify-center text-xs font-mono text-[var(--muted)]">
                  Loading 3D sculpture...
                </div>
              }
            >
              <ThreePlaygroundSculpture />
            </Suspense>
            <BounceCards cards={SKETCHBOOK_CARDS} />
          </div>
        </section>

        {/* JOURNEY & HONORS */}
        <section
          id="journey"
          className="cv-auto relative z-10 max-w-5xl mx-auto px-4 sm:px-8 py-16 sm:py-24 border-t border-[var(--border)]"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: EASE_SILK }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
          >
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)] mb-3">
                Journey &amp; Honors
              </div>
              <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-[var(--ink)]">
                Rooted in Pune.{' '}
                <span className="font-serif italic font-normal text-[var(--slate)]">
                  Shipping everywhere.
                </span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setSkillsOpen(true)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink)] border-b border-[var(--border-strong)] pb-0.5 hover:border-[var(--amber)] cursor-pointer self-start md:self-auto"
            >
              View full toolkit <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </motion.div>

          <div className="divide-y divide-[var(--border)] border-y border-[var(--border)] mb-12">
            {JOURNEY_ROWS.map((row) => (
              <motion.div
                key={row.org}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, ease: EASE_SILK }}
                className="py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-start"
              >
                <div className="md:col-span-3 font-mono text-xs text-[var(--muted)] pt-1">
                  {row.period}
                </div>
                <div className="md:col-span-9 space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-base sm:text-lg font-medium text-[var(--ink)]">{row.role}</h3>
                    <span className="text-[11px] font-mono text-[var(--muted)]">· {row.badge}</span>
                  </div>
                  <div className="text-sm text-[var(--muted)]">{row.org}</div>
                  <p className="text-sm text-[var(--muted)] leading-relaxed pt-1">{row.summary}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)] mb-4">
              Recognition (select any to read more)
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
                  className="surface-solid px-4 py-2 rounded-full border text-xs sm:text-sm text-[var(--ink)] hover:border-[var(--amber)] transition-colors cursor-pointer"
                >
                  {award.title}
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section
          id="contact"
          className="cv-auto relative z-10 max-w-3xl mx-auto px-4 sm:px-8 py-20 sm:py-28 border-t border-[var(--border)] text-center"
        >
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)] mb-4">
            Say Hi
          </div>
          <h2 className="text-4xl sm:text-6xl font-medium tracking-tight leading-tight mb-5 text-[var(--ink)]">
            Let&apos;s build something{' '}
            <span className="font-serif italic font-normal text-[var(--amber)]">effortless.</span>
          </h2>
          <p className="text-base text-[var(--muted)] max-w-md mx-auto leading-relaxed mb-10">
            Brand websites, custom apps, or automations that save your team hours every week.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Magnet>
              <button
                type="button"
                onClick={() => openContact()}
                className="btn-primary inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-medium cursor-pointer"
              >
                Start a project <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </Magnet>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="surface-solid inline-flex items-center gap-2 sm:gap-2.5 max-w-full px-5 sm:px-6 py-3.5 rounded-full border border-[var(--border-strong)] text-xs sm:text-sm font-medium text-[var(--ink)] hover:border-[var(--amber)] transition-colors cursor-pointer"
            >
              <Mail className="w-4 h-4 text-[var(--muted)] shrink-0" aria-hidden="true" />
              <span className="truncate">{OWNER_EMAIL}</span>
              <Copy className="w-3.5 h-3.5 text-[var(--muted)] shrink-0" aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      <footer className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 pt-8 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--muted)]">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <p>Piyush Jadhav · Pune, India</p>
          <button
            type="button"
            onClick={() => setLeavesEnabled((v) => !v)}
            aria-pressed={leavesEnabled}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--sand)] hover:bg-[var(--sand-hover)] text-[11px] text-[var(--ink)] transition-colors cursor-pointer"
          >
            <Leaf
              className={`w-3 h-3 ${leavesEnabled ? 'text-[var(--clay)]' : 'text-[var(--muted)]'}`}
              aria-hidden="true"
            />
            {leavesEnabled ? 'Leaves: On' : 'Leaves: Off'}
          </button>
        </div>
        <div className="flex items-center gap-6">
          <a
            href="https://github.com/PIYU5H5"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--ink)] transition-colors"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/piyush-jadhav5/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--ink)] transition-colors"
          >
            LinkedIn
          </a>
          <a
            href="https://leetcode.com/u/Piyush_op/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--ink)] transition-colors"
          >
            LeetCode
          </a>
        </div>
      </footer>

      <FloatingSpringDock
        visible={showFloatingDock}
        chapters={CHAPTERS}
        activeChapterId={activeChapterId}
        onSelect={scrollToSection}
        onOpenContact={() => openContact()}
      />

      <AnimatePresence>
        {toastText && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            transition={SPRINGS.snappy}
            className="btn-primary fixed bottom-20 left-1/2 -translate-x-1/2 z-[100] px-4 py-2 rounded-full text-xs font-medium shadow-lg"
          >
            {toastText}
          </motion.div>
        )}
      </AnimatePresence>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      <ServiceDetailModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onInquire={(svcTitle) => {
          setSelectedService(null);
          openContact(svcTitle);
        }}
      />
      <ServicesOverviewModal
        open={servicesOverviewOpen}
        onClose={() => setServicesOverviewOpen(false)}
        onSelectService={(svc) => {
          setServicesOverviewOpen(false);
          setSelectedService(svc);
        }}
      />
      <AwardModal award={selectedAward} onClose={() => setSelectedAward(null)} />
      <SkillsModal open={skillsOpen} onClose={() => setSkillsOpen(false)} />
      <ContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        topic={contactTopic}
        onTopicChange={setContactTopic}
        onNotify={triggerToast}
      />
    </div>
  );
}
