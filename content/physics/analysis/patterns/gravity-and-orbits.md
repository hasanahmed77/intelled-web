# Pattern catalogue: Gravity and orbits (4PH1, spec 8A–8B)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Gravity and orbits appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P1R | Q2 (a–c) | 8 | GO2 (draw the Moon's orbit and a comet's orbit), GO3 (Earth's orbital speed in km/s), GO1 (multiple choice: force) |
| Jan 2023 | P2 | Q8 (a) | 6 | binary star light curve: why dips differ, GO3 (period from a graph; orbital radius) |
| May 2023 | P1R | Q2 | 7 | GO1 (multiple choice: what orbits Earth; which force), GO3 (ISS orbital speed; show about 15 orbits a day) |
| May 2023 | P1R | Q11 | 7 | GO4 (justify g × distance² = constant from a table; g at a mountain top) |
| Nov 2023 | P1 | Q1 | 5 | GO1 (multiple choice: universe, unit of g, why g on the Moon is less; Moon's orbit diagram) |
| Nov 2023 | P1 | Q8 | 6 | GO2 (force arrow for a star orbiting a galaxy centre), GO3 (show a light year ≈ 10¹⁶ m; orbital period in standard form) |
| May 2024 | P1 | Q1 | 5 | GO2 (draw the Moon orbiting Earth), GO1 (force; another orbiting object; planet vs comet orbit) |
| Nov 2024 | P1 | Q1 | 9 | GO2 (draw a comet's orbit; force arrow), GO1 (multiple choice: type of force), GO3 (planet's speed to 2 sf), liquid-water region for a blue star |
| May 2025 | P1 | Q2 (a) | 4 | GO1 (tick the orbital path of each object; name the force) |
| May 2025 | P1R | Q8 | 7 | GO1 (our galaxy), GO2 (orbits of a planet and its moon), GO3 (show a period ratio is 2 : 3) |
| Nov 2025 | P1 | Q1 (b) | 3 | GO3 (orbital speed of a star in km/s) |
| Nov 2025 | P2 | Q2 | 6 | GO4 (why a scatter graph; evaluate g × diameter² = constant; what else affects g) |
| Jun 2026 | P1 | Q3 | 6 | GO1 (multiple choice: identify a comet; force arrow), GO3 (Moon's orbital speed in km/s), why g differs |
| Jun 2026 | P1R | Q1 (a) | 4 | GO1 (name four objects in an orbit diagram) |

Not found: Jan 2023 P1, P2R; May 2023 P1, P2, P2R; Nov 2023 P2; May 2024 P1R, P2, P2R; Nov 2024 P2; May 2025 P2, P2R; Jun 2026 P2, P2R. **Nearly every Paper 1 or 1R, often Q1 (3–9 marks).**

## Patterns

### GO1 · The Solar System and gravity
- **Asked:** objects in the Solar System and what orbits what (moons, planets, comets, satellites); the force responsible (gravity); the galaxy (Milky Way); unit of g (N/kg); why g differs between bodies (mass, radius); identify objects from an orbit diagram.
- **Marks:** B1 each.
- **Answer type:** multiple choice (M-13); `text` (accepted names); tick table (M-14); `written`.
- **Common mistakes:** "magnetic force"; g "depends on distance from the Sun".
- **Difficulty:** Easy.

### GO2 · Drawing orbits and forces
- **Asked:** draw a circular orbit centred on a planet, an elliptical comet orbit with the star at a focus; draw the force arrow towards the centre.
- **Marks:** shape B1, centred/correct body B1; arrow B1.
- **Answer type:** drawing needed (M-9); a force arrow as a direction choice (M-15).
- **Difficulty:** Easy–Medium.

### GO3 · Orbital speed v = 2πr/T
- **Setup:** radius in km or m; period in days, hours or years (given conversions); light years.
- **Asked:** orbital speed in km/s (to sf); period from speed; radius from speed and period; show a number of orbits per day or a period ratio.
- **Marks:** time conversion B1 or M1; substitution M1, A1; formula given.
- **Answer type:** `number` (sf, standard form, km/s) (M-17 for unit conversions).
- **Common mistakes:** diameter for radius; days not converted to seconds; m/s left when km/s is asked.
- **Difficulty:** Easy speed, Medium with conversions, Hard rearranged.

### GO4 · Evaluating gravity relationships
- **Setup:** a table of g against distance or diameter.
- **Asked:** use two or more rows to test g × r² = constant; predict g at a height; why a scatter graph (continuous data).
- **Marks:** constant from one row M1, another row M1, compare, conclusion.
- **Answer type:** `number`; `written`.
- **Difficulty:** Hard.

## What this means for the build

1. **Markable now:** `number`, `text`, `written`.
2. Needed: **M-13** multiple choice; **M-9** drawing orbits; **M-15** a direction or a named object from a list.
3. Needed: **C-6** physics diagrams: orbit diagrams (not to scale), stars with labelled objects.
4. **Typical marks:** 3–9, Paper 1.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 8A Units (8.1) | GO1, GO3 |
| 8B Motion in the universe: gravity, orbits and orbital speed (8.2–8.6) | GO1, GO2, GO3, GO4 |

## Templates (2026-12-21)

`content/physics/templates/p<n>/gravity-and-orbits/` (shared logic in `content/physics/lib/gravity-and-orbits.ts`): GO1–GO4 on both papers. GO4 gives its data as numbers.

**Skipped until M-9:** drawing orbits and force arrows (GO2). The force's direction and where a comet is fastest are asked as choices.
