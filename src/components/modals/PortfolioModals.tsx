import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, ExternalLink } from 'lucide-react';
import { CAPABILITIES, SERVICES } from '../../data/portfolio';
import { SPRINGS } from '../../lib/motion';
import type { Project, Recognition, ServiceItem } from '../../types/portfolio';
import { SmoothModal } from '../SmoothModal';

export function ProjectModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const titleId = useId();
  const [showTech, setShowTech] = useState(false);

  return (
    <SmoothModal
      open={Boolean(project)}
      onClose={() => {
        setShowTech(false);
        onClose();
      }}
      titleId={titleId}
      maxWidth="42rem"
    >
      {project && (
        <div className="p-6 sm:p-9 space-y-6">
          <div>
            <div className="font-mono text-xs text-[var(--muted)] mb-2">
              {project.index} · {project.category} · {project.period}
            </div>
            <h1 id={titleId} className="text-2xl sm:text-4xl font-medium tracking-tight text-[var(--ink)]">
              {project.title}
            </h1>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {project.metrics.map((m) => (
              <div
                key={m.label}
                className="p-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--border)] text-center"
              >
                <div style={{ color: project.accent }} className="text-lg sm:text-2xl font-semibold">
                  {m.value}
                </div>
                <div className="text-[11px] text-[var(--muted)] mt-0.5">{m.label}</div>
              </div>
            ))}
          </div>

          <div className="space-y-4 text-sm sm:text-base text-[var(--muted)] leading-relaxed">
            <div>
              <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--ink)] mb-1">
                The Challenge
              </h2>
              <p>{project.problem}</p>
            </div>
            <div>
              <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--ink)] mb-1">
                What I Crafted
              </h2>
              <p>{project.solution}</p>
            </div>
            <div>
              <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--ink)] mb-1">
                The Result
              </h2>
              <p>{project.impact}</p>
            </div>
          </div>

          {project.showcaseSites && (
            <div className="space-y-2.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                Explore all 5 live websites
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {project.showcaseSites.map((site) => (
                  <a
                    key={site.url}
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-between hover:border-[var(--border-strong)] transition-colors"
                  >
                    <div>
                      <div className="text-sm font-medium text-[var(--ink)]">{site.name}</div>
                      <div className="text-xs text-[var(--muted)]">{site.desc}</div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[var(--muted)] shrink-0" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {project.demoLinks && (
            <div className="space-y-2.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                Published LinkedIn Workflow Demos
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {project.demoLinks.map((demo) => (
                  <a
                    key={demo.url}
                    href={demo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-2xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-between text-xs sm:text-sm font-medium text-[var(--ink)] hover:border-[var(--border-strong)] transition-colors"
                  >
                    <span>{demo.name}</span>
                    <ArrowUpRight className="w-4 h-4 text-[var(--sage)]" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium"
              >
                Visit Live Site <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--bg)] border border-[var(--border-strong)] text-sm font-medium text-[var(--ink)] hover:border-[var(--amber)] transition-colors"
              >
                View GitHub <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </div>

          <div className="pt-4 border-t border-[var(--border)]">
            <button
              type="button"
              aria-expanded={showTech}
              onClick={() => setShowTech((v) => !v)}
              className="w-full flex items-center justify-between text-xs font-mono text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              <span>Under the hood (for technical teams)</span>
              <ChevronDown
                aria-hidden="true"
                className={`w-4 h-4 transition-transform duration-200 ${showTech ? 'rotate-180' : ''}`}
              />
            </button>
            <AnimatePresence>
              {showTech && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={SPRINGS.gentle}
                  className="overflow-hidden"
                >
                  <div className="mt-4 p-4 rounded-2xl bg-[var(--bg)] border border-[var(--border)] space-y-3 text-xs">
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.map((t) => (
                        <span
                          key={t}
                          className="surface-solid px-2.5 py-1 rounded-full border text-[var(--ink)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <p className="text-[var(--muted)] leading-relaxed">{project.architecture}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </SmoothModal>
  );
}

export function ServiceDetailModal({
  service,
  onClose,
  onInquire,
}: {
  service: ServiceItem | null;
  onClose: () => void;
  onInquire: (topic: string) => void;
}) {
  const titleId = useId();
  return (
    <SmoothModal open={Boolean(service)} onClose={onClose} titleId={titleId} maxWidth="32rem">
      {service && (
        <div className="p-6 sm:p-8 space-y-5">
          <span
            style={{ color: service.accent }}
            className="font-mono text-xs uppercase tracking-wider"
          >
            Typical Timeline · {service.timeline}
          </span>
          <h1 id={titleId} className="text-2xl sm:text-3xl font-medium tracking-tight text-[var(--ink)]">
            {service.title}
          </h1>
          <p className="text-sm text-[var(--muted)] leading-relaxed">{service.idealFor}</p>

          <ul className="space-y-2.5 pt-1">
            {service.deliverables.map((d) => (
              <li
                key={d}
                className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--ink)] flex items-center gap-2.5"
              >
                <Check className="w-4 h-4 text-[var(--sage)] shrink-0" aria-hidden="true" />
                <span>{d}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => onInquire(service.title)}
            className="btn-primary w-full py-3 rounded-full text-sm font-medium cursor-pointer"
          >
            Inquire about this
          </button>
        </div>
      )}
    </SmoothModal>
  );
}

export function ServicesOverviewModal({
  open,
  onClose,
  onSelectService,
}: {
  open: boolean;
  onClose: () => void;
  onSelectService: (svc: ServiceItem) => void;
}) {
  const titleId = useId();
  return (
    <SmoothModal open={open} onClose={onClose} titleId={titleId} maxWidth="42rem">
      <div className="p-6 sm:p-8 space-y-5">
        <div>
          <div className="font-mono text-xs text-[var(--muted)] mb-1">WHAT I CAN BUILD</div>
          <h1 id={titleId} className="text-2xl sm:text-3xl font-medium tracking-tight text-[var(--ink)]">
            Three ways we can work together.
          </h1>
        </div>
        <div className="space-y-3">
          {SERVICES.map((svc) => (
            <button
              key={svc.id}
              type="button"
              onClick={() => onSelectService(svc)}
              className="w-full text-left p-4 rounded-2xl bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--border-strong)] flex items-center justify-between gap-4 transition-colors cursor-pointer"
            >
              <div>
                <div className="text-base font-medium text-[var(--ink)]">{svc.title}</div>
                <div className="text-xs text-[var(--muted)] mt-0.5">{svc.short}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--muted)] shrink-0" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </SmoothModal>
  );
}

export function AwardModal({
  award,
  onClose,
}: {
  award: Recognition | null;
  onClose: () => void;
}) {
  const titleId = useId();
  return (
    <SmoothModal open={Boolean(award)} onClose={onClose} titleId={titleId} maxWidth="28rem">
      {award && (
        <div className="p-6 sm:p-8 space-y-3">
          <div className="font-mono text-xs text-[var(--clay)] uppercase tracking-wider">Recognition</div>
          <h1 id={titleId} className="text-2xl font-medium tracking-tight text-[var(--ink)]">
            {award.title}
          </h1>
          <div className="text-xs font-mono text-[var(--muted)]">{award.org}</div>
          <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed pt-2">{award.desc}</p>
        </div>
      )}
    </SmoothModal>
  );
}

export function SkillsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const titleId = useId();
  return (
    <SmoothModal open={open} onClose={onClose} titleId={titleId} maxWidth="42rem">
      <div className="p-6 sm:p-8 space-y-6">
        <div>
          <div className="font-mono text-xs text-[var(--muted)] mb-1">FULL TOOLKIT</div>
          <h1 id={titleId} className="text-2xl sm:text-3xl font-medium tracking-tight text-[var(--ink)]">
            Capabilities &amp; Craft.
          </h1>
        </div>

        <div className="space-y-4">
          {CAPABILITIES.map((cat) => (
            <div
              key={cat.group}
              className="p-5 rounded-2xl bg-[var(--bg)] border border-[var(--border)] space-y-3"
            >
              <div>
                <h2 className="text-base font-medium text-[var(--ink)]">{cat.group}</h2>
                <p className="text-xs text-[var(--muted)]">{cat.desc}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {cat.skills.map((s) => (
                  <div key={s.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[var(--ink)]">{s.name}</span>
                      <span className="font-mono text-[var(--muted)]">{s.level}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--border-strong)] overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: s.level / 100 }}
                        transition={SPRINGS.silk}
                        style={{ backgroundColor: cat.accent, transformOrigin: '0% 50%' }}
                        className="h-full w-full rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="p-5 rounded-2xl bg-[var(--sand)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[var(--ink)]">
              Problem Solving · 200+ LeetCode (@Piyush_op)
            </div>
            <div className="text-xs text-[var(--muted)] mt-0.5">
              Dynamic Programming · Trees &amp; Graphs · Two Pointers · Binary Search
            </div>
          </div>
          <div className="flex items-center gap-2.5 font-mono text-xs shrink-0">
            <span className="surface-solid px-2.5 py-1 rounded-full text-[var(--sage)]">80 Easy</span>
            <span className="surface-solid px-2.5 py-1 rounded-full text-[var(--amber)]">105 Med</span>
            <span className="surface-solid px-2.5 py-1 rounded-full text-[var(--clay)]">15+ Hard</span>
          </div>
        </div>
      </div>
    </SmoothModal>
  );
}
