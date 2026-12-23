# Pattern catalogue: Magnetic fields and induction (YPH11 Unit 4, spec 4E)

Written 2026-12-22 from the Pearson papers and mark schemes in `sources/ial-physics/` (WPH14: Oct 2025, Jan 2026, June 2026, Oct 2026; Oct 2026 has no mark scheme yet, and the archive has no recent examiner reports, so common mistakes come from the mark schemes' notes and our own teaching experience). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Magnetic fields and induction appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Oct 2025 | U4 | Q6 | 1 | MI3 |
| Oct 2025 | U4 | Q14 | 6 | MI3 |
| Oct 2025 | U4 | Q22 | 11 | MI2, MI3 |
| Jan 2026 | U4 | Q4 | 1 | MI2 |
| Jan 2026 | U4 | Q17 | 12 | MI3 |
| June 2026 | U4 | Q20 | 14 | MI3 |
| Oct 2026 | U4 | Q3 | 1 | MI3 |
| Oct 2026 | U4 | Q4 | 1 | MI3 |
| Oct 2026 | U4 | Q10 | 1 | MI2 |
| Oct 2026 | U4 | Q14(a) | 2 | MI1 |
| Oct 2026 | U4 | Q17 | 9 | MI3 |

Not found: none; every sitting has a question on it.

## Patterns

### MI1 · Force on moving charges
- **Setup:** charged particles in a magnetic field (Hall effect, ions in a field).
- **Asked:** F = Bqv sinθ, direction with Fleming's left-hand rule.
- **Marks:** M1 F = Bqv, A1; direction 1-2 marks.
- **Answer type:** `number` with units; `choice`; `written`
- **Common mistakes:** conventional current direction confused for electrons.
- **Difficulty:**
  - Easy: F = Bqv
  - Medium: direction of force on an electron
  - Hard: Hall-effect velocity

### MI2 · Force on a current
- **Setup:** a wire or rod in a field (rail gun, motor).
- **Asked:** F = BIl sinθ, flux density from force, direction of motion.
- **Marks:** M1 F = BIl, A1.
- **Answer type:** `number` with units; `choice`
- **Common mistakes:** forgetting sinθ.
- **Difficulty:**
  - Easy: F = BIl
  - Medium: B from force on rod
  - Hard: acceleration of a rod and why it reaches constant velocity

### MI3 · Electromagnetic induction
- **Setup:** coils, rotating coils, moving rods, aircraft wings.
- **Asked:** flux and flux linkage, e.m.f. from Faraday's law, Lenz's law, effects of speed, peak e.m.f.
- **Marks:** M1 ε = -d(Nφ)/dt, A1; explanation 2-5 marks.
- **Answer type:** `number` with units; `written`; `choice`; sketching needs M-9
- **Common mistakes:** mixing flux and flux density.
- **Difficulty:**
  - Easy: φ = BA
  - Medium: average e.m.f. from a change in flux
  - Hard: peak current from a rotating coil, or Lenz's law explanation

## What this means for the build

1. `unit`: the weber (Wb) is not in `units.ts`; needed: weber unit (Wb) in the units engine.
2. Typical marks: 12-20 per paper.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4E Flux density and flux linkage, forces on charges and currents, electromagnetic induction, Faraday's and Lenz's laws (105-110) | MI1, MI2, MI3 |

## Templates (2026-12-23)

- force-on-moving-charges (MI1), force-on-a-current (MI2), electromagnetic-induction (MI3).
