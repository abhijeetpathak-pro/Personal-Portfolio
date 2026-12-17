import { useCallback, useEffect, useState } from "react";
import { useLocation } from "wouter";
import { decimalsOf, formatMetric, parseMetric, barWidths, type Result } from "./metrics";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Steps a result from its "before" value to its "after" value (like an odometer),
 * restarting whenever `runKey` changes. Returns the text to show and the bar width.
 */
export function useMetricRun(result: Result | undefined, runKey: string, delay: number, active = true) {
  const STEPS = 6;
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!result || !active) return;
    if (prefersReducedMotion()) {
      setStep(STEPS);
      return;
    }
    setStep(0);
    let i = 0;
    let interval: number | undefined;
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        i += 1;
        setStep(i);
        if (i >= STEPS && interval) window.clearInterval(interval);
      }, 800 / STEPS);
    }, delay);
    return () => {
      window.clearTimeout(start);
      if (interval) window.clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runKey, active]);

  if (!result) return { text: "", width: 100, done: false };
  const b = parseMetric(result.before);
  const a = parseMetric(result.after);
  const decimals = Math.max(decimalsOf(result.before), decimalsOf(result.after));
  const grouped = /,/.test(result.before + result.after);
  const value = b + (a - b) * (step / STEPS);
  const text = step >= STEPS ? result.after : step === 0 ? result.before : formatMetric(value, decimals, grouped);
  const widths = barWidths(result);
  return { text, width: step === 0 ? widths.before : widths.after, done: step >= STEPS };
}

/** True once the element has scrolled into view. Works for elements that mount after data loads. */
export function useInView<T extends Element>(options?: IntersectionObserverInit) {
  const [el, setEl] = useState<T | null>(null);
  const [inView, setInView] = useState(false);
  const ref = useCallback((node: T | null) => setEl(node), []);
  useEffect(() => {
    if (!el || inView) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      entries => {
        if (entries.some(e => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08, ...options },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [el, inView]);
  return { ref, inView };
}
/** Scroll to a section on the home page, navigating there first when needed. */
export function useSectionNav() {
  const [location, navigate] = useLocation();
  return (id: string) => {
    if (location === "/") {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
        history.replaceState(null, "", `/#${id}`);
        return;
      }
    }
    navigate(`/#${id}`);
  };
}

export function usePageTitle(title: string | null | undefined) {
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      resolve(result.includes(",") ? result.slice(result.indexOf(",") + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error("Could not read the file"));
    reader.readAsDataURL(file);
  });
}
