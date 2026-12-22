// Mains electricity (pattern catalogue: content/physics/analysis/patterns/mains-electricity.md).
// Both papers (spec 2B).
import type { QuestionContent } from "@/features/content/template";
import { fmt, formulaPart, qty, sig, type Pattern, type Point } from "./common";
import { calc, errors, explain, matchUp, pickOne, tickOne } from "./parts";

const APPLIANCES = [
  { who: "kettle", W: [2000, 3000], casing: "metal" },
  { who: "toaster", W: [800, 1400], casing: "metal" },
  { who: "hairdryer", W: [1000, 2000], casing: "plastic" },
  { who: "microwave oven", W: [700, 1200], casing: "metal" },
  { who: "electric heater", W: [1000, 2500], casing: "metal" },
  { who: "vacuum cleaner", W: [600, 1600], casing: "plastic" }
];

// ---------------------------------------------------------------------------
// ME1 · Electrical safety
// ---------------------------------------------------------------------------

const FUSE: Point[] = [
  { id: "large", text: "The current becomes larger than the fuse rating", accept: [["current", "too large|too high|too big|larger|higher|greater|more|exceed*|above|over|surge|large|high"]] },
  { id: "melts", text: "The wire in the fuse heats up and melts", accept: [["melt*|blows|blow|burns out|fuse breaks"]] },
  { id: "breaks", text: "This breaks the circuit, so the current stops", accept: [["circuit|current|supply|electricity|appliance", "break*|broken|stop*|cut off|cuts off|disconnect*|switched off|off|open"]] },
  { id: "protects", text: "This prevents overheating or a fire (it protects the appliance and its cable)", accept: [["overheat*|fire|damage|protect*"]] }
];

const EARTH: Point[] = [
  { id: "touches", text: "If the live wire touches the metal case, the case becomes live", accept: [["live", "case|casing|metal|touch*"]] },
  { id: "earth", text: "A large current flows through the earth wire to earth", accept: [["current|electricity|charge", "earth|ground"]], reject: [["absorb*|soaks up|stores"]] },
  { id: "fuse", text: "The large current melts the fuse and disconnects the supply", accept: [["fuse|circuit breaker", "melt*|blow*|trip*|break*"]] },
  { id: "shock", text: "The user is protected from an electric shock", accept: [["shock|electrocut*|safe"]] }
];

const SAFETY: Array<[string, string]> = [
  ["fuse", "melts when the current is too large"],
  ["circuit breaker", "a switch that opens when the current is too large, and can be reset"],
  ["earth wire", "carries current safely away if the metal case becomes live"],
  ["double insulation", "a plastic case that cannot become live"],
  ["switch in the live wire", "disconnects the appliance from the high voltage when off"]
];

const RATINGS = [3, 5, 13];

type ME1 = { a: number; W: number; order: number[]; earth: boolean };

