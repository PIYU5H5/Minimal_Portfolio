import { Fragment, memo } from 'react';
import { ArrowRight } from 'lucide-react';
import type { ProjectArtwork } from '../types/portfolio';

export const ProjectThumbnail = memo(function ProjectThumbnail({
  type,
  accent,
}: {
  type: ProjectArtwork;
  accent: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="relative h-48 sm:h-52 w-full overflow-hidden bg-[var(--sand)] border-b border-[var(--border)] flex items-center justify-center p-6 transition-colors duration-400"
    >
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: 'radial-gradient(var(--muted) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      />
      <div
        style={{ background: `radial-gradient(circle, ${accent}2E 0%, transparent 70%)` }}
        className="absolute w-56 h-56 rounded-full transition-transform duration-700 ease-out group-hover:scale-125"
      />

      {type === 'elvion' && (
        <div className="surface-solid relative z-10 w-full max-w-[240px] rounded-2xl border p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-[10px] text-[var(--muted)]">ELVION &apos;26</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#4B735B]/15 text-[var(--sage)] font-medium">
              Live · 500+
            </span>
          </div>
          <div className="h-2.5 w-3/4 rounded-full bg-[var(--ink)]/75 mb-2" />
          <div className="h-2 w-1/2 rounded-full bg-[var(--muted)]/25 mb-4" />
          <div className="grid grid-cols-3 gap-1.5">
            <div className="h-7 rounded-lg bg-[var(--sand)]" />
            <div className="h-7 rounded-lg bg-[#C16A47]/22" />
            <div className="h-7 rounded-lg bg-[var(--sand)]" />
          </div>
        </div>
      )}

      {type === 'websites' && (
        <div className="relative z-10 flex items-center justify-center">
          <div className="surface-solid w-32 h-24 rounded-xl border shadow-sm -rotate-6 -mr-7 p-3">
            <div className="w-2 h-2 rounded-full bg-[var(--amber)] mb-2" />
            <div className="h-2 w-14 rounded-full bg-[var(--ink)]/65 mb-1.5" />
            <div className="h-1.5 w-10 rounded-full bg-[var(--muted)]/25" />
          </div>
          <div className="surface-solid w-40 h-28 rounded-xl border shadow-md z-10 p-3.5">
            <div className="flex gap-1 mb-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--clay)]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--amber)]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--sage)]" />
            </div>
            <div className="font-serif italic text-xl leading-none text-[var(--ink)] mb-1">
              5 Live Sites
            </div>
            <div className="text-[10px] text-[var(--muted)]">3D · Brand · SaaS</div>
          </div>
        </div>
      )}

      {type === 'automation' && (
        <div className="relative z-10 flex items-center gap-2">
          {['Inbox', 'AI', 'CRM'].map((node, idx) => (
            <Fragment key={node}>
              <div className="surface-solid px-3.5 py-2.5 rounded-xl border shadow-sm text-xs font-medium text-[var(--ink)]">
                {node}
              </div>
              {idx < 2 && <ArrowRight className="w-3.5 h-3.5 text-[var(--sage)]" />}
            </Fragment>
          ))}
        </div>
      )}

      {type === 'admission' && (
        <div className="surface-solid relative z-10 w-full max-w-[230px] rounded-2xl border p-4 shadow-sm">
          <div className="flex items-center justify-between text-[10px] font-mono text-[var(--muted)] mb-2">
            <span>REDIS CACHE</span>
            <span className="text-[var(--slate)] font-semibold">142ms</span>
          </div>
          <div className="space-y-2">
            {[82, 94, 70].map((w, i) => (
              <div key={i} className="h-2 rounded-full bg-[var(--sand)] overflow-hidden">
                <div style={{ width: `${w}%` }} className="h-full rounded-full bg-[var(--slate)]/80" />
              </div>
            ))}
          </div>
        </div>
      )}

      {type === 'leadlens' && (
        <div className="surface-solid relative z-10 w-full max-w-[230px] rounded-2xl border p-4 shadow-sm">
          <div className="flex items-end justify-between h-16 gap-2 px-1">
            {[35, 55, 45, 78, 65, 92].map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className={`flex-1 rounded-t-md ${
                  i === 5 ? 'bg-[var(--slate)]' : 'bg-[var(--slate)]/28'
                }`}
              />
            ))}
          </div>
          <div className="mt-2.5 flex justify-between text-[10px] text-[var(--muted)] font-mono">
            <span>LEAD LENS</span>
            <span className="text-[var(--sage)]">Live Sync</span>
          </div>
        </div>
      )}

      {type === 'neptune' && (
        <svg viewBox="0 0 240 120" className="relative z-10 w-56 h-28">
          <path
            d="M20,90 Q120,15 220,45"
            fill="none"
            stroke="var(--sage)"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <path
            d="M20,90 Q120,75 220,45"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="1.4"
            opacity="0.3"
          />
          <circle cx="20" cy="90" r="5" fill="var(--sage)" />
          <circle cx="220" cy="45" r="5" fill="var(--ink)" />
        </svg>
      )}

      {type === 'neural' && (
        <svg viewBox="0 0 220 110" className="relative z-10 w-52 h-28">
          {[25, 55, 85].map((y1) =>
            [35, 75].map((y2) => (
              <line
                key={`${y1}-${y2}`}
                x1="45"
                y1={y1}
                x2="115"
                y2={y2}
                stroke="var(--amber)"
                strokeWidth="1"
                opacity="0.48"
              />
            ))
          )}
          {[35, 75].map((y2) => (
            <line
              key={y2}
              x1="115"
              y1={y2}
              x2="175"
              y2="55"
              stroke="var(--ink)"
              strokeWidth="1.2"
              opacity="0.4"
            />
          ))}
          {[25, 55, 85].map((y) => (
            <circle key={y} cx="45" cy={y} r="6" fill="var(--surface)" stroke="var(--amber)" strokeWidth="2" />
          ))}
          {[35, 75].map((y) => (
            <circle key={y} cx="115" cy={y} r="6" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.8" />
          ))}
          <circle cx="175" cy="55" r="8" fill="var(--amber)" />
        </svg>
      )}

      {type === 'truthteller' && (
        <div className="surface-solid relative z-10 rounded-2xl border px-5 py-4 shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full border-2 border-[var(--clay)] flex items-center justify-center font-mono text-xs font-semibold text-[var(--clay)]">
            98%
          </div>
          <div>
            <div className="text-xs font-medium text-[var(--ink)]">Authentic Capture</div>
            <div className="text-[10px] text-[var(--muted)] font-mono">EXIF · Gemini Vision</div>
          </div>
        </div>
      )}
    </div>
  );
});
