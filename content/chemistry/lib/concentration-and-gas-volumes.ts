// Concentration and gas volumes (pattern catalogue: content/chemistry/analysis/patterns/concentration-and-gas-volumes.md).
// Spec 1J (1.34C, 1.35C): Paper 2 only. One mole of any gas occupies 24 dm³ (24 000 cm³) at rtp.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { calc, s3, fmt, plain, sig, tex, type Pattern } from "./common";
import { mr, near, relMass, sf3 } from "./moles-and-reacting-masses";

const SOLUTES = [
  ["sodium hydroxide", "NaOH"], ["sodium chloride", "NaCl"], ["potassium hydroxide", "KOH"], ["hydrochloric acid", "HCl"], ["sulfuric acid", "H2SO4"],
  ["copper(II) sulfate", "CuSO4"], ["sodium carbonate", "Na2CO3"], ["nitric acid", "HNO3"], ["potassium nitrate", "KNO3"], ["magnesium sulfate", "MgSO4"]
] as const;

const RTP = "[1 mol of any gas occupies 24 dm³ at rtp]";

// ---------------------------------------------------------------------------
// CG1 · Concentration in mol/dm³ and g/dm³
// ---------------------------------------------------------------------------

type CG1 = { s: number; n: number; v: number; c: number; w: number };

