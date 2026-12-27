/**
 * Shared playback for the explainer visuals in VizFrame.astro.
 *
 * A visual is a list of steps. The runtime shows one step at a time while the
 * visual is on screen, and pauses when it leaves. A click on a step dash
 * stops autoplay and shows that step. Under reduced motion it shows only the
 * final step, with no playback.
 */
export interface Timeline {
  count: number;
  duration: (index: number) => number;
  render: (index: number, instant: boolean) => void;
  loop?: boolean;
}

const VISIBLE_THRESHOLD = import.meta.env.PUBLIC_VIZ_VISIBLE_THRESHOLD;

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Restart a CSS animation on an element by toggling a class. */
export function restartClass(element: Element, className: string): void {
  element.classList.remove(className);
  void element.getBoundingClientRect();
  element.classList.add(className);
}

export function runTimeline(root: HTMLElement, timeline: Timeline): void {
  const dashes = [
    ...root.querySelectorAll<HTMLButtonElement>('[data-viz-step]'),
  ];
  const ring = root.querySelector('[data-viz-ring]');
  const replay = root.querySelector<HTMLButtonElement>('[data-viz-replay]');
  const loop = timeline.loop ?? true;
  const reduced = prefersReducedMotion();

  let index = -1;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let manual = false;
  let visible = false;

  function show(next: number, instant = reduced) {
    index = next;
    root.style.setProperty('--viz-step-ms', `${timeline.duration(next)}ms`);

    dashes.forEach((dash, n) => {
      dash.setAttribute('aria-current', n === next ? 'step' : 'false');
    });

    if (ring && !instant) restartClass(ring, 'is-running');
    timeline.render(next, instant);
  }

  function schedule() {
    clearTimeout(timer);
    if (manual || !visible || reduced) return;
    if (index === timeline.count - 1 && !loop) return;

    timer = setTimeout(() => {
      show((index + 1) % timeline.count);
      schedule();
    }, timeline.duration(index));
  }

  dashes.forEach((dash, n) => {
    dash.addEventListener('click', () => {
      manual = true;
      clearTimeout(timer);
      show(n, true);
      ring?.classList.add('is-full');
    });
  });

  replay?.addEventListener('click', () => {
    manual = false;
    ring?.classList.remove('is-full');
    show(0, false);
    schedule();
  });

  if (reduced) {
    root.setAttribute('data-inview', '');
    ring?.classList.add('is-full');
    show(timeline.count - 1, true);
    return;
  }

  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      root.toggleAttribute('data-paused', !visible);

      if (!visible) {
        clearTimeout(timer);
        return;
      }

      root.setAttribute('data-inview', '');
      if (index === -1) show(0);
      schedule();
    },
    { threshold: VISIBLE_THRESHOLD },
  ).observe(root);
}

/** Timers that one step starts; cleared when the next step starts. */
export function stepTimers() {
  let timers: ReturnType<typeof setTimeout>[] = [];

  return {
    after(ms: number, action: () => void) {
      timers.push(setTimeout(action, ms));
    },
    clear() {
      timers.forEach(clearTimeout);
      timers = [];
    },
  };
}
