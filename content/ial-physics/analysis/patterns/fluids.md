# Pattern catalogue: Density, upthrust and viscosity (YPH11 Unit 1, spec 1F)

Written 2026-12-22 from the Pearson papers and mark schemes in `sources/ial-physics/` (WPH11: Oct 2025, Jan 2026, June 2026, Oct 2026; Oct 2026 has no mark scheme yet, and the archive has no recent examiner reports, so common mistakes come from the mark schemes' notes and our own teaching experience). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Density, upthrust and viscosity appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Oct 2025 | U1 | Q4 | 1 | FL2 |
| Oct 2025 | U1 | Q5 | 1 | FL2 |
| Oct 2025 | U1 | Q17 | 11 | FL1, FL2 |
| Jan 2026 | U1 | Q15 | 10 | FL2, FL3 |
| June 2026 | U1 | Q9 | 1 | FL1 |
| June 2026 | U1 | Q17 | 7 | FL2 |
| June 2026 | U1 | Q18(c) | 3 | FL2 |
| Oct 2026 | U1 | Q8 | 1 | FL1 |
| Oct 2026 | U1 | Q15(b) | 6 | FL2 |
| Oct 2026 | U1 | Q16 | 11 | FL2, FL3 |

Not found: none; every sitting has a question on it.

## Patterns

### FL1 · Density and upthrust
- **Setup:** an object in a fluid (lifting bag, balloon, wire or cylinder of known mass).
- **Asked:** density, a dimension from density, the upthrust from the weight of fluid displaced, whether an object will rise.
- **Marks:** M1 volume, M1 mass of fluid displaced, M1 weight, A1 comparison.
- **Answer type:** `number` with units; `choice` for rearranged formulae
- **Common mistakes:** using the object's density instead of the fluid's for upthrust.
- **Difficulty:**
  - Easy: density = m/V
  - Medium: upthrust on a submerged sphere
  - Hard: deduce whether lifting bags raise an object

### FL2 · Viscous drag and terminal velocity
- **Setup:** a sphere or bubble moving through a fluid (ball bearing in oil, bubble rising in water, balloon).
- **Asked:** Stokes' law drag, conditions for Stokes' law, why terminal velocity is reached, how viscosity and temperature change terminal velocity.
- **Marks:** M1 F = 6πηrv, A1; conditions 2 marks (small sphere, low speed, laminar flow); terminal velocity explanation 3-6 marks (drag increases with speed until forces balance).
- **Answer type:** `number` with units; `written`; `choice`
- **Common mistakes:** forgetting upthrust in the force balance; using diameter for r.
- **Difficulty:**
  - Easy: drag from Stokes' law
  - Medium: terminal velocity force balance with upthrust
  - Hard: explain how a growing bubble's speed changes

### FL3 · Falling-ball viscosity (core practical 2)
- **Setup:** a ball bearing falls through a tube of liquid between two marks.
- **Asked:** the viscosity, why the first mark is below the surface, a micrometer reading, the other quantity needed for upthrust.
- **Marks:** M1 terminal speed, M1 force balance, M1 rearrange, A1 viscosity in Pa s.
- **Answer type:** `number` with units; `written`
- **Common mistakes:** timing from the surface before terminal velocity; radius in mm.
- **Difficulty:**
  - Easy: which measurement is needed
  - Medium: viscosity from given forces
  - Hard: viscosity from mass, radius, distance and time

## What this means for the build

1. Typical marks: 8-12 per paper.
2. `unit` for Pa s is already supported.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1F Density, upthrust, laminar and turbulent flow, Stokes' law and terminal velocity, falling-ball viscosity (23-26) | FL1, FL2, FL3 |

## Templates (2026-12-22)

- density-and-upthrust (FL1), stokes-law (FL2), falling-ball-viscosity (FL3).
