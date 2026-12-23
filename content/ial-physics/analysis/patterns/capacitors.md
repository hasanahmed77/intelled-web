# Pattern catalogue: Capacitors (YPH11 Unit 4, spec 4D)

Written 2026-12-22 from the Pearson papers and mark schemes in `sources/ial-physics/` (WPH14: Oct 2025, Jan 2026, June 2026, Oct 2026; Oct 2026 has no mark scheme yet, and the archive has no recent examiner reports, so common mistakes come from the mark schemes' notes and our own teaching experience). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Capacitors appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Oct 2025 | U4 | Q12 | 3 | CA1 |
| Oct 2025 | U4 | Q20 | 7 | CA1, CA2 |
| Jan 2026 | U4 | Q15 | 12 | CA1, CA2 |
| June 2026 | U4 | Q7 | 1 | CA2 |
| June 2026 | U4 | Q16 | 6 | CA2 |
| Oct 2026 | U4 | Q2 | 1 | CA2 |
| Oct 2026 | U4 | Q18 | 9 | CA1, CA2 |

Not found: none; every sitting has a question on it.

## Patterns

### CA1 · Capacitance and energy stored
- **Setup:** a capacitor charged to a p.d. (touchscreen, defibrillator, calculator backup).
- **Asked:** charge, energy stored, whether enough energy is stored.
- **Marks:** M1 Q = CV or W = ½CV², A1.
- **Answer type:** `number` with units; `choice`
- **Common mistakes:** forgetting the ½; µF not converted.
- **Difficulty:**
  - Easy: Q = CV
  - Medium: W = ½CV²
  - Hard: enough energy after partial discharge

### CA2 · Charging and discharging (core practical 11)
- **Setup:** an RC circuit, with Q-t, V-t or I-t graphs.
- **Asked:** time constant meaning, Q = Q₀e^(-t/RC), time to fall to a value, R from a graph, sketch a discharge curve.
- **Marks:** M1 RC, M1 ln equation, A1; sketch 2 marks.
- **Answer type:** `number` with units; `written`; sketching needs M-9
- **Common mistakes:** using log10 instead of ln.
- **Difficulty:**
  - Easy: time constant RC
  - Medium: charge after a time
  - Hard: R from a charging graph, or time for a given fraction

## What this means for the build

1. `unit`: the farad (F) is not in `units.ts` yet; needed: farad unit (F) in the units engine.
2. Sketches need M-9 (`choice` until then).
3. Typical marks: 8-14 per paper.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4D Capacitance, energy stored, charging and discharging, exponential decay and the time constant (100-104) | CA1, CA2 |

## Templates (2026-12-23)

- capacitance-and-energy (CA1), charging-and-discharging (CA2).
