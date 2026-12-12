import { useEffect } from "react";

export const SCRAMBLE_GLYPHS =
  "=%0*#+/[1>]<}|$@ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

const TARGET_SELECTOR = "h1, h2, h3, h4, p, a, button, span, th, td, label, li";
const SKIP_ANCESTOR_SELECTOR =
  '[data-no-scramble="true"], [aria-hidden="true"], [aria-live], [role="switch"], .sr-only, svg, input, textarea, select, option';

export function computeScrambleFrame(
  cleanText: string,
  progress: number,
  elapsedMs: number
): string {
  const len = cleanText.length;
  const revealed = Math.floor(Math.min(1, Math.max(0, progress)) * len);
  if (revealed >= len) return cleanText;

  let out = "";
  const step = Math.floor(elapsedMs / 32);
  for (let i = 0; i < len; i++) {
    const ch = cleanText[i];
    if (i < revealed || /\s/.test(ch)) {
      out += ch;
    } else {
      out += SCRAMBLE_GLYPHS[(i * 7 + step) % SCRAMBLE_GLYPHS.length];
    }
  }
  return out;
}

function getDirectTextNode(el: Element): Text | null {
  if (el.children.length > 0 || el.closest(SKIP_ANCESTOR_SELECTOR)) {
    return null;
  }
  const textNode = Array.from(el.childNodes).find(
    (node): node is Text =>
      node.nodeType === Node.TEXT_NODE && (node.nodeValue?.trim().length ?? 0) > 0
  );
  return textNode ?? null;
}

export function useTextScramble(containerId: string, motionPaused: boolean) {
  useEffect(() => {
    const container = document.getElementById(containerId);
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (motionPaused || prefersReduced) return;

    const seen = new WeakSet<Element>();
    const active = new Set<{
      node: Text;
      cleanText: string;
      lastWritten: string;
      rafId: number;
    }>();

    const animateElement = (el: Element) => {
      if (seen.has(el)) return;
      const textNode = getDirectTextNode(el);
      if (!textNode) return;

      const cleanText = textNode.nodeValue ?? "";
      if (!cleanText.trim()) return;

      seen.add(el);
      if (
        (el.tagName === "A" || el.tagName === "BUTTON") &&
        !el.hasAttribute("aria-label")
      ) {
        el.setAttribute("aria-label", cleanText.trim());
      }

      const duration = Math.min(680, Math.max(320, cleanText.length * 16));
      const startTime = performance.now();
      const job = {
        node: textNode,
        cleanText,
        lastWritten: cleanText,
        rafId: 0,
      };
      active.add(job);

      const tick = (now: number) => {
        if (!job.node.isConnected) {
          active.delete(job);
          return;
        }
        if (
          job.node.nodeValue !== job.lastWritten &&
          job.node.nodeValue !== job.cleanText
        ) {
          active.delete(job);
          return;
        }

        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        if (progress >= 1) {
          job.node.nodeValue = job.cleanText;
          job.lastWritten = job.cleanText;
          active.delete(job);
          return;
        }

        const scrambled = computeScrambleFrame(job.cleanText, progress, elapsed);
        job.node.nodeValue = scrambled;
        job.lastWritten = scrambled;
        job.rafId = window.requestAnimationFrame(tick);
      };

      job.rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            animateElement(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.05 }
    );

    const scan = () => {
      container.querySelectorAll(TARGET_SELECTOR).forEach((el) => {
        if (!seen.has(el) && getDirectTextNode(el)) {
          observer.observe(el);
        }
      });
    };

    scan();

    const mutationObserver = new MutationObserver(() => {
      scan();
    });
    mutationObserver.observe(container, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      active.forEach((job) => {
        window.cancelAnimationFrame(job.rafId);
        if (job.node.isConnected && job.node.nodeValue === job.lastWritten) {
          job.node.nodeValue = job.cleanText;
        }
      });
      active.clear();
    };
  }, [containerId, motionPaused]);
}
