# Pattern catalogue: Electrostatics (4PH1, spec 2E)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Electrostatics appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P2 | Q1 | 5 | ES1 (fill the gaps in a passage: electrons, negative, positive, attract) |
| Jan 2023 | P2R | Q3 (a–c) | 8 | ES4 (charging fabrics in a model dryer: variables, explain, bar chart) |
| May 2023 | P2 | Q3 (a(i)) | 2 | ES1 (how a grid becomes positive) |
| May 2023 | P2R | Q3 | 8 | ES2 (insulator charges, metal doesn't), ES5 (charge in a spark from E = QV), ES3 (show it is charged) |
| May 2024 | P2 | Q4 | 9 | ES1 (friction, gains electrons; multiple choice), ES4 (anomaly, mean), ES3 (show two types of charge) |
| May 2024 | P2R | Q8 (a) | 4 | ES3 (proton attracted to a negative plate), time to accelerate |
| Nov 2024 | P2 | Q2 | 8 | ES1 (cloth loses electrons), ES5 (discharge to earth: current then none; Q = It) |
| May 2025 | P2 | Q5 | 12 | ES2 (a conductor), ES1, ES3 (attraction shows sign), ES4 (control variables, bar chart, conclusions per rod) |
| May 2025 | P2R | Q1 | 6 | ES1 (flour particles charged; passage), ES6 (earthing prevents sparks) |
| Nov 2025 | P2 | Q1 (a, b(i)) | 2 | ES1 (positive by losing electrons), ES3 (equal and opposite forces) |
| Jun 2026 | P2 | Q5 | 7 | ES1 (how balloons charge), ES4 (test d² × F = constant from a graph) |
| Jun 2026 | P2R | Q2 (a) | 4 | ES6 (electrostatic dust filter: charging and collection) |

Not found: every Paper 1 and 1R (Paper 2 only); Nov 2023 P2. **Nearly every Paper 2 or 2R: 5–12 marks.**

## Patterns

### ES1 · Charging by friction (electron transfer)
- **Setup:** a rod rubbed with a cloth, balloons, plastic wrap, flour in a channel, a grid connected to a supply.
- **Asked:** explain how an object became positive or negative; complete a passage with the right words; which force causes charging; which statement explains a negative rod.
- **Marks:** electrons transferred (B1) from one object to the other / object lost (or gained) electrons (B1); positive charges never move (reject "protons move", "positive electrons").
- **Answer type:** `written`; passage needed: word choice / gap fill (M-15); multiple choice needed (M-13).
- **Common mistakes:** positive charge transferred; "protons move"; "charges are created".
- **Difficulty:** Easy multiple choice, Medium 2-mark explanation, Hard 5-gap passage or 3-mark description for two objects.

### ES2 · Conductors and insulators
- **Setup:** a list of materials; a pad rubbed on plastic and on metal parts.
- **Asked:** name a conductor; explain why an insulator stays charged and a conductor does not.
- **Marks:** charge can't flow in an insulator / electrons flow away through a conductor (to earth, through the hand).
- **Answer type:** `text` (accepted materials); `written`.
- **Difficulty:** Easy name, Hard explain.

### ES3 · Forces between charges and demonstrations
- **Setup:** suspended balls, a charged rod near a ball, a proton near a plate.
- **Asked:** describe an experiment to show an object is charged or that there are two kinds of charge; explain how movement shows the sign; why a particle is attracted; size of the force from the other ball (equal).
- **Marks:** like charges repel, unlike attract; apparatus (suspend one rod, bring another near), observation and conclusion.
- **Answer type:** `written`; `number` for the equal force.
- **Common mistakes:** references to magnetic poles (rejected).
- **Difficulty:** Easy which attracts, Hard 3-mark demonstration.

### ES4 · Electrostatics investigations and data
- **Setup:** results for different materials or distances; bar charts; repeated readings.
- **Asked:** variables (independent, dependent, control); a device to measure force; circle and deal with an anomaly; mean; why a bar chart (categoric variable); conclusions about each rod's charge; test whether d² × F is constant from a graph.
- **Marks:** variables B1 each; mean M1 (anomaly excluded) A1; bar chart B1 + reason B1; relationship test: two points read, two constants, comparison.
- **Answer type:** `text` / `written`; `number` (mean, constants); circling the anomaly needed: choose a row (M-13).
- **Difficulty:** Easy name a variable, Medium mean without anomaly, Hard relationship test.

### ES5 · Charge, current and energy in discharges
- **Setup:** a spark with an energy and a voltage; a charged rod discharging through an ammeter to earth in a time.
- **Asked:** why the current flows only briefly; Q = It formula and charge (ms, nC); charge from E = QV.
- **Marks:** electrons flow to earth until the rod is uncharged; formula B1; conversion, substitution, evaluation; −1 POT.
- **Answer type:** `written`; `number` (units with prefixes, M-17); formula recall (M-16).
- **Difficulty:** Medium calculation, Hard with nC and ms.

### ES6 · Uses and dangers of electrostatic charge
- **Setup:** dust filters, photocopiers, inkjets, fuelling aircraft, flour or grain mills.
- **Asked:** how a use works (particles charged, attracted to the opposite plate); why earthing reduces sparks/explosions.
- **Marks:** point chains (charge builds up → spark → ignites dust; earthing lets charge flow away).
- **Answer type:** `written`.
- **Difficulty:** Medium–Hard.

## What this means for the build

1. **Markable now:** `written` (most marks), `number`, `text`.
2. Needed: **M-15** word choice to complete a passage (5-gap passages here).
3. Needed: **M-13** multiple choice; **M-17** units with prefixes; **M-16** formula recall.
4. Needed: **C-6** physics diagrams: rods, balls, plates with + and − signs; bar charts to read.
5. **Typical marks:** 2–12, Paper 2.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2E Electric charge: conductors, insulators and electrostatics (2.22P–2.28P) | ES1, ES2, ES3, ES4, ES5, ES6 |

## Templates (2026-12-22)

`content/physics/templates/p2/static-electricity/` (shared logic in `content/physics/lib/static-electricity.ts`): ES1–ES6. Physics-only content (2.22P–2.28P), so Paper 2 only.

**Skipped until C-6:** reading bar charts and testing d² × F from a graph (ES4).
