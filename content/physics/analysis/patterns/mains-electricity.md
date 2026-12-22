# Pattern catalogue: Mains electricity, power and safety (4PH1, spec 2A–2B)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Mains electricity, power and safety appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May 2023 | P1 | Q3 | 8 | ME2 (energy on standby), ME1 (how a fuse works, why a 13 A fuse is wrong) |
| May 2024 | P1R | Q2 | 6 | ME1 (circuit breaker vs fuse), ME2 (P = IV in kW), why it trips early |
| Nov 2024 | P1 | Q3 | 7 | ME1 (double insulation, circuit breaker advantages), ME2 (current from P = IV) |
| Nov 2025 | P1 | Q3 | 6 | ME1 (circuit breaker, fuse disadvantages, earth wire) |
| Jun 2026 | P1 | Q8 (a(i)) | 1 | ME3 (a.c. vs d.c.) |
| Jun 2026 | P1R | Q3 (a, b) | 5 | ME3 (define a.c.), ME2 (power from energy and time) |

Not found: every Paper 2 and 2R; Jan 2023 P1, P1R; May 2023 P1R; Nov 2023 P1; May 2024 P1; May 2025 P1, P1R. **About half the Paper 1s (5–8 marks); power calculations also appear inside circuits and energy questions.**

## Patterns

### ME1 · Electrical safety: fuses, circuit breakers, earthing, insulation
- **Setup:** an appliance, a house's wiring, a plastic-cased power supply.
- **Asked:** explain how a fuse protects; why a given fuse rating is unsuitable; advantages of a circuit breaker over a fuse (or a fuse's disadvantages); why there is an earth wire; why a casing is all plastic (double insulation).
- **Marks:** point chains, "any two/three from": current exceeds the rating → fuse melts/breaks the circuit → isolates the appliance → prevents overheating or fire; circuit breaker: resets, faster, more sensitive; earth: in a fault current flows to earth, large current blows the fuse, casing not live.
- **Answer type:** `written`.
- **Common mistakes:** "the fuse stops electric shocks"; "the earth wire absorbs the current"; ignoring that a fuse must be just above the normal current.
- **Difficulty:** Easy one advantage, Medium a 2-mark explanation, Hard choosing a fuse rating with a calculated current.

### ME2 · Power and energy: P = IV, E = IVt, P = E/t
- **Setup:** an appliance or lamp with voltage, current, power or time (hours, minutes, mA, kW).
- **Asked:** state P = IV; calculate power (sometimes in kW), current, energy transferred in a time, power from energy and time.
- **Marks:** formula B1; substitution M1, (rearrangement M1), evaluation A1; extra marks for unit conversions (hours → s, W → kW); −1 POT.
- **Answer type:** `number` with units (M-17); formula recall (M-16).
- **Common mistakes:** time left in hours; answer in W when kW asked.
- **Difficulty:** Easy P = IV, Medium energy over hours, Hard a conversion both ways.

### ME3 · Alternating and direct current
- **Setup:** mains supply, a battery, a loudspeaker on a.c.
- **Asked:** state how a.c. differs from d.c.; describe a.c.
- **Marks:** a.c. changes direction (continually), d.c. one direction B1 each.
- **Answer type:** `written`.
- **Difficulty:** Easy.

## What this means for the build

1. **Markable now:** `number`, `written`.
2. Needed: **M-17** units (kW, hours) and the POT penalty; **M-16** formula recall.
3. **Typical marks:** 1–8, Paper 1.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2A Units (2.1) | ME2 |
| 2B Mains electricity: safety, P = IV, E = IVt, a.c. and d.c. (2.2–2.6) | ME1, ME2, ME3 |

## Templates (2026-12-22)

`content/physics/templates/p<n>/mains-electricity/` (shared logic in `content/physics/lib/mains-electricity.ts`): ME1–ME3 on both papers. Nothing is skipped.
