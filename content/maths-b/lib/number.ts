// Shared helpers for Number, primes and factors templates.
import { isPrime, primeFactors } from "@/features/marking/answers/number";
import type { NumberSpec } from "@/features/marking/types";

export { isPrime, primeFactors };

/** Prime → power, e.g. 360 → {2: 3, 3: 2, 5: 1}. */
export type Factorisation = Record<number, number>;

export function factorise(n: number): Factorisation {
  return Object.fromEntries(primeFactors(n));
}

export function valueOf(f: Factorisation): number {
  return Object.entries(f).reduce((acc, [p, k]) => acc * Number(p) ** k, 1);
}

/** The primes in a factorisation, smallest first. */
export function primesOf(f: Factorisation): number[] {
  return Object.keys(f)
    .map(Number)
    .filter((p) => f[p] > 0)
    .sort((a, b) => a - b);
}

/** Lowest power of each prime in both (HCF). */
export function hcfOf(a: Factorisation, b: Factorisation): Factorisation {
  const out: Factorisation = {};
  for (const p of primesOf(a)) if (b[p]) out[p] = Math.min(a[p], b[p]);
  return out;
}

/** Highest power of each prime in either (LCM). */
export function lcmOf(a: Factorisation, b: Factorisation): Factorisation {
  const out: Factorisation = { ...a };
  for (const p of primesOf(b)) out[p] = Math.max(out[p] ?? 0, b[p]);
  return out;
}

export function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

export function lcm(a: number, b: number): number {
  return (a / gcd(a, b)) * b;
}

/** Index form in LaTeX (inside \( \)), e.g. "2^{3} \times 3^{2} \times 5". "1" for an empty product. */
export function indexLatex(f: Factorisation): string {
  const primes = primesOf(f);
  if (!primes.length) return "1";
  return primes.map((p) => (f[p] === 1 ? `${p}` : `${p}^{${f[p]}}`)).join(" \\times ");
}

/** Every prime written out, e.g. "2 \times 2 \times 3". */
export function expandedLatex(f: Factorisation): string {
  return primesOf(f)
    .flatMap((p) => Array<string>(f[p]).fill(String(p)))
    .join(" \\times ");
}

export const numberSpec = (value: number, form?: NumberSpec["form"]): NumberSpec =>
  form ? { type: "number", value, form } : { type: "number", value };

export const primeSpec = (value: number): NumberSpec => ({ type: "number", value, form: "prime-factors" });
