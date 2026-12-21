# Pattern catalogue: Atoms, isotopes and nuclear radiation (4PH1, spec 7A–7B)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Atoms, isotopes and nuclear radiation appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P1R | Q9 | 10 | AR5 (safety precaution; GM tube), AR3 (cross a table: what stops each radiation), AR4 (KE of an alpha particle; work done; thermal store) |
| May 2023 | P1 | Q1 (a, b) | 2 | multiple choice: unit of activity, meaning of half-life (see half-life) |
| May 2024 | P1 | Q2 | 5 | AR1 (multiple choice: isotope, electrons in an ion), AR2 (multiple choice: radiation types), activity after a time |
| Nov 2024 | P2 | Q1 | 5 | AR2 (multiple choice: beta and alpha identities), AR3 (complete an alpha-decay equation) |
| May 2025 | P1R | Q5 | 10 | AR2 (structure of an alpha particle), AR3 (complete a decay equation), AR5 (cloud chamber safety), AR4 (alpha properties from track length) |
| May 2025 | P2 | Q6 | 5 | AR4 (multiple choice: gamma properties; repeats; evaluate an inverse-square claim) |
| May 2025 | P2R | Q2 | 7 | AR1 (define isotopes; protons and the other particle in a nucleus), mass remaining after half-lives, AR3 (choose the daughter nuclide symbol) |
| Nov 2025 | P1 | Q5 (a, b) | 5 | AR3 (alpha-decay equation), AR2 (what changes in beta decay) |
| Jun 2026 | P1R | Q10 | 13 | AR2 (multiple choice: beta), AR3 (equation), AR4 (tick statements; deceleration of a beta particle; KE lost) |
| Jun 2026 | P2R | Q6 | 8 | AR5 (photographic film wrapped in paper; what scientists do with unexpected results), AR4 (properties from deflection in a field) |

Not found: Jan 2023 P1, P2, P2R; May 2023 P1R, P2, P2R; Nov 2023 P1, P2; May 2024 P1R, P2, P2R; Nov 2024 P1; May 2025 P1; Nov 2025 P2; Jun 2026 P1, P2. **Most sittings, often opening with 1-mark multiple choice; nuclear equations nearly every year.**

## Patterns

### AR1 · Atomic structure and isotopes
- **Asked:** protons, neutrons, electrons from a nuclide symbol; define isotopes (same protons, different neutrons); which nucleus is an isotope of another; electrons in an ion.
- **Marks:** B1 each; definition 2 marks.
- **Answer type:** `number`; multiple choice (M-13); `written`.
- **Common mistakes:** neutrons = mass number; "same mass, different protons".
- **Difficulty:** Easy.

### AR2 · Alpha, beta, gamma and neutrons
- **Asked:** what each radiation is (helium nucleus, high-energy electron, EM wave, neutron); describe an alpha particle; what changes in the nucleus in beta decay (a neutron becomes a proton and an electron).
- **Marks:** B1 per identity.
- **Answer type:** multiple choice (M-13); `written`.
- **Difficulty:** Easy–Medium.

### AR3 · Nuclear equations
- **Setup:** alpha, beta or neutron emission; a fusion or capture reaction; boxes for mass and atomic numbers.
- **Asked:** fill in the missing mass and atomic numbers (and the particle symbol); choose the correct daughter symbol.
- **Marks:** 1 per correct number pair; sums balanced.
- **Answer type:** `tuple` of integers per box set (markable now); a nuclide-notation input and rendering is better: needed (C-6 for display, `tuple` for marking); choose a symbol by multiple choice (M-13).
- **Common mistakes:** beta as −1 mass; alpha as 4,4.
- **Difficulty:** Easy alpha, Medium beta, Hard reactions with several products.

### AR4 · Properties: ionising, penetrating, range
- **Setup:** materials table (paper, aluminium, lead), cloud chamber tracks, deflection in a field, count vs distance.
- **Asked:** which radiation each material stops; properties from track length (alpha strongly ionising, short range); compare ionising and penetrating; evaluate an inverse-square claim from data; KE and deceleration of a particle stopped by a sheet (with equations of motion).
- **Marks:** rows B1 each; chains; calculations M1 M1 A1.
- **Answer type:** tick or cross table needed (M-14); `written`; `number` (standard form).
- **Difficulty:** Medium–Hard.

### AR5 · Detecting radiation safely
- **Asked:** name a detector (GM tube, photographic film, cloud chamber); precautions (tongs, distance, short exposure, point away); why a source in a chamber is not a hazard; why film is wrapped; what scientists do when data disagree with a theory.
- **Marks:** B1 per idea.
- **Answer type:** `written` (one point per mark).
- **Difficulty:** Easy.

## What this means for the build

1. **Markable now:** `number`, `tuple`, `written`.
2. Needed: **M-13** multiple choice (many 1-mark openers); **M-14** cross or tick tables.
3. Needed: **C-6** physics diagrams: nuclide symbols with boxes, absorption tables, cloud chamber tracks, deflection in a field.
4. **Typical marks:** 5–13.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 7A Units (7.1) | AR4 |
| 7B Atoms, isotopes, alpha, beta and gamma, nuclear equations and detectors (7.2–7.9) | AR1, AR2, AR3, AR4, AR5 |

## Templates (2026-12-21)

Both papers: `content/physics/templates/p<n>/atoms-and-radiation/` (shared logic in `content/physics/lib/atoms-and-radiation.ts`). AR1–AR5 are covered. Nuclide symbols are inline LaTeX with number boxes for the mass and atomic numbers; radiation identities use matching, and properties use a tick table (M-14).

**Skipped until C-6:** cloud-chamber track pictures and deflection in a field. Their properties are asked in words instead.