export const cg1: Pattern<CG1> = {
  pick(rng) {
    return { s: rng.int(0, SOLUTES.length - 1), n: rng.int(2, 40), v: rng.pick([25, 50, 100, 125, 200, 250, 500]), c: rng.int(1, 20), w: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const [name, f] = SOLUTES[p.s];
    const moles = sig(p.n / 200, 2);
    const dm3 = p.v / 1000;
    const conc = moles / dm3;
    const solution = `a solution of ${name}`;
    if (difficulty === "easy") {
      const vol = [0.25, 0.5, 2, 1.5][p.w + (p.v > 100 ? 2 : 0)];
      const part = calc(
        "a",
        "(a)",
        `${fmt(moles)} mol of ${name} is dissolved in water to make ${fmt(vol)} dm³ of solution. Calculate the concentration of the solution in mol/dm³.`,
        { label: "Concentration (mol/dm³):", answer: sf3(moles / vol), errors: [{ match: sf3(moles * vol), feedback: "Concentration = amount ÷ volume." }, { match: sf3(vol / moles), feedback: "Divide the amount by the volume, not the other way round." }].filter((e) => Math.abs(e.match.value - moles / vol) > 0.02 * (moles / vol)) },
        2,
        [`M1 ${fmt(moles)} ÷ ${fmt(vol)}`, `A1 ${s3(moles / vol)} mol/dm³`],
        `Concentration = amount ÷ volume = ${fmt(moles)} ÷ ${fmt(vol)} = ${s3(moles / vol)} mol/dm³.`
      );
      const conc2 = sig(p.c / 10, 2);
      const amount = calc(
        "b",
        "(b)",
        `Calculate the amount, in moles, of ${name} in ${p.v} cm³ of a solution of concentration ${fmt(conc2)} mol/dm³.`,
        { label: "Amount (mol):", answer: sf3((conc2 * p.v) / 1000), errors: [{ match: sf3(conc2 * p.v), feedback: `Convert ${p.v} cm³ to dm³ first: divide by 1000.` }] },
        2,
        [`M1 ${fmt(conc2)} × ${p.v} ÷ 1000`, `A1 ${s3((conc2 * p.v) / 1000)} mol`],
        `${p.v} cm³ = ${fmt(dm3)} dm³. Amount = ${fmt(conc2)} × ${fmt(dm3)} = ${s3((conc2 * p.v) / 1000)} mol.`
      );
      return { stem: `This question is about solutions of ${name}.`, parts: [part, amount] };
    }
    const mass = sig(moles * mr(f), 3);
    const molPart = calc(
      "a",
      "(a)",
      `A student dissolves ${fmt(mass)} g of ${name} in water and makes the solution up to ${p.v} cm³. Calculate the concentration of the solution in mol/dm³. [${relMass(f)}]`,
      {
        label: "Concentration (mol/dm³):",
        answer: sf3(mass / mr(f) / dm3),
        errors: [
          { match: sf3(mass / mr(f) / p.v), feedback: `Convert ${p.v} cm³ to dm³ (÷ 1000) before dividing.` },
          { match: sf3(mass / dm3), feedback: "That is the concentration in g/dm³: change the mass to moles first." }
        ].filter((e) => Math.abs(e.match.value - mass / mr(f) / dm3) > 0.02 * (mass / mr(f) / dm3))
      },
      3,
      [`M1 moles = ${fmt(mass)} ÷ ${fmt(mr(f))} = ${s3(mass / mr(f))}`, `M2 volume = ${p.v} ÷ 1000 = ${fmt(dm3)} dm³`, `A1 ${s3(mass / mr(f) / dm3)} mol/dm³`, "Allow ecf."],
      `Moles = ${fmt(mass)} ÷ ${fmt(mr(f))} = ${s3(mass / mr(f))} mol; volume = ${fmt(dm3)} dm³; concentration = ${s3(mass / mr(f))} ÷ ${fmt(dm3)} = ${s3(mass / mr(f) / dm3)} mol/dm³.`,
      [
        { id: "n", label: "Moles:", answer: near(mass / mr(f)), marks: 1 },
        { id: "d", label: "Volume (dm³):", answer: plain(dm3), marks: 1 }
      ]
    );
    const gdm3 = calc(
      "b",
      "(b)",
      `Calculate the concentration of the same solution in g/dm³.`,
      { label: "Concentration (g/dm³):", answer: sf3(mass / dm3), errors: [{ match: sf3(mass / p.v), feedback: `Divide by the volume in dm³ (${fmt(dm3)}), not in cm³.` }] },
      2,
      [`M1 ${fmt(mass)} ÷ ${fmt(dm3)}`, `A1 ${s3(mass / dm3)} g/dm³`, "Or: concentration in mol/dm³ × \\(M_r\\)."],
      `Concentration = mass ÷ volume = ${fmt(mass)} ÷ ${fmt(dm3)} = ${s3(mass / dm3)} g/dm³.`
    );
    if (difficulty === "medium") return { stem: `This question is about ${solution}.`, parts: [molPart, gdm3] };
    // Hard: from g/dm³ back to mol/dm³ and the mass needed for a given volume.
    const g = sig(conc * mr(f), 3);
    const target = [100, 250, 500][p.w + (p.c > 10 ? 1 : 0)];
    const need = (g * target) / 1000;
    return {
      stem: `A solution of ${name} has a concentration of ${fmt(g)} g/dm³. [${relMass(f)}]`,
      parts: [
        calc("a", "(a)", "Calculate its concentration in mol/dm³.", { label: "Concentration (mol/dm³):", answer: sf3(g / mr(f)), errors: [{ match: sf3(g * mr(f)), feedback: "To change g/dm³ to mol/dm³, divide by \\(M_r\\)." }] }, 2, [`M1 ${fmt(g)} ÷ ${fmt(mr(f))}`, `A1 ${s3(g / mr(f))} mol/dm³`], `${fmt(g)} ÷ ${fmt(mr(f))} = ${s3(g / mr(f))} mol/dm³.`),
        calc(
          "b",
          "(b)",
          `Calculate the mass of ${name} needed to make ${target} cm³ of this solution.`,
          { label: "Mass (g):", answer: sf3(need), errors: [{ match: sf3(g * target), feedback: `Convert ${target} cm³ to dm³ (÷ 1000).` }] },
          2,
          [`M1 ${fmt(g)} × ${target} ÷ 1000`, `A1 ${s3(need)} g`],
          `Mass = ${fmt(g)} g/dm³ × ${fmt(target / 1000)} dm³ = ${s3(need)} g.`
        )
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CG2 · Molar gas volume
// ---------------------------------------------------------------------------

type GasReaction = { words: string; eq: string; solid: string; solidName: string; cs: number; gas: string; gasName: string; cg: number };
const GASES: GasReaction[] = [
  { words: "Magnesium reacts with dilute hydrochloric acid.", eq: "Mg + 2HCl → MgCl2 + H2", solid: "Mg", solidName: "magnesium", cs: 1, gas: "H2", gasName: "hydrogen", cg: 1 },
  { words: "Calcium carbonate reacts with dilute hydrochloric acid.", eq: "CaCO3 + 2HCl → CaCl2 + H2O + CO2", solid: "CaCO3", solidName: "calcium carbonate", cs: 1, gas: "CO2", gasName: "carbon dioxide", cg: 1 },
  { words: "Zinc reacts with dilute sulfuric acid.", eq: "Zn + H2SO4 → ZnSO4 + H2", solid: "Zn", solidName: "zinc", cs: 1, gas: "H2", gasName: "hydrogen", cg: 1 },
  { words: "Sodium reacts with water.", eq: "2Na + 2H2O → 2NaOH + H2", solid: "Na", solidName: "sodium", cs: 2, gas: "H2", gasName: "hydrogen", cg: 1 },
  { words: "Aluminium reacts with dilute hydrochloric acid.", eq: "2Al + 6HCl → 2AlCl3 + 3H2", solid: "Al", solidName: "aluminium", cs: 2, gas: "H2", gasName: "hydrogen", cg: 3 },
  { words: "Lithium reacts with water.", eq: "2Li + 2H2O → 2LiOH + H2", solid: "Li", solidName: "lithium", cs: 2, gas: "H2", gasName: "hydrogen", cg: 1 },
  { words: "Copper(II) carbonate decomposes when heated.", eq: "CuCO3 → CuO + CO2", solid: "CuCO3", solidName: "copper(II) carbonate", cs: 1, gas: "CO2", gasName: "carbon dioxide", cg: 1 },
  { words: "Hydrogen peroxide decomposes.", eq: "2H2O2 → 2H2O + O2", solid: "H2O2", solidName: "hydrogen peroxide", cs: 2, gas: "O2", gasName: "oxygen", cg: 1 }
];

const eqTex = (eq: string) => `\\(${eq.split(" ").map((t) => (/^[0-9]*[A-Z(]/.test(t) ? (/^\d/.test(t) ? t.replace(/^(\d+)(.*)$/, (_, c, f) => `${c}${tex(f)}`) : tex(t)) : t === "→" ? "\\rightarrow" : t)).join(" ")}\\)`;

type CG2 = { r: number; m: number; v: number };

export const cg2: Pattern<CG2> = {
  pick(rng) {
    return { r: rng.int(0, GASES.length - 1), m: rng.int(5, 60), v: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    const G = GASES[p.r];
    return difficulty === "hard" ? G.cs !== G.cg : G.cs === G.cg || difficulty === "easy";
  },
  build(p, difficulty): QuestionContent {
    const G = GASES[p.r];
    const stem = `${G.words} The equation for the reaction is ${eqTex(G.eq)}`;
    if (difficulty === "easy") {
      const n = sig(p.m / 200, 2);
      const parts: QuestionPart[] = [
        calc("a", "(a)", `Calculate the volume, in dm³, of ${fmt(n)} mol of ${G.gasName} at room temperature and pressure (rtp). ${RTP}`, { label: "Volume (dm³):", answer: sf3(n * 24), errors: [{ match: sf3(n * 22.4), feedback: "At rtp one mole of gas is 24 dm³ (22.4 dm³ is at 0 °C)." }, { match: sf3(n / 24), feedback: "Volume = moles × 24." }] }, 2, [`M1 ${fmt(n)} × 24`, `A1 ${s3(n * 24)} dm³`], `Volume = ${fmt(n)} × 24 = ${s3(n * 24)} dm³.`),
        calc("b", "(b)", `Calculate the amount, in moles, of ${G.gasName} in ${p.m * 20} cm³ of the gas at rtp. [1 mol of gas occupies 24 000 cm³ at rtp]`, { label: "Amount (mol):", answer: sf3((p.m * 20) / 24000), errors: [{ match: sf3((p.m * 20) / 24), feedback: "Use 24 000 cm³ for a volume in cm³ (or change cm³ to dm³ first)." }] }, 2, [`M1 ${p.m * 20} ÷ 24 000`, `A1 ${s3((p.m * 20) / 24000)} mol`], `${p.m * 20} ÷ 24 000 = ${s3((p.m * 20) / 24000)} mol.`)
      ];
      return { stem, parts };
    }
    const mass = sig(((p.m / 100) * mr(G.solid) * G.cs) / 10, 3);
    const nS = mass / mr(G.solid);
    const nG = (nS * G.cg) / G.cs;
    const cm3 = nG * 24000;
    const hard = difficulty === "hard";
    const part = calc(
      "a",
      "(a)",
      `Calculate the volume, in cm³, of ${G.gasName} made at rtp from ${fmt(mass)} g of ${G.solidName}. [${relMass(G.solid)}] [1 mol of gas occupies 24 000 cm³ at rtp]`,
      {
        label: "Volume (cm³):",
        answer: sf3(cm3),
        errors: [
          { match: sf3(nS * 24000), feedback: `Use the ratio in the equation: ${G.cs} mol of ${G.solidName} gives ${G.cg} mol of ${G.gasName}.` },
          { match: sf3(nG * 24), feedback: "That is the volume in dm³; the question asks for cm³ (× 1000)." }
        ].filter((e) => Math.abs(e.match.value - cm3) > 0.02 * cm3)
      },
      hard ? 4 : 3,
      [
        `M1 moles of ${G.solidName} = ${fmt(mass)} ÷ ${fmt(mr(G.solid))} = ${s3(nS)}`,
        ...(hard ? [`M2 moles of ${G.gasName} = ${s3(nS)} × ${G.cg} ÷ ${G.cs} = ${s3(nG)}`] : []),
        `M${hard ? 3 : 2} × 24 000`,
        `A1 ${s3(cm3)} cm³`,
        "Allow ecf."
      ],
      `Moles of ${G.solidName} = ${fmt(mass)} ÷ ${fmt(mr(G.solid))} = ${s3(nS)}; ${G.cs === G.cg ? "the ratio is 1 : 1" : `the ratio is ${G.cs} : ${G.cg}, so moles of ${G.gasName} = ${s3(nG)}`}; volume = ${s3(nG)} × 24 000 = ${s3(cm3)} cm³.`,
      [{ id: "n1", label: `Moles of ${G.solidName}:`, answer: near(nS), marks: 1 }, ...(hard ? [{ id: "n2", label: `Moles of ${G.gasName}:`, answer: near(nG), marks: 1 }] : [])]
    );
    const back = sig(cm3 * (p.v ? 0.5 : 0.8), 2);
    const reverse = calc(
      "b",
      "(b)",
      `In another experiment ${fmt(back)} cm³ of ${G.gasName} is collected at rtp. Calculate the mass of ${G.solidName} that reacted.`,
      { label: "Mass (g):", answer: sf3(((back / 24000) * G.cs * mr(G.solid)) / G.cg) },
      3,
      [`M1 moles of ${G.gasName} = ${fmt(back)} ÷ 24 000`, `M2 moles of ${G.solidName} = moles of ${G.gasName}${G.cs !== G.cg ? ` × ${G.cs} ÷ ${G.cg}` : " (1 : 1)"}`, `A1 mass = moles × ${fmt(mr(G.solid))} = ` + `${s3(((back / 24000) * G.cs * mr(G.solid)) / G.cg)} g`, "Allow ecf."],
      `Moles of ${G.gasName} = ${fmt(back)} ÷ 24 000 = ${s3(back / 24000)}; moles of ${G.solidName} = ${s3((back / 24000) * G.cs / G.cg)}; mass = ${s3(((back / 24000) * G.cs * mr(G.solid)) / G.cg)} g.`,
      [
        { id: "n", label: `Moles of ${G.gasName}:`, answer: near(back / 24000), marks: 1 },
        { id: "n2", label: `Moles of ${G.solidName}:`, answer: near(((back / 24000) * G.cs) / G.cg), marks: 1 }
      ]
    );
    return { stem, parts: [part, reverse] };
  }
};
