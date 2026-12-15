# Pattern catalogue: Nuclear fission and fusion (4PH1, spec 7E–7F)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Nuclear fission and fusion appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P1R | Q5 (a, b) | 7 | FF4 (fission vs fusion), FF3 (fusion equation), safety advantages of fusion |
| Jan 2023 | P2 | Q3 | 7 | FF1 (a fission product; two disadvantages), power and time for a reactor |
| May 2023 | P2 | Q5 | 9 | FF1 (chain reaction), FF2 (control rods), FF4 (fission vs fusion; multiple choice: stars' energy; why low temperatures don't work) |
| Nov 2023 | P1 | Q9 (a) | 5 | FF1 (fuel; describe fission) |
| Nov 2023 | P2 | Q1 | 7 | FF4 (tick: fusion or fission), FF5 (conditions for fusion) |
| May 2024 | P2R | Q2 | 5 | FF4 (tick: fusion or fission), FF2 (control rods and moderator) |
| May 2025 | P1 | Q4 | 8 | FF1 (energy released), FF2 (multiple choice: control rods, moderator; shielding), ionising, random |
| Nov 2025 | P2 | Q8 | 13 | FF1 (chain reaction), FF4 (fusion vs decay), FF3 (fusion equation), FF5 (conditions), half-life calculation |
| Jun 2026 | P1 | Q7 | 12 | FF3 (capture and beta decay equations), FF1 (chain reaction), half-life to 6.25% |
| Jun 2026 | P1R | Q6 | 7 | FF4 (multiple choice: where fusion happens; describe fusion), FF5 (conditions) |
| Jun 2026 | P2 | Q4 | 10 | FF2 (energy transfers in a nuclear power station; worker safety), efficiency in % |

Not found: Jan 2023 P1, P2R; May 2023 P1, P1R, P2R; May 2024 P1, P1R, P2; Nov 2024 P1, P2; May 2025 P1R, P2, P2R; Nov 2025 P1; Jun 2026 P2R. **Most sittings (5–13 marks), mostly describe-and-explain.**

## Patterns

### FF1 · Fission and chain reactions
- **Asked:** a fuel (uranium-235, plutonium); describe fission (neutron absorbed, nucleus unstable, splits into two daughter nuclei, 2–3 neutrons, energy released); how a chain reaction is set up; what is released that makes it useful; disadvantages (waste, accidents).
- **Marks:** "any three/four from" chains.
- **Answer type:** `written`; `text` (fuel).
- **Common mistakes:** "the neutron splits"; "uranium atoms split into electrons".
- **Difficulty:** Easy fuel, Medium describe, Hard chain reaction.

### FF2 · The reactor
- **Asked:** role of control rods (absorb neutrons, control the rate), the moderator (slows neutrons so they're absorbed), shielding (absorbs radiation), coolant; energy transfers to the grid; why workers still need precautions.
- **Marks:** B1 per role; multiple choice B1.
- **Answer type:** multiple choice (M-13); `written`.
- **Common mistakes:** moderator "absorbs neutrons"; control rods "speed up the reaction".
- **Difficulty:** Easy–Medium.

### FF3 · Fission and fusion equations
- **Asked:** missing mass and atomic numbers in a fusion, capture or decay equation; values X, Y, Z.
- **Marks:** 1 per number (or pair).
- **Answer type:** `tuple` of integers (markable now); nuclide display needed (C-6).
- **Difficulty:** Medium.

### FF4 · Fission vs fusion
- **Asked:** describe the difference; tick which statements apply to fission or fusion; fusion vs radioactive decay; where fusion happens naturally (stars); safety advantages of fusion.
- **Marks:** comparison B1 each; tick rows.
- **Answer type:** tick table needed (M-14); multiple choice (M-13); `written`.
- **Difficulty:** Easy–Medium.

### FF5 · Conditions for fusion
- **Asked:** why fusion needs high temperature and pressure (nuclei positive, repel; high speed/KE to overcome repulsion; high density for enough collisions).
- **Marks:** condition B1 + reason B1, twice.
- **Answer type:** `written`.
- **Difficulty:** Medium–Hard.

## What this means for the build

1. **Markable now:** `written`, `tuple`, `text`, `number`.
2. Needed: **M-14** fission/fusion tick tables; **M-13** multiple choice.
3. Needed: **C-6** physics diagrams: reactor cross-sections, nuclide equations.
4. **Typical marks:** 5–13; very written-heavy, good for M-12.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 7E Nuclear fission, chain reactions and reactors (7.17–7.22) | FF1, FF2, FF3, FF4 |
| 7F Nuclear fusion (7.23–7.26) | FF3, FF4, FF5 |

## Templates (2026-12-15)

Both papers: `content/physics/templates/p1/fission-and-fusion/` and `p2/` (shared logic in `content/physics/lib/fission-and-fusion.ts`). All five patterns are covered. Nuclide symbols are written in inline LaTeX, so FF3 does not need C-6. Nothing is skipped; reactor cross-section pictures wait for C-6, and the questions don't depend on them.
