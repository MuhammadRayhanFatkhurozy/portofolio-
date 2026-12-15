import { ArrowUpRight, Github, Layers } from 'lucide-react';
import { useState } from 'react';
import type { ProjectItem } from '../data/portfolio';

interface ProjectCardProps {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
}

function isValidExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url.trim());
}

export default function ProjectCard({ project, onSelect }: ProjectCardProps) {
  const [imgError, setImgError] = useState(false);
  const [placeholderNotice, setPlaceholderNotice] = useState<string | null>(null);

  const hasDemo = isValidExternalUrl(project.demoUrl);
  const hasGithub = isValidExternalUrl(project.githubUrl);

  const handlePlaceholderClick = (label: string, fieldName: string) => {
    setPlaceholderNotice(
      `Tautan ${label} belum diisi. Tambahkan ${fieldName} di src/data/portfolio.ts.`
    );
  };

  return (
    <article className="group flex w-full flex-col overflow-hidden rounded-[20px] border border-white/20 border-t-white/40 bg-white/[0.08] backdrop-blur-[8px] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_20px_48px_-20px_rgba(0,0,0,0.85)] transition-[transform,border-color,background-color] duration-200 hover:-translate-y-1 hover:border-white/35 hover:bg-white/[0.11] md:backdrop-blur-[14px]">
      {/* Screenshot preview button to open detail lightbox */}
      <button
        type="button"
        onClick={() => onSelect(project)}
        className={`relative aspect-[16/9] w-full overflow-hidden border-b border-white/15 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white ${project.screenshotBgClass ?? 'bg-black/50'}`}
        aria-label={`Lihat detail ${project.title}`}
      >
        {!imgError && project.screenshot ? (
          <img
            src={project.screenshot}
            alt={project.screenshotAlt}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.03] ${
              project.screenshotFit === 'contain' ? 'object-contain' : 'object-cover'
            } ${project.screenshotPosition ?? 'object-center'}`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_60%),linear-gradient(135deg,#0B0B0E,#17171B)] p-6 text-center">
            <Layers className="h-8 w-8 text-white/80" aria-hidden="true" />
            <span className="mt-2 text-xs font-medium text-neutral-200">
              {project.title}
            </span>
          </div>
        )}
      </button>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xs font-medium tabular-nums text-neutral-300">
            {project.index}
          </span>
          {project.status && (
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider ${
                project.status === 'running'
                  ? 'text-white'
                  : 'text-neutral-300'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  project.status === 'running'
                    ? 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]'
                    : 'border border-neutral-300 bg-transparent'
                }`}
              />
              <span>{project.status === 'running' ? 'Running' : 'Ongoing'}</span>
            </span>
          )}
        </div>

        {project.category && (
          <p className="mt-2 text-xs text-neutral-400">{project.category}</p>
        )}

        <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-white">
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="text-left transition-colors hover:text-neutral-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {project.title}
          </button>
        </h3>

        <p className="mt-3 flex-1 text-sm leading-relaxed text-neutral-300">
          {project.description}
        </p>

        {/* Unboxed typographic tech stack list (zero-pill) */}
        <div className="mt-5 border-t border-white/15 pt-4 font-mono text-xs text-neutral-200">
          {project.stack.map((tech, idx) => (
            <span key={`${project.id}-tech-${idx}`}>
              {idx > 0 && (
                <span aria-hidden="true" className="mx-2 text-neutral-500">
                  ·
                </span>
              )}
              <span>{tech}</span>
            </span>
          ))}
        </div>

        {/* Demo & GitHub links or detail action for ongoing projects */}
        <div className="mt-5 flex flex-wrap items-center gap-5">
          {project.status === 'ongoing' && !hasDemo && !hasGithub ? (
            <button
              type="button"
              onClick={() => onSelect(project)}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-white underline-offset-4 transition-colors hover:text-neutral-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>Lihat Detail</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <>
              {hasDemo ? (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-white underline-offset-4 transition-colors hover:text-neutral-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Live Demo</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => handlePlaceholderClick('Demo', 'demoUrl')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-white underline-offset-4 transition-colors hover:text-neutral-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Live Demo</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              {hasGithub ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-neutral-300 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => handlePlaceholderClick('GitHub', 'githubUrl')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-neutral-300 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>GitHub</span>
                </button>
              )}
            </>
          )}
        </div>

        {placeholderNotice && (
          <p className="mt-3 text-xs leading-relaxed text-neutral-300">
            {placeholderNotice}
          </p>
        )}
      </div>
    </article>
  );
}
