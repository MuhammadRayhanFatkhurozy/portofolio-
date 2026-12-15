import { ArrowUpRight, Github, Layers, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ProjectItem } from '../data/portfolio';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

function isValidExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url.trim());
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const hasDemo = isValidExternalUrl(project.demoUrl);
  const hasGithub = isValidExternalUrl(project.githubUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[20px] border border-white/20 border-t-white/40 bg-neutral-950/80 backdrop-blur-[8px] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_28px_70px_-16px_rgba(0,0,0,0.92)] md:backdrop-blur-[14px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/15 px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="shrink-0 font-mono text-xs font-medium tabular-nums text-neutral-300">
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
                  <span>
                    {project.status === 'running' ? 'Running' : 'Ongoing'}
                  </span>
                </span>
              )}
            </div>
            <h3
              id="project-modal-title"
              className="mt-1 font-display text-lg font-semibold text-white sm:text-xl"
            >
              {project.title}
            </h3>
            {project.category && (
              <p className="mt-1 text-xs text-neutral-400">{project.category}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail project"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/[0.08] text-neutral-200 transition-colors hover:border-white/45 hover:bg-white/[0.15] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          className={`aspect-[16/9] w-full border-b border-white/15 ${project.screenshotBgClass ?? 'bg-black/60'}`}
        >
          {!imgError && project.screenshot ? (
            <img
              src={project.screenshot}
              alt={project.screenshotAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`h-full w-full ${
                project.screenshotFit === 'contain' ? 'object-contain' : 'object-cover'
              } ${project.screenshotPosition ?? 'object-center'}`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
              <Layers className="h-10 w-10 text-white/80" aria-hidden="true" />
              <span className="mt-3 text-sm text-neutral-200">{project.title}</span>
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8">
          <p className="text-base leading-relaxed text-neutral-200">
            {project.modalDescription ?? project.description}
          </p>

          <div className="mt-6 border-t border-white/15 pt-5 font-mono text-xs text-neutral-300">
            {project.stack.map((tech, idx) => (
              <span key={`${project.id}-modal-tech-${idx}`}>
                {idx > 0 && (
                  <span aria-hidden="true" className="mx-2 text-neutral-500">
                    ·
                  </span>
                )}
                <span>{tech}</span>
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            {project.status === 'ongoing' && !hasDemo && !hasGithub ? (
              <p className="text-xs leading-relaxed text-neutral-300">
                Proyek ini sedang dalam tahap pengembangan aktif (Ongoing).
              </p>
            ) : (
              <>
                {hasDemo ? (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black shadow-[0_10px_28px_-8px_rgba(255,255,255,0.28)] transition-colors hover:bg-neutral-200"
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="text-xs text-neutral-400">
                    Demo URL belum diisi di <code className="font-mono text-white">src/data/portfolio.ts</code>
                  </span>
                )}

                {hasGithub ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/20 bg-white/[0.08] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/45 hover:bg-white/[0.15]"
                  >
                    <Github className="h-4 w-4" aria-hidden="true" />
                    <span>GitHub</span>
                  </a>
                ) : (
                  <span className="text-xs text-neutral-400">
                    GitHub URL belum diisi
                  </span>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
