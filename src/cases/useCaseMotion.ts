import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, type RefObject } from 'react';
import { ease, prefersReducedMotion } from '../design/motion';
import type { CaseStudy } from './types';

gsap.registerPlugin(ScrollTrigger);

/**
 * The case study's scroll choreography. With reduced motion none of it runs: every
 * composition is already in its final state in the CSS.
 *
 * Pictures don't just fade in: they move through their frames, tied to the scroll.
 * - The hero: a `photo` opening shrinks into a postcard as you leave it, the photo sliding
 *   inside it and the interface layers drifting off at their own speeds. A `stage` opening's
 *   picture grows from a framed window to the full width while the capture pulls back.
 * - [data-pan]: a photograph wider than its window travels sideways across it.
 * - Browser captures: start close on one side of the design and pull back to the whole page
 *   by the time they reach the middle of the screen, where they can be read.
 * - .cs-layer: pieces of the interface drift against their photograph.
 * - Phone rows: the row slides sideways while the phones rise at different speeds.
 * - Track galleries and reels: pinned while the strip slides sideways; inside each frame the
 *   picture moves against the strip, so it travels through its frame.
 * - [data-reveal]: text rises into place once, as it enters.
 */
export function useCaseMotion(root: RefObject<HTMLElement | null>, study: CaseStudy | null) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !study || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const scrub = 0.6;
      const passing = (trigger: Element) => ({ trigger, start: 'top bottom', end: 'bottom top', scrub });
      const mm = gsap.matchMedia();

      /* ------------------------------------------------------------- hero */
      const hero = el.querySelector<HTMLElement>('[data-hero]');
      const media = el.querySelector<HTMLElement>('[data-hero-media]');
      const text = el.querySelector<HTMLElement>('[data-hero-text]');
      if (hero && media && text) {
        gsap.from(text.children, { y: 40, opacity: 0, duration: 1.1, ease: ease.out, stagger: 0.08, delay: 0.15 });
        if (study.hero.layout === 'photo') {
          const layers = media.querySelectorAll<HTMLElement>('.cs-layer');
          gsap.from(media, { scale: 1.08, duration: 1.6, ease: ease.out });
          gsap.from(layers, { yPercent: 30, opacity: 0, duration: 1.2, ease: ease.out, stagger: 0.12, delay: 0.5 });
          const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
          tl.to(media, { scale: 0.8, rotation: -2.5, yPercent: 10, '--postcard': 1, ease: 'none' }, 0)
            .to(text, { yPercent: -40, opacity: 0, ease: 'none' }, 0)
            .fromTo(media.querySelector('img'), { xPercent: 0 }, { xPercent: -9, ease: 'none' }, 0);
          layers.forEach((l) => {
            const speed = Number(l.dataset.speed);
            tl.to(l, { yPercent: -110 * speed, xPercent: 12 * speed, ease: 'none' }, 0);
          });
        } else {
          gsap.from(media, { y: 80, opacity: 0, duration: 1.3, ease: ease.out, delay: 0.3 });
          gsap.fromTo(media, { '--grow': 0 }, { '--grow': 1, ease: 'none', scrollTrigger: { trigger: media, start: 'top 85%', end: 'top 15%', scrub: true } });
          const capture = media.querySelector('.cs-frame--browser > img');
          if (capture) {
            gsap.fromTo(capture, { scale: 1.45, transformOrigin: '15% 25%' }, { scale: 1, ease: 'none', scrollTrigger: { trigger: media, start: 'top 85%', end: 'top 10%', scrub } });
          }
        }
      }

      /* ----------------------------------------------- photographs: pan */
      el.querySelectorAll<HTMLElement>('[data-pan]').forEach((frame, i) => {
        const pic = frame.querySelector('img');
        if (!pic) return;
        // Directions alternate down the page unless the composition chose one.
        const dir = frame.dataset.pan === 'right' ? -1 : frame.dataset.pan === 'left' ? 1 : i % 2 ? -1 : 1;
        if (frame.hasAttribute('data-capture')) {
          // A screen capture is shown whole on phones, so there it pulls back instead.
          mm.add('(min-width: 640px)', () => {
            gsap.fromTo(pic, { xPercent: 8 * dir }, { xPercent: -8 * dir, ease: 'none', scrollTrigger: passing(frame) });
          });
          mm.add('(max-width: 639px)', () => {
            gsap.fromTo(pic, { scale: 1.35, transformOrigin: dir > 0 ? '0% 40%' : '100% 40%' }, { scale: 1, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'center 55%', scrub } });
          });
          return;
        }
        gsap.fromTo(pic, { xPercent: 9 * dir, scale: 1.06 }, { xPercent: -9 * dir, scale: 1, ease: 'none', scrollTrigger: passing(frame) });
      });

      /* ----------------------------------------- browser captures: pull back */
      el.querySelectorAll<HTMLElement>('.cs-frame--browser > img').forEach((pic, i) => {
        if (pic.closest('[data-hero], .cs-sequence__stage, .cs-gallery--track')) return;
        gsap.fromTo(
          pic,
          { scale: 1.4, transformOrigin: i % 2 ? '100% 30%' : '0% 30%' },
          { scale: 1, ease: 'none', scrollTrigger: { trigger: pic.parentElement, start: 'top bottom', end: 'center 55%', scrub } },
        );
      });

      /* ------------------------------------------------ interface layers */
      el.querySelectorAll<HTMLElement>('.cs-scene').forEach((scene) => {
        scene.querySelectorAll<HTMLElement>('.cs-layer').forEach((l) => {
          const speed = Number(l.dataset.speed);
          gsap.fromTo(l, { yPercent: 60 * speed, xPercent: -14 * speed }, { yPercent: -60 * speed, xPercent: 14 * speed, ease: 'none', scrollTrigger: passing(scene) });
        });
      });

      /* ------------------------------------------------------ phone rows */
      el.querySelectorAll<HTMLElement>('.cs-gallery--phones, .cs-gallery--trio[data-tall]').forEach((g) => {
        if (g.classList.contains('cs-gallery--phones')) {
          gsap.fromTo(g.querySelector('.cs-gallery__items'), { xPercent: 5 }, { xPercent: -5, ease: 'none', scrollTrigger: passing(g) });
        }
        g.querySelectorAll('.cs-gallery__items > li').forEach((li, i) => {
          const d = i % 2 ? 1 : -1;
          gsap.fromTo(li.firstElementChild, { yPercent: 8 * d }, { yPercent: -8 * d, ease: 'none', scrollTrigger: passing(g) });
        });
      });

      /* ----------------------- drawings and comparisons: arrive sideways */
      // They can't be cropped, so instead of panning, each half slides in from its own side.
      el.querySelectorAll<HTMLElement>('.cs-gallery--pair, .cs-compare').forEach((g) => {
        g.querySelectorAll<HTMLElement>('.cs-gallery__items > li > img, .cs-compare__pair > div > :is(img, .cs-frame)').forEach((pic, i) => {
          gsap.fromTo(pic, { xPercent: i % 2 ? 14 : -14, rotation: i % 2 ? 2 : -2 }, { xPercent: 0, rotation: 0, ease: 'none', scrollTrigger: { trigger: g, start: 'top bottom', end: 'center 60%', scrub } });
        });
      });

      /* --------------------------------------- long pages: scroll inside */
      // The block holds still while the page capture scrolls through its window, top to foot.
      // Side by side on wide screens the whole block pins; stacked, just the window.
      el.querySelectorAll<HTMLElement>('[data-page]').forEach((win) => {
        const view = win.querySelector<HTMLElement>('.cs-page__view');
        const pic = view?.querySelector('img');
        const block = win.closest<HTMLElement>('.cs-page');
        if (!view || !pic || !block) return;
        win.dataset.moving = '';
        const distance = () => Math.max(0, pic.offsetHeight - view.clientHeight);
        const run = (pinned: HTMLElement) =>
          gsap.fromTo(pic, { y: 0 }, {
            y: () => -distance(),
            ease: 'none',
            scrollTrigger: { trigger: pinned, start: 'center center', end: () => `+=${distance() * 0.7}`, pin: true, scrub, invalidateOnRefresh: true },
          });
        mm.add('(min-width: 900px)', () => run(block.hasAttribute('data-plain') ? win : block));
        mm.add('(max-width: 899px)', () => run(win));
      });

      /* ---------------------------------------- sideways strips, pinned */
      const strip = (section: HTMLElement, row: HTMLElement, width: () => number, start: string, extra: number) => {
        const distance = () => Math.max(0, row.scrollWidth - width());
        if (!distance()) return null;
        section.dataset.pinned = '';
        return gsap.to(row, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start,
            end: () => `+=${distance() * extra}`,
            pin: true,
            scrub,
            invalidateOnRefresh: true,
            onUpdate: (st) => section.style.setProperty('--progress', String(st.progress)),
          },
        });
      };
      // Inside a frame crossing the screen, its picture moves the other way.
      const against = (slide: gsap.core.Tween, item: Element, target: Element | null, from: gsap.TweenVars, to: gsap.TweenVars) => {
        if (!target) return;
        gsap.fromTo(target, from, { ...to, ease: 'none', scrollTrigger: { trigger: item, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true } });
      };

      // Pins are made in page order, so each one's place accounts for the pins above it.
      el.querySelectorAll<HTMLElement>('.cs-gallery--track, [data-reel]').forEach((section) => {
        if (section.matches('[data-reel]')) {
          const row = section.querySelector<HTMLElement>('.cs-reel__strip');
          const viewport = section.querySelector<HTMLElement>('.cs-reel__viewport');
          if (!row || !viewport) return;
          const slide = strip(section, row, () => viewport.clientWidth, 'top top', 1.2);
          if (!slide) return;
          row.querySelectorAll('.cs-reel__slide').forEach((s) => {
            against(slide, s, s.querySelector('.cs-reel__img'), { xPercent: -12 }, { xPercent: 12 });
            against(slide, s, s.querySelector('.cs-reel__layer'), { xPercent: 45, rotation: 2.5 }, { xPercent: -45, rotation: -2.5 });
          });
          return;
        }
        const row = section.querySelector<HTMLElement>('.cs-gallery__items');
        if (!row) return;
        const slide = strip(section, row, () => row.clientWidth, 'center center', 1);
        if (!slide) return;
        row.querySelectorAll(':scope > li').forEach((li, i) => {
          const capture = li.querySelector('.cs-frame--browser > img');
          if (capture) against(slide, li, capture, { xPercent: -6, scale: 1.14 }, { xPercent: 6, scale: 1.14 });
          else against(slide, li, li.firstElementChild, { yPercent: i % 2 ? 6 : -6 }, { yPercent: i % 2 ? -6 : 6 });
        });
      });

      /* ------------------------------------------------------------ text */
      ScrollTrigger.batch(el.querySelectorAll('[data-reveal]'), {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => gsap.fromTo(batch, { y: 48, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: ease.out, stagger: 0.08, overwrite: true }),
      });
      // Triggers made before a pin further up the page still need to sit below it.
      ScrollTrigger.sort();
    }, el);

    // Images carry their sizes, but the display face arrives late and changes line breaks.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);

    return () => {
      window.removeEventListener('load', refresh);
      ctx.revert();
    };
  }, [root, study]);
}
