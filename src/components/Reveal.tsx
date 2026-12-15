import { useEffect, useRef, useState, type ReactNode } from 'react';

type RevealDelay = 0 | 100 | 200 | 300 | 400;

interface RevealProps {
  children: ReactNode;
  as?: 'div' | 'li';
  delay?: RevealDelay;
  className?: string;
  immediate?: boolean;
  revealAtBottom?: boolean;
}

const DELAY_CLASS_MAP: Record<RevealDelay, string> = {
  0: 'delay-0',
  100: 'delay-100',
  200: 'delay-200',
  300: 'delay-300',
  400: 'delay-[400ms]',
};

export default function Reveal({
  children,
  as = 'div',
  delay = 0,
  className = '',
  immediate = false,
  revealAtBottom = false,
}: RevealProps) {
  const divRef = useRef<HTMLDivElement>(null);
  const liRef = useRef<HTMLLIElement>(null);

  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    return reduced || typeof IntersectionObserver === 'undefined';
  });

  useEffect(() => {
    if (isVisible) return;

    if (immediate) {
      let frame2 = 0;
      const frame1 = window.requestAnimationFrame(() => {
        frame2 = window.requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });
      return () => {
        window.cancelAnimationFrame(frame1);
        window.cancelAnimationFrame(frame2);
      };
    }

    const el = as === 'li' ? liRef.current : divRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      {
        rootMargin: '0px 0px -15% 0px',
        threshold: 0,
      }
    );

    observer.observe(el);

    if (!revealAtBottom) {
      return () => {
        observer.disconnect();
      };
    }

    // Only run bottom-scroll safeguard for bottom-most elements (e.g. footer) using rAF throttling
    let rafId = 0;
    const onScrollToBottom = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const nearBottom =
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 4;
        if (nearBottom) {
          setIsVisible(true);
          observer.unobserve(el);
          window.removeEventListener('scroll', onScrollToBottom);
        }
      });
    };
    window.addEventListener('scroll', onScrollToBottom, { passive: true });

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollToBottom);
    };
  }, [as, immediate, isVisible, revealAtBottom]);

  const sharedClassName = `transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none ${DELAY_CLASS_MAP[delay]} ${
    isVisible ? 'translate-y-0 opacity-100' : 'translate-y-[28px] opacity-0'
  } ${className}`;

  if (as === 'li') {
    return (
      <li ref={liRef} className={sharedClassName}>
        {children}
      </li>
    );
  }

  return (
    <div ref={divRef} className={sharedClassName}>
      {children}
    </div>
  );
}
