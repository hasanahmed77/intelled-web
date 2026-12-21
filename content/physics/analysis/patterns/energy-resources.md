# Pattern catalogue: Energy resources and electricity generation (4PH1, spec 4E)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Energy resources and electricity generation appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May 2023 | P2R | Q2 | 5 | ER1 (energy store of gas), ER2 (discuss gas vs wave power) |
| May 2024 | P2 | Q7 | 10 | ER3 (define renewable), ER1 (energy transfers in a hydroelectric station), ER2 (HEP vs wind; using them together) |
| May 2024 | P2R | Q6 | 10 | ER2 (solar vs geothermal), ER4 (solar cell investigation: results table, control variable, conservation of energy) |
| May 2025 | P2 | Q3 | 9 | ER1 (Sun to battery), ER2 (advantage of solar), black panels, Q = It for charging |
| May 2025 | P2R | Q3 | 9 | ER2 (tidal advantages and disadvantages), ER5 (GPE per kg; mass flow for a power) |
| Nov 2025 | P2 | Q3 (b, c) | 5 | ER1 (what happens to the water's lost KE), ER3 (non-renewable examples) |
| Jun 2026 | P2R | Q3 | 10 | ER5 (ratio of energy densities from a bar chart), uranium's energy density, fission products and disadvantages |

Not found: every Paper 1 and 1R (Paper 2 only); Jan 2023 P2, P2R; May 2023 P2; Nov 2023 P2; Nov 2024 P2; Jun 2026 P2. **Most Paper 2 or 2R sittings (5–10 marks), mostly short written answers.**

## Patterns

### ER1 · Energy transfers in generating electricity
- **Setup:** a hydroelectric, tidal, wind, solar, fossil-fuel or nuclear power station.
- **Asked:** name the store that decreases; describe the transfers from source to the grid; what happens to energy lost from the water.
- **Marks:** "any four from" sequence (gravitational store of water → kinetic → turbine → generator → electrically); thermal store of surroundings for losses.
- **Answer type:** `written`; `text` for a store.
- **Difficulty:** Easy name, Hard 4-mark sequence.

### ER2 · Advantages and disadvantages of resources
- **Setup:** two named methods (gas and waves, HEP and wind, solar and geothermal, tidal).
- **Asked:** advantages and disadvantages (ignore cost); discuss two methods; how two can be used together.
- **Marks:** one point per accepted idea (renewable, reliability, emissions, land use, location, start-up time), capped; cost ignored.
- **Answer type:** `written` (single-point answers are `written` with one point each).
- **Common mistakes:** "cheap/expensive" (no credit); "renewable because it's natural".
- **Difficulty:** Easy one advantage, Hard 4-mark discussion.

### ER3 · Renewable and non-renewable
- **Asked:** define renewable; name non-renewable resources.
- **Marks:** won't run out / replaced as fast as used (B1); coal, oil, gas, uranium (B1 each).
- **Answer type:** `written`; `text` (accepted list).
- **Difficulty:** Easy.

### ER4 · Solar cell investigations
- **Setup:** a lamp at different distances from a solar cell.
- **Asked:** draw a results table (headings with units, ordered); a control variable; explain with conservation of energy why a lamp can't power itself.
- **Marks:** table headings and units B1, data in order B1; point lists.
- **Answer type:** a results-table input needed (M-14 table cells); `written`.
- **Difficulty:** Medium.

### ER5 · Calculations on power stations and fuels
- **Setup:** tidal height and power; a bar chart of energy densities; charging current.
- **Asked:** GPE per kg; mass of water per second for a power; ratio of two energy densities as n : 1; charge-time with Q = It.
- **Marks:** readings M1, substitution M1, A1.
- **Answer type:** `number`; bar charts to read needed (C-6).
- **Difficulty:** Medium–Hard.

## What this means for the build

1. **Markable now:** `written`, `text`, `number`.
2. Needed: **C-6** physics diagrams: power-station schematics, bar charts of fuel data.
3. Needed: **M-14** a results-table input (headings and ordered rows).
4. **Typical marks:** 5–10, Paper 2.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4E Energy resources and electricity generation (4.18P, 4.19P) | ER1, ER2, ER3, ER4, ER5 |

## Templates (2026-12-21)

Paper 2: `content/physics/templates/p2/energy-resources/` (shared logic in `content/physics/lib/energy-resources.ts`). ER1–ER5 are covered. ER1 adds a station-efficiency calculation on hard; ER2 ties each point to its resource so a point about one isn't credited to the other; ER4 hard adds a solar-cell efficiency.

**Skipped until M-14 grows a results-table input:** drawing a results table with headings, units and ordered data (ER4). The control and dependent variables are asked instead.
**Skipped until C-6:** reading bar charts of fuel data and power-station schematics (ER5). The data are given as numbers.
