"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    MathJax?: {
      typesetPromise?: (elements?: HTMLElement[]) => Promise<void>;
      startup?: {
        promise?: Promise<void>;
      };
    };
  }
}

const MATHJAX_WAIT_MS = 15_000;

/** Resolves true once the MathJax library (not just its config) is loaded, false after a timeout. */
function whenMathJaxReady(): Promise<boolean> {
  return new Promise((resolve) => {
    const started = Date.now();
    const check = () => {
      if (typeof window.MathJax?.typesetPromise === "function") return resolve(true);
      if (Date.now() - started > MATHJAX_WAIT_MS) return resolve(false);
      window.setTimeout(check, 100);
    };
    check();
  });
}

export function MathText({
  content,
  className = ""
}: {
  content: string;
  className?: string;
}) {
  const elementRef = useRef<HTMLDivElement | null>(null);

  const autoWrapPlainMath = (value: string) => {
    const protectedBlocks: string[] = [];
    const withPlaceholders = value.replace(/\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/g, (match) => {
      const token = `@@MATH_BLOCK_${protectedBlocks.length}@@`;
      protectedBlocks.push(match);
      return token;
    });

    const autoWrapped = withPlaceholders.replace(
      /(^|[\s:(])([0-9√(][^,.;:!?\\n]*?(?:√|\^|×|÷|=)[^,.;:!?\\n]*?)(?=([)\s,.;:!?\\n]|$))/g,
      (_match, prefix: string, expression: string) => {
        const latexExpression = expression
          .trim()
          .replace(/−/g, "-")
          .replace(/×/g, "\\times ")
          .replace(/÷/g, "\\div ")
          .replace(/√([A-Za-z0-9.]+)/g, "\\sqrt{$1}")
          .replace(/([A-Za-z0-9.)]+)\^(-?[A-Za-z0-9.]+)/g, "$1^{$2}")
          .replace(/\s{2,}/g, " ")
          .trim();

        return `${prefix}\\(${latexExpression}\\)`;
      }
    );

    return autoWrapped.replace(/@@MATH_BLOCK_(\d+)@@/g, (_match, index: string) => {
      return protectedBlocks[Number(index)] ?? "";
    });
  };

  const normalizedContent = autoWrapPlainMath(content)
    .replace(/\r\n/g, "\n")
    .replace(/^\s*[.。．]\s*$/gm, "")
    .replace(/(\\\)|\\\]|[A-Za-z0-9}])\s*\n+\s*([.,;:!?])/g, "$1$2")
    .replace(/\n{3,}/g, "\n\n")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.replace(/[^\S\n]*\n[^\S\n]*/g, " ").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n\n")
    .trim();

  useEffect(() => {
    const node = elementRef.current;
    if (!node) {
      return;
    }
    let cancelled = false;

    const render = async () => {
      // window.MathJax starts as the config object from the layout; the library
      // replaces it when its script has loaded. Wait for that, or typesetting
      // silently does nothing when this component mounts first.
      const ready = await whenMathJaxReady();
      if (!ready || cancelled) return;
      const startupPromise = window.MathJax?.startup?.promise;
      if (startupPromise) {
        await startupPromise;
      }
      if (!cancelled) await window.MathJax?.typesetPromise?.([node]);
    };

    render().catch(() => {
      // Ignore render errors and keep raw text visible as fallback.
    });
    return () => {
      cancelled = true;
    };
  }, [normalizedContent]);

  return (
    <div
      ref={elementRef}
      suppressHydrationWarning
      className={`whitespace-normal break-words ${className}`.trim()}
    >
      {normalizedContent}
    </div>
  );
}
