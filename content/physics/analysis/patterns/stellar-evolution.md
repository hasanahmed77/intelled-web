# Pattern catalogue: Stars: colour, evolution and the HR diagram (4PH1, spec 8C–8D)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Stars: colour, evolution and the HR diagram appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P1 | Q8 | 8 | SE1 (hottest star from colour), SE2 (6 marks: discuss the evolution of two stars of different masses) |
| Jan 2023 | P1R | Q2 (d) | 4 | SE2 (evolution of the Sun) |
| Jan 2023 | P2R | Q1 | 6 | SE3 (multiple choice: y-axis label; words from a box for regions; hottest side) |
| May 2023 | P2R | Q8 (a, b) | 7 | SE4 (a dim star that is closer), SE2 (which star is a supernova; main sequence to supernova) |
| May 2024 | P1 | Q4 | 9 | SE2 (tick store changes; what decides red giant vs supergiant; red giant vs white dwarf) |
| May 2024 | P1R | Q4 | 9 | SE2 (tick the Sun's stages), SE1 (Sun vs a red star), radiation through space, satellite colour |
| May 2024 | P2 | Q1 | 5 | SE3 (match HR regions to objects), SE4 (define absolute magnitude) |
| May 2024 | P2R | Q1 | 5 | SE3 (label the axes; name the Sun's region; multiple choice: white dwarf, hotter and brighter star) |
| Nov 2024 | P1 | Q11 | 5 | SE2 (multiple choice: energy source; order five stages) |
| Nov 2024 | P2 | Q4 | 11 | SE3 (mark the Sun; circle its next stage; top-left stars), variable stars: period and frequency, SE4 (absolute magnitude; why apparent brightness differs) |
| May 2025 | P1 | Q2 (b) | 9 | SE1 (classify by colour), SE2 (future of a supergiant; what's needed to predict a star's fate) |
| Nov 2025 | P1 | Q1 (a) | 4 | SE1 (multiple choice: coolest; which goes supernova; two differences) |
| Jun 2026 | P1 | Q1 | 8 | SE2 (complete stages with words from a box), fusion and its conditions |
| Jun 2026 | P1R | Q1 (b) | 2 | SE2 (the Sun after the main sequence) |

Not found: Jan 2023 P2; May 2023 P1, P1R, P2; Nov 2023 P1, P2; May 2025 P1R, P2, P2R; Nov 2025 P2; Jun 2026 P2, P2R. **Most sittings (4–11 marks): a mix of choice questions and written evolution sequences.**

## Patterns

### SE1 · Colour and temperature
- **Asked:** which star is hottest or coolest from its colour (blue hotter than red); classify stars by colour; differences between two stars.
- **Marks:** choice B1 + reason B1.
- **Answer type:** multiple choice (M-13); `written`.
- **Difficulty:** Easy.

### SE2 · Evolution of stars
- **Asked:** life cycle of a Sun-like star (nebula → protostar → main sequence → red giant → white dwarf) and a massive star (→ red supergiant → supernova → neutron star or black hole); order the stages; tick which stages the Sun goes through; complete stages from a word box; what decides the path (mass); energy source (fusion); discuss two stars (6 marks).
- **Marks:** sequence points, −1 if the order is wrong; ticks one per row.
- **Answer type:** `written`; ordering needed (a sequence input, M-14); word box (M-15); tick table (M-14); multiple choice (M-13).
- **Common mistakes:** red giant → black hole for a small star; "planetary nebula" confusion; missing "depends on mass".
- **Difficulty:** Easy order, Medium one star, Hard 6-mark discussion of two.

### SE3 · The Hertzsprung–Russell diagram (P)
- **Asked:** label the axes (absolute magnitude up, temperature decreasing to the right); identify regions (main sequence, red giants, white dwarfs); match regions to objects; mark the Sun; circle where it will go next; describe top-left stars (hot, bright, massive).
- **Marks:** B1 each.
- **Answer type:** word choice (M-15); matching (M-14); multiple choice (M-13); marking a point or region on a diagram needed (M-9).
- **Difficulty:** Medium.

### SE4 · Absolute magnitude (P)
- **Asked:** define absolute magnitude (brightness at a standard distance, 10 parsecs); why a less luminous star can look brighter (closer).
- **Marks:** B1 each.
- **Answer type:** `written`.
- **Difficulty:** Medium.

## What this means for the build

1. **Markable now:** `written`, `text`, `number`.
2. Needed: **M-13** multiple choice; **M-14** tick tables, matching lines and ordering; **M-15** words from a box.
3. Needed: **M-9** marking a point or circling a region on the HR diagram.
4. Needed: **C-6** physics diagrams: HR diagrams (with and without axes), star data tables.
5. **Typical marks:** 4–11; the most choice-heavy topic.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 8C Star colour, temperature and the evolution of stars (8.7–8.10) | SE1, SE2 |
| 8D Absolute magnitude and the Hertzsprung–Russell diagram (8.11P, 8.12P) | SE3, SE4 |

## Templates (2026-12-21)

`content/physics/templates/p<n>/stellar-evolution/` (shared logic in `content/physics/lib/stellar-evolution.ts`). SE1 and SE2 are on both papers; SE3 and SE4 are Physics-only content (8D), so they are on Paper 2 only. Ordering, tick tables, matching and word boxes use M-14 and M-15. In the two-star discussion, each end-of-life point is tied to its star, so a stage given to the wrong star does not score.

**Skipped until M-9 and C-6:** marking the Sun or circling a region on a drawn HR diagram. Regions are named in words and matched instead.
