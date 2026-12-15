import {
  ArrowDown,
  ArrowUpRight,
  Brain,
  Compass,
  Github,
  Instagram,
  Mail,
  Terminal,
} from 'lucide-react';
import { useState } from 'react';
import BlackHoleMono from './components/BlackHoleMono';
import Navbar from './components/Navbar';
import ParticlePortrait from './components/ParticlePortrait';
import ProjectCard from './components/ProjectCard';
import ProjectModal from './components/ProjectModal';
import Reveal from './components/Reveal';
import {
  PORTFOLIO_DATA,
  type CapabilityCategory,
  type ProjectItem,
} from './data/portfolio';

const CAPABILITY_ICON_MAP: Record<CapabilityCategory['icon'], typeof Compass> = {
  product: Compass,
  tools: Terminal,
  personal: Brain,
};

const CARD_STAGGER_DELAYS = [0, 100, 200] as const;
const LIST_STAGGER_DELAYS = [0, 100, 200, 300] as const;

export default function App() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [contactHint, setContactHint] = useState<string | null>(null);

  const { profile, work, about, skills, contact } = PORTFOLIO_DATA;

  const hasEmail = contact.email.address.trim().length > 0;
  const hasGithub = /^https?:\/\//i.test(contact.github.url.trim());
  const hasInstagram = /^https?:\/\//i.test(contact.instagram.url.trim());

  const scrollToWork = () => {
    const el = document.getElementById('work');
    if (el) {
      const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <div id="top" className="relative min-h-screen overflow-x-clip bg-[#050507] text-[#F5F5F5]">
      {/* Fixed black-and-white cinematic black hole background across entire page */}
      <BlackHoleMono />

      {/* Thin dark overlay scrim for crystal-clear readability over rotating light streaks */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transform-gpu bg-black/35"
      />

      <Navbar brandName={profile.brandName} />

      <main className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Hero Section: Mobile = 1-column centered portrait on top + glass panel below; Desktop = side-by-side glass panel left + portrait right */}
        <section
          aria-labelledby="hero-heading"
          className="grid min-h-[100svh] scroll-mt-20 snap-start grid-cols-1 content-center items-center gap-6 pt-6 pb-12 sm:gap-8 sm:pt-10 sm:pb-14 md:grid-cols-12 md:gap-10 md:py-12 lg:py-14"
        >
          {/* Particle Portrait (Top centered on mobile, Right side beside text+buttons on desktop) */}
          <div className="order-1 md:order-2 md:col-span-5">
            <Reveal immediate delay={100}>
              <ParticlePortrait
                src={profile.portraitSrc}
                alt={profile.portraitAlt}
              />
            </Reveal>
          </div>

          {/* Hero Glass Panel (Below portrait on mobile, Left side on desktop) */}
          <div className="order-2 md:order-1 md:col-span-7">
            <div className="rounded-[20px] border border-white/20 border-t-white/40 bg-white/[0.08] p-5 text-center backdrop-blur-[8px] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_24px_56px_-20px_rgba(0,0,0,0.9)] sm:p-8 md:text-left md:backdrop-blur-[14px]">
              <Reveal immediate delay={0}>
                <h1
                  id="hero-heading"
                  className="headline-balance font-display text-[clamp(1.45rem,3.6vw,3.15rem)] font-bold leading-[1.13] tracking-tight text-white"
                >
                  Hi, I&apos;m{' '}
                  <span className="md:hidden text-neutral-300">{profile.name}</span>
                  <span className="hidden md:inline">
                    <br />
                    <span className="text-neutral-300">{profile.name}</span>
                  </span>
                </h1>
              </Reveal>

              <Reveal immediate delay={100}>
                <p className="mx-auto mt-3 max-w-xl text-base font-medium leading-relaxed text-neutral-300 sm:mt-4 sm:text-lg md:mx-0 md:text-xl">
                  {profile.heroDescription}
                </p>
              </Reveal>

              <Reveal immediate delay={200}>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:mt-7 sm:gap-3.5 md:justify-start">
                  <button
                    type="button"
                    onClick={scrollToWork}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black shadow-[0_10px_28px_-8px_rgba(255,255,255,0.3)] transition-colors duration-150 hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-6 sm:py-3"
                  >
                    <span className="whitespace-nowrap">{profile.ctaLabel}</span>
                    <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>

                  <a
                    href="#contact"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/25 border-t-white/45 bg-white/[0.08] px-4 py-2.5 text-sm font-semibold text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.22)] transition-colors duration-150 hover:border-white/50 hover:bg-white/[0.16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-6 sm:py-3"
                  >
                    Contact
                  </a>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Work Section */}
        <section
          id="work"
          aria-labelledby="work-heading"
          className="scroll-mt-20 snap-start border-t border-white/15 py-12 lg:py-14"
        >
          <div className="max-w-2xl">
            <Reveal delay={0}>
              <h2
                id="work-heading"
                className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
              >
                {work.heading}
              </h2>
            </Reveal>
            <Reveal delay={100}>
              <p className="mt-3 text-base leading-relaxed text-neutral-300">
                {work.subheading}
              </p>
            </Reveal>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {work.projects.map((project, idx) => (
              <Reveal
                key={project.id}
                delay={CARD_STAGGER_DELAYS[idx % CARD_STAGGER_DELAYS.length]}
                className="flex"
              >
                <ProjectCard
                  project={project}
                  onSelect={setSelectedProject}
                />
              </Reveal>
            ))}
          </div>
        </section>

        {/* About Section */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="scroll-mt-20 snap-start border-t border-white/15 py-14 lg:py-16"
        >
          <div className="rounded-[20px] border border-white/20 border-t-white/40 bg-white/[0.08] p-6 backdrop-blur-[8px] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_20px_48px_-20px_rgba(0,0,0,0.85)] sm:p-8 md:backdrop-blur-[14px] lg:p-10">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-4">
                <Reveal delay={0}>
                  <h2
                    id="about-heading"
                    className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
                  >
                    {about.heading}
                  </h2>
                </Reveal>
              </div>
              <div className="max-w-2xl space-y-4 text-base leading-relaxed text-neutral-200 lg:col-span-8">
                {about.paragraphs.map((paragraph, index) => (
                  <Reveal
                    key={`about-p-${index}`}
                    delay={LIST_STAGGER_DELAYS[(index + 1) % LIST_STAGGER_DELAYS.length]}
                  >
                    <p>{paragraph}</p>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Skills & Capabilities Section */}
        <section
          id="skills"
          aria-labelledby="skills-heading"
          className="scroll-mt-20 snap-start border-t border-white/15 py-14 lg:py-16"
        >
          <div className="max-w-2xl">
            <Reveal delay={0}>
              <h2
                id="skills-heading"
                className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
              >
                {skills.heading}
              </h2>
            </Reveal>
            <Reveal delay={100}>
              <p className="mt-3 text-base leading-relaxed text-neutral-300">
                {skills.subheading}
              </p>
            </Reveal>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {skills.categories.map((category, idx) => {
              const Icon = CAPABILITY_ICON_MAP[category.icon];
              return (
                <Reveal
                  key={category.id}
                  delay={CARD_STAGGER_DELAYS[idx % CARD_STAGGER_DELAYS.length]}
                  className="flex"
                >
                  <article className="group flex w-full flex-col rounded-[20px] border border-white/20 border-t-white/40 bg-white/[0.08] p-6 backdrop-blur-[8px] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_20px_48px_-20px_rgba(0,0,0,0.85)] transition-[transform,border-color,background-color] duration-200 hover:-translate-y-1 hover:border-white/35 hover:bg-white/[0.11] sm:p-7 md:backdrop-blur-[14px]">
                    <div className="flex items-center justify-between gap-4">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-neutral-200 transition-colors duration-200 group-hover:border-white/30 group-hover:bg-white/[0.10] group-hover:text-white">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="font-mono text-xs font-medium tabular-nums text-neutral-400">
                        {category.index}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-white">
                      {category.title}
                    </h3>

                    <ul className="mt-5 flex-1 divide-y divide-white/15 border-t border-white/15">
                      {category.items.map((item, itemIdx) => (
                        <li
                          key={`${category.id}-${itemIdx}`}
                          className="group/item flex items-center justify-between gap-3 py-3 text-sm font-medium text-neutral-200 transition-[color,transform] duration-150 hover:translate-x-1 hover:text-white"
                        >
                          <span>{item}</span>
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/30 transition-[background-color,transform] duration-150 group-hover/item:scale-125 group-hover/item:bg-white"
                          />
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* Contact Section */}
        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="scroll-mt-20 snap-start border-t border-white/15 py-16 lg:py-20"
        >
          <div className="rounded-[20px] border border-white/20 border-t-white/40 bg-white/[0.08] p-6 backdrop-blur-[8px] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_20px_48px_-20px_rgba(0,0,0,0.85)] sm:p-8 md:backdrop-blur-[14px] lg:p-10">
            <Reveal delay={0}>
              <h2
                id="contact-heading"
                className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
              >
                {contact.heading}
              </h2>
            </Reveal>
            <Reveal delay={100}>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-neutral-300">
                {contact.subheading}
              </p>
            </Reveal>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Reveal delay={0} className="flex min-w-0">
                {hasEmail ? (
                  <a
                    href={`mailto:${contact.email.address}`}
                    className="flex min-h-[76px] w-full min-w-0 flex-col justify-between rounded-xl border border-white/20 bg-white/[0.05] p-4 transition-colors hover:border-white/45 hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <div className="flex items-center justify-between text-white">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                      <ArrowUpRight className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                    </div>
                    <div className="mt-3 min-w-0">
                      <p className="text-xs font-medium text-neutral-400">
                        {contact.email.label}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold text-white">
                        {contact.email.address}
                      </p>
                    </div>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setContactHint(
                        'Isi alamat email kamu di src/data/portfolio.ts agar tautan Email aktif.'
                      )
                    }
                    className="flex min-h-[76px] w-full min-w-0 flex-col justify-between rounded-xl border border-white/20 bg-white/[0.05] p-4 text-left transition-colors hover:border-white/45 hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <div className="flex items-center justify-between text-white">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                      <ArrowUpRight className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                    </div>
                    <div className="mt-3 min-w-0">
                      <p className="text-xs font-medium text-neutral-400">
                        {contact.email.label}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold text-white">
                        [email@kamu.com]
                      </p>
                    </div>
                  </button>
                )}
              </Reveal>

              <Reveal delay={100} className="flex min-w-0">
                {hasGithub ? (
                  <a
                    href={contact.github.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[76px] w-full min-w-0 flex-col justify-between rounded-xl border border-white/20 bg-white/[0.05] p-4 transition-colors hover:border-white/45 hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <div className="flex items-center justify-between text-white">
                      <Github className="h-5 w-5" aria-hidden="true" />
                      <ArrowUpRight className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                    </div>
                    <div className="mt-3 min-w-0">
                      <p className="text-xs font-medium text-neutral-400">
                        {contact.github.label}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold text-white">
                        {contact.github.handle}
                      </p>
                    </div>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setContactHint(
                        'Isi URL GitHub kamu di src/data/portfolio.ts agar tautan GitHub aktif.'
                      )
                    }
                    className="flex min-h-[76px] w-full min-w-0 flex-col justify-between rounded-xl border border-white/20 bg-white/[0.05] p-4 text-left transition-colors hover:border-white/45 hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <div className="flex items-center justify-between text-white">
                      <Github className="h-5 w-5" aria-hidden="true" />
                      <ArrowUpRight className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                    </div>
                    <div className="mt-3 min-w-0">
                      <p className="text-xs font-medium text-neutral-400">
                        {contact.github.label}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold text-white">
                        {contact.github.handle}
                      </p>
                    </div>
                  </button>
                )}
              </Reveal>

              <Reveal delay={200} className="flex min-w-0">
                {hasInstagram ? (
                  <a
                    href={contact.instagram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[76px] w-full min-w-0 flex-col justify-between rounded-xl border border-white/20 bg-white/[0.05] p-4 transition-colors hover:border-white/45 hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <div className="flex items-center justify-between text-white">
                      <Instagram className="h-5 w-5" aria-hidden="true" />
                      <ArrowUpRight className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                    </div>
                    <div className="mt-3 min-w-0">
                      <p className="text-xs font-medium text-neutral-400">
                        {contact.instagram.label}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold text-white">
                        {contact.instagram.handle}
                      </p>
                    </div>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setContactHint(
                        'Isi URL Instagram kamu di src/data/portfolio.ts agar tautan Instagram aktif.'
                      )
                    }
                    className="flex min-h-[76px] w-full min-w-0 flex-col justify-between rounded-xl border border-white/20 bg-white/[0.05] p-4 text-left transition-colors hover:border-white/45 hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <div className="flex items-center justify-between text-white">
                      <Instagram className="h-5 w-5" aria-hidden="true" />
                      <ArrowUpRight className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                    </div>
                    <div className="mt-3 min-w-0">
                      <p className="text-xs font-medium text-neutral-400">
                        {contact.instagram.label}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold text-white">
                        {contact.instagram.handle}
                      </p>
                    </div>
                  </button>
                )}
              </Reveal>
            </div>

            {contactHint && (
              <p className="mt-4 text-xs text-neutral-200">{contactHint}</p>
            )}
          </div>
        </section>
      </main>

      <footer className="relative z-10 mx-auto max-w-6xl snap-end px-4 pb-8 sm:px-6 lg:px-8">
        <Reveal revealAtBottom>
          <div className="flex flex-col items-start justify-between gap-4 rounded-[20px] border border-white/20 border-t-white/40 bg-white/[0.08] px-6 py-5 text-xs text-neutral-300 backdrop-blur-[8px] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_20px_48px_-20px_rgba(0,0,0,0.85)] sm:flex-row sm:items-center md:backdrop-blur-[14px]">
            <p>
              © {new Date().getFullYear()} {profile.name}
            </p>
            <a
              href="#top"
              className="font-medium text-white transition-colors hover:text-neutral-300"
            >
              Kembali ke atas
            </a>
          </div>
        </Reveal>
      </footer>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