export const me1: Pattern<ME1> = {
  pick(rng) {
    const a = rng.int(0, 5);
    const { W } = APPLIANCES[a];
    return { a, W: rng.int(W[0] / 50, W[1] / 50) * 50, order: rng.shuffle([0, 1, 2, 3, 4]).slice(0, 4), earth: rng.bool() };
  },
  accept(p, difficulty) {
    if (difficulty === "easy") return true;
    const I = p.W / 230;
    return RATINGS.every((r) => Math.abs(I - r) > 0.3);
  },
  build(p, difficulty): QuestionContent {
    const A = APPLIANCES[p.a];
    if (difficulty === "easy") {
      const pairs = p.order.map((i) => SAFETY[i]);
      return {
        stem: `Homes and appliances, such as a ${A.who}, have features that make mains electricity safer to use.`,
        parts: [
          matchUp("a", "(a)", "Draw one line from each safety feature to what it does.", pairs, 3, "Fuses and circuit breakers cut off a current that is too large; the earth wire and double insulation protect the user from a live case."),
          p.earth
            ? pickOne("b", "(b)", "Which is an advantage of a circuit breaker over a fuse?", "it can be reset and used again", [["it makes the current larger", "Neither device changes the normal current."], ["it works without a live wire", "Both are placed in the live wire."], ["it stores electrical energy", "It is only a switch."]], "A fuse must be replaced after it melts; a circuit breaker is just switched back on. It also acts faster.")
            : pickOne("b", "(b)", "In which wire should a fuse be placed?", "the live wire", [["the neutral wire", "The appliance would still be connected to the live wire."], ["the earth wire", "Normally no current flows in the earth wire."], ["any of the three wires", "Only the live wire is at a high voltage."]], "A fuse in the live wire cuts the appliance off from the high voltage.")
        ]
      };
    }
    const I = p.W / 230;
    const right = RATINGS.find((r) => r > I)!;
    const opts = RATINGS.filter((r) => r !== right);
    const metal = A.casing === "metal";
    if (difficulty === "medium") {
      return {
        stem: `A ${A.who} has a ${A.casing} case. It is connected to the mains supply through a plug that contains a fuse.`,
        parts: [
          explain("a", "(a)", "Explain how the fuse protects the appliance if there is a fault.", FUSE, 3, "The fault makes the current larger than the fuse's rating. The thin wire in the fuse heats up and melts, which breaks the circuit before the cable or appliance overheats."),
          metal
            ? explain("b", "(b)", `Explain why the case of the ${A.who} is connected to an earth wire.`, EARTH, 2, "If the live wire touches the case, a large current flows to earth through the earth wire. The fuse melts, so nobody can get a shock from the case.")
            : explain("b", "(b)", `Explain why the ${A.who} has no need for an earth wire.`, [
                { id: "insulator", text: "The case is plastic, which is an insulator", accept: [["plastic|case|casing", "insulat*|doesnt conduct|does not conduct|not conduct|poor conductor"], ["double insulated|double insulation|double-insulated"]] },
                { id: "live", text: "so the case can never become live (the user is safe from a shock)", accept: [["never|cannot|cant|not|no", "live|shock|conduct*"], ["safe|protected", "shock|touch"]] }
              ], 2, "Plastic is an insulator, so even if a live wire comes loose the case cannot become live: this is double insulation."),
          pickOne("c", "(c)", `The normal current in the ${A.who} is ${fmt(sig(p.W / 230, 2))} A. Fuses of 3 A, 5 A and 13 A are available. Which one should be used?`, `${right} A`, opts.map((r) => [`${r} A`, r < I ? "It would melt during normal use." : "Choose the lowest rating above the normal current."] as [string, string]), "The rating should be just above the normal current.")
        ]
      };
    }
    return {
      stem: `A ${A.who} has a power of ${fmt(p.W)} W. The mains voltage is 230 V.`,
      parts: [
        calc("a", "(a)", "Calculate the current in it.", { label: "Current:", answer: qty(I, ["A"], { sf: 2 }), errors: errors(I, ["A"], [[230 / p.W, "Current is power divided by voltage."], [p.W * 230, "Divide the power by the voltage."]]) }, 2, [`M1 for ${fmt(p.W)} ÷ 230`, `A1 for ${fmt(sig(I, 2))} A`], `I = P ÷ V = ${fmt(p.W)} ÷ 230 = ${fmt(sig(I, 3))} A.`),
        pickOne("b", "(b)", "Fuses of 3 A, 5 A and 13 A are available. Which one should be used?", `${right} A`, opts.map((r) => [`${r} A`, r < I ? "It would melt during normal use." : "Choose the lowest rating above the normal current."] as [string, string]), `The rating should be just above the normal current of ${fmt(sig(I, 2))} A.`),
        explain("c", "(c)", right === 3 ? "Explain why a 13 A fuse is unsuitable." : "Explain why a 3 A fuse is unsuitable.", right === 3
          ? [
              { id: "above", text: "13 A is much larger than the normal current", accept: [["13|rating|fuse|it", "larger than|higher than|bigger than|greater than|more than|above|too high|too large|too big|much larger|much higher"]] },
              { id: "danger", text: "so a dangerous (too large) current could flow and overheat the appliance before the fuse melts", accept: [["overheat*|fire|damage*|melt the cable|danger*|not melt|not blow|wont melt|wont blow|doesnt melt|doesnt blow|wouldnt melt|wouldnt blow"]] }
            ]
          : [
              { id: "below", text: "The normal current is larger than 3 A", accept: [["current", "larger than|higher than|bigger than|greater than|more than|above|exceeds|over"], ["3", "less than|lower than|smaller than|below|too low|too small"]] },
              { id: "blows", text: "so the fuse would melt (blow) during normal use", accept: [["melt*|blow*|break*"]] }
            ], 2, right === 3 ? "A fuse rated far above the normal current lets a fault current overheat the appliance." : "A fuse rated below the normal current melts as soon as the appliance is used.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// ME2 · Power and energy
// ---------------------------------------------------------------------------

const LOW = [
  { who: "a torch lamp", V: [3, 6], I10: [2, 9] },
  { who: "a car headlamp", V: [12, 12], I10: [30, 55] },
  { who: "a phone charger", V: [5, 9], I10: [10, 30] },
  { who: "a model train motor", V: [9, 16], I10: [5, 20] },
  { who: "a laptop", V: [18, 20], I10: [20, 45] }
];

type ME2 = { l: number; V: number; I10: number; a: number; W: number; mins: number; kind: number };

export const me2: Pattern<ME2> = {
  pick(rng) {
    const l = rng.int(0, 4);
    const a = rng.int(0, 5);
    return { l, V: rng.int(LOW[l].V[0], LOW[l].V[1]), I10: rng.int(LOW[l].I10[0], LOW[l].I10[1]), a, W: rng.int(APPLIANCES[a].W[0] / 50, APPLIANCES[a].W[1] / 50) * 50, mins: rng.int(1, 12) * 5, kind: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const I = p.I10 / 10;
    const P = p.V * I;
    const L = LOW[p.l];
    if (difficulty === "easy") {
      return p.kind === 0
        ? {
            stem: `The power of ${L.who} is ${fmt(P)} W when the voltage across it is ${p.V} V.`,
            parts: [formulaPart("a", "(a)", "power"), calc("b", "(b)", "Calculate the current in it.", { label: "Current:", answer: qty(I, ["A"], { sf: 2 }), errors: errors(I, ["A"], [[p.V / P, "Divide the power by the voltage."], [P * p.V, "Divide the power by the voltage."]]) }, 2, [`M1 for ${fmt(P)} ÷ ${p.V}`, `A1 for ${fmt(I)} A`], `I = P ÷ V = ${fmt(P)} ÷ ${p.V} = ${fmt(I)} A.`)]
          }
        : {
            stem: `The voltage across ${L.who} is ${p.V} V. The current in it is ${fmt(I)} A.`,
            parts: [formulaPart("a", "(a)", "power"), calc("b", "(b)", "Calculate its power.", { label: "Power:", answer: qty(P, ["W"], { sf: 3 }), errors: errors(P, ["W"], [[p.V / I, "Power is current multiplied by voltage."]]) }, 2, [`M1 for ${fmt(I)} × ${p.V}`, `A1 for ${fmt(P)} W`], `P = I × V = ${fmt(I)} × ${p.V} = ${fmt(P)} W.`)]
          };
    }
    const t = p.mins * 60;
    if (difficulty === "medium") {
      const E = P * t;
      return {
        stem: `The voltage across ${L.who} is ${p.V} V and the current in it is ${fmt(I)} A. It is used for ${p.mins} minutes.`,
        parts: [
          formulaPart("a", "(a)", "energy"),
          calc("b", "(b)", "Calculate the energy transferred.", { label: "Energy transferred:", answer: qty(E, ["J"], { sf: 2 }), errors: errors(E, ["J"], [[P * p.mins, "Change the time to seconds: × 60."]]) }, 3, [`B1 for ${p.mins} × 60 = ${fmt(t)} s (the time box)`, `M1 for ${fmt(I)} × ${p.V} × ${fmt(t)}`, `A1 for ${fmt(sig(E, 3))} J`], `E = I × V × t = ${fmt(I)} × ${p.V} × ${fmt(t)} = ${fmt(sig(E, 3))} J.`, [{ id: "t", label: "Time in seconds:", answer: qty(t, ["s"], { pot: false }), marks: 1 }])
        ]
      };
    }
    const A = APPLIANCES[p.a];
    const E = sig(p.W * t, 3);
    const Pcalc = E / t;
    const I2 = Pcalc / 230;
    return {
      stem: `A ${A.who} transfers ${fmt(E / 1000)} kJ of energy in ${p.mins} minutes. The mains voltage is 230 V.`,
      parts: [
        calc("a", "(a)", `Calculate the power of the ${A.who} in kW.`, { label: "Power (kW):", answer: qty(Pcalc / 1000, ["kW"], { sf: 2 }), errors: errors(Pcalc / 1000, ["kW"], [[E / 1000 / p.mins, "Change the time to seconds."]]) }, 3, [`B1 for ${p.mins} × 60 = ${fmt(t)} s (the time box)`, `M1 for ${fmt(E / 1000)} ÷ ${fmt(t)}`, `A1 for ${fmt(sig(Pcalc / 1000, 2))} kW (−1 for a power-of-ten error)`], `P = E ÷ t = ${fmt(E / 1000)} kJ ÷ ${fmt(t)} s = ${fmt(sig(Pcalc / 1000, 3))} kW.`, [{ id: "t", label: "Time in seconds:", answer: qty(t, ["s"], { pot: false }), marks: 1 }]),
        calc("b", "(b)", "Calculate the current in it.", { label: "Current:", answer: qty(I2, ["A"], { sf: 2 }), errors: errors(I2, ["A"], [[230 / Pcalc, "Divide the power by the voltage."]]) }, 3, ["M1 for I = P ÷ V", `M1 for ${fmt(sig(Pcalc, 3))} ÷ 230 (power in W)`, `A1 for ${fmt(sig(I2, 2))} A (−1 for a power-of-ten error)`], `I = P ÷ V = ${fmt(sig(Pcalc, 3))} ÷ 230 = ${fmt(sig(I2, 3))} A.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// ME3 · Alternating and direct current
// ---------------------------------------------------------------------------

const SOURCES: Array<[string, string]> = [
  ["a cell", "direct current (d.c.)"],
  ["the mains supply to a home", "alternating current (a.c.)"],
  ["a solar cell", "direct current (d.c.)"],
  ["a car battery", "direct current (d.c.)"],
  ["a power station's generator", "alternating current (a.c.)"],
  ["a phone battery", "direct current (d.c.)"]
];

type ME3 = { rows: number[]; dev: number };

export const me3: Pattern<ME3> = {
  pick(rng) {
    const dc = rng.shuffle([0, 2, 3, 5]).slice(0, 2);
    return { rows: rng.shuffle([1, 4, ...dc]), dev: rng.int(0, 4) };
  },
  build(p, difficulty): QuestionContent {
    const dev = ["wi-fi router", "phone charger", "laptop adapter", "games console", "LED lamp"][p.dev];
    const table = tickOne(difficulty === "easy" ? "a" : "b", difficulty === "easy" ? "(a)" : "(b)", "What does each source supply? Tick one box in each row.", ["alternating current (a.c.)", "direct current (d.c.)"], p.rows.map((i) => SOURCES[i]), 2, "Cells, batteries and solar cells supply d.c.; mains generators supply a.c.");
    if (difficulty === "easy") {
      return {
        stem: `Some supplies give alternating current and others give direct current. A ${dev} can be connected to the mains.`,
        parts: [
          table,
          pickOne("b", "(b)", "What is alternating current?", "current that keeps changing direction", [["current that always flows in one direction", "That is direct current."], ["current that is always larger than 13 A", "The size of the current doesn't decide it."], ["current that flows only in the earth wire", "It flows in the live and neutral wires."]], "Alternating current repeatedly reverses direction; direct current always flows one way.")
        ]
      };
    }
    return {
      stem: `The mains supplies alternating current. The circuits inside a ${dev} need direct current.`,
      parts: [
        explain("a", "(a)", "Describe the difference between alternating current and direct current.", [
          { id: "ac", text: "Alternating current continually changes direction", accept: [["alternating|ac|a.c", "chang*|revers*|both directions|two directions|back and forth|switch*|forwards and backwards"]], reject: [["direct current changes|dc changes"]] },
          { id: "dc", text: "Direct current flows in one direction only", accept: [["direct|dc|d.c", "one direction|same direction|single direction|one way|constant direction"]], reject: [["alternating current flows in one direction|ac flows in one direction"]] }
        ], 2, "a.c. repeatedly reverses direction; d.c. always flows the same way."),
        table
      ]
    };
  }
};
