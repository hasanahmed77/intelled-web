# Pattern catalogue: Gases: particles, temperature and the gas laws (4PH1, spec 5E–5F)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Gases appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P1 | Q11 | 9 | GA1 (how atoms exert pressure), GA2 (cooling: slower particles), GA5 (temperature from KE of an atom) |
| Jan 2023 | P1R | Q3 (b(iv)) | 3 | GA4 (volume of a balloon at depth, given p₁V₁ = p₂V₂) — inside a density-and-pressure question |
| May 2023 | P1 | Q9 (c) | 3 | GA2 (gas pressure rises with temperature, particle ideas) — inside a density-and-pressure question |
| Nov 2023 | P1 | Q11 (b) | 7 | GA1 (why pressure rises with temperature), GA3 (pressure at a new °C) — inside a density-and-pressure question |
| Nov 2023 | P2 | Q5 (a) | 1 | GA2 (°C to kelvin) |
| May 2024 | P1 | Q9 (c) | 3 | GA1 (how molecules exert pressure on a bottle) |
| May 2024 | P1R | Q11 | 6 | GA1 (how molecules exert pressure), GA4 (new pressure after a smaller width) |
| May 2024 | P2 | Q8 (a) | 1 | GA2 (°C to kelvin) |
| Nov 2024 | P1 | Q7 (c) | 7 | GA1 (air pressure on tank walls), GA3 (pressure at a new °C) |
| Nov 2025 | P1 | Q12 | 16 | GA1 (random motion; collisions make pressure; larger volume lowers pressure), manometer height, GA3 (temperature in °C for a new pressure) |
| Jun 2026 | P1 | Q2 (b, c) | 9 | GA3 (atmospheric pressure at a new °C; assumptions), GA5 (molecule speed from KE) |
| Jun 2026 | P1R | Q8 | 12 | GA2 (absolute zero from a KE–temperature graph), GA4 (pressure when volume doubles, explain), GA3 (new pressure) |

Not found as its own question: Jan 2023 P1R (main), P2, P2R; May 2023 P1R, P2, P2R; Nov 2023 P1 (main); May 2024 P2R; Nov 2024 P2; May 2025 all; Nov 2025 P2; Jun 2026 P2, P2R. **On most Paper 1s, often as the last parts of a pressure question: 3–16 marks.**

## Patterns

### GA1 · How gas particles exert pressure
- **Asked:** explain pressure from collisions (particles move randomly, collide with the walls, change momentum, exert a force; pressure = force/area); why pressure rises with temperature (faster, more frequent and harder collisions); why pressure falls when volume increases (collisions less frequent); define random motion.
- **Marks:** "any two/three/four from" chains.
- **Answer type:** `written`.
- **Common mistakes:** "particles collide with each other so pressure rises"; "particles get bigger".
- **Difficulty:** Easy 2 marks, Medium 3, Hard 4 with a law.

### GA2 · Temperature, kelvin and absolute zero
- **Asked:** convert °C to K (+273); explain absolute zero (particles stop moving, KE zero, can't go lower) from a graph; what happens to particles as gas cools.
- **Marks:** conversion B1; points.
- **Answer type:** `number` (accept 273 or 273.15); `written`.
- **Difficulty:** Easy convert, Medium explain.

### GA3 · Pressure and temperature (p₁/T₁ = p₂/T₂)
- **Setup:** a tank, a car tyre, a planet's atmosphere; formula given.
- **Asked:** new pressure, or new temperature (answer in °C); state assumptions (volume and amount of gas constant).
- **Marks:** both temperatures in kelvin M1; substitution M1, rearrangement M1, A1.
- **Answer type:** `number`; `written` for assumptions.
- **Common mistakes:** using °C; forgetting to convert the answer back to °C.
- **Difficulty:** Medium new pressure, Hard new temperature in °C.

### GA4 · Pressure and volume (p₁V₁ = p₂V₂)
- **Setup:** a balloon under water, a container squeezed, volume doubled; formula given.
- **Asked:** new pressure or volume (sometimes from dimensions first); explain the change.
- **Marks:** volume evaluated M1; substitution M1, rearrangement M1, A1.
- **Answer type:** `number`; `written`.
- **Difficulty:** Medium–Hard.

### GA5 · Kinetic energy of gas particles
- **Setup:** atoms or molecules with a mass in standard form; mean KE proportional to kelvin temperature (constant given).
- **Asked:** temperature from speed (KE = ½mv² first); mean speed from temperature.
- **Marks:** KE M1, evaluation, rearrangement M1, A1.
- **Answer type:** `number` (standard form).
- **Difficulty:** Hard.

## What this means for the build

1. **Markable now:** `number`, `written` (most of this topic).
2. Needed: **M-17** standard form, kelvin/°C answers.
3. Needed: **C-6** physics diagrams: particles in a box, KE–temperature graphs, manometers.
4. **Typical marks:** 3–16, Paper 1.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 5E Gas molecules, absolute zero and the Kelvin scale (5.15–5.19) | GA1, GA2, GA5 |
| 5F Gas laws: pressure with temperature and with volume (5.20–5.22) | GA3, GA4 |

## Templates (2026-12-15)

Both papers: `content/physics/templates/p1/gases/` and `p2/` (shared logic in `content/physics/lib/gases.ts`). GA1–GA4 are covered.

**Skipped:**
- GA2: finding absolute zero from a KE–temperature graph (needs C-6).
- GA5 (all of it): a particle's kinetic energy is about 10⁻²¹ J, and the `number` answer type can't mark values that small. `close()` uses an absolute tolerance of 1e-9, and `round()` adds 1e-12 before rounding, so every tiny value counts as equal. The pattern is written in `lib/gases.ts` (`ga5`) and gets templates once the engine is fixed.
