import { MathText } from "@/shared/ui/math-text";

/** Question text: one block per line (content uses newlines for line breaks, inline LaTeX for maths). */
export function QuestionText({ text, className = "" }: { text: string; className?: string }) {
  const lines = text.split("\n").filter((l) => l.trim());
  return (
    <div className={`space-y-1 ${className}`}>
      {lines.map((line, i) => (
        <MathText key={i} content={line} />
      ))}
    </div>
  );
}

/**
 * An SVG diagram. Only for SVG from our own renderers (e.g. renderVenn),
 * which escape all text; never for user input.
 */
export function Diagram({ svg, alt, className = "max-w-md" }: { svg: string; alt: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={alt}
      className={`${className} text-zinc-200 [&_svg]:h-auto [&_svg]:w-full`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
