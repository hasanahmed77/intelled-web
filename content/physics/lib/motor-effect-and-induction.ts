// The motor effect and electromagnetic induction (pattern catalogue:
// content/physics/analysis/patterns/motor-effect-and-induction.md). Spec 6D, 6E; both papers.
// Not asked: drawing the force arrow (MI1: M-9) and plotting force against current (M-18);
// directions are chosen from a list.
import type { QuestionContent } from "@/features/content/template";
import { fmt, qty, sig, G_ALTS, type Pattern, type Point } from "./common";
import { calc, errors, explain, pickOne, tickOne } from "./parts";

// ---------------------------------------------------------------------------
// MI1 · Force on a current-carrying wire
// ---------------------------------------------------------------------------

// x = right, y = up the page, z = out of the page. Field from N to S. F = I L × B.
const D = { right: [1, 0, 0], left: [-1, 0, 0], "up the page": [0, 1, 0], "down the page": [0, -1, 0], "into the page": [0, 0, -1], "out of the page": [0, 0, 1] } as const;
type Dir = keyof typeof D;
const cross = (a: readonly number[], b: readonly number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const name = (v: number[]) => (Object.keys(D) as Dir[]).find((k) => D[k].every((x, i) => x === v[i]))!;
const say = (d: Dir) => (d === "right" || d === "left" ? `to the ${d}` : d);

type MI1 = { field: Dir; cur: Dir; m0: number; dm: number; I: number; L: number };

export const mi1: Pattern<MI1> = {
  pick(rng) {
    return { field: rng.pick(["right", "left", "up the page", "down the page"] as Dir[]), cur: rng.pick(["right", "left", "up the page", "down the page", "into the page", "out of the page"] as Dir[]), m0: rng.int(150, 400), dm: rng.int(2, 15) / 10, I: rng.int(2, 8), L: rng.int(4, 10) };
  },
  accept: (p) => cross(D[p.cur], D[p.field]).some((x) => x !== 0),
  build(p, difficulty): QuestionContent {
    const f = name(cross(D[p.cur], D[p.field]));
    const fieldFrom = { right: "the north pole on the left and the south pole on the right", left: "the north pole on the right and the south pole on the left", "up the page": "the north pole at the bottom of the page and the south pole at the top", "down the page": "the north pole at the top of the page and the south pole at the bottom" }[p.field as "right"];
    const opp = name(D[f].map((x) => -x));
    const wrong: Array<[string, string]> = [
      [say(opp), "Use the left hand: first finger along the field (N to S), second finger along the current; the thumb gives the force."],
      [say(p.field), "The force is at right angles to the field, not along it."],
      [say(p.cur), "The force is at right angles to the current, not along it."]
    ];
    const direction = pickOne("a", "(a)", "In which direction is the force on the wire?", say(f), wrong, `Fleming's left-hand rule: first finger = field (${say(p.field)}), second finger = current (${say(p.cur)}), thumb = force: ${say(f)}.`);
    const changes = tickOne("b", "(b)", "How does each change affect the force on the wire? Tick one box in each row.", ["larger force", "smaller force", "force reverses"], [["a larger current", "larger force"], ["a weaker magnet", "smaller force"], ["the current reversed", "force reverses"], ["a longer length of wire in the field", "larger force"]], 3, "The force increases with current, field strength and length in the field; reversing the current or the field reverses it.");
    const stem = `A straight wire carries a current ${say(p.cur)}. It sits between two magnets, with ${fieldFrom}.`;
    if (difficulty === "easy") return { stem, parts: [direction, changes] };
    if (difficulty === "medium") {
      return {
        stem,
        parts: [
          direction,
          explain("b", "(b)", "Explain why there is a force on the wire.", [
            { id: "field", text: "The current in the wire produces its own magnetic field", accept: [["current|wire", "magnetic field|field|magnetism"]], reject: [["wire is magnetic|wire is a magnet"]] },
            { id: "interact", text: "which interacts with the field of the magnets, giving a force (the motor effect)", accept: [["interact*|combine*|overlap*|affect*|together|both fields|two fields|motor effect"]] }
          ], 2, "The wire's own magnetic field interacts with the permanent magnets' field, producing a force."),
          { ...changes, id: "c", label: "(c)" }
        ]
      };
    }
    // hard: balance reading
    const m1 = p.m0 + p.dm;
    const F = (p.dm / 1000) * 10;
    return {
      stem: `A magnet sits on a top-pan balance. A fixed horizontal wire passes between its poles. With no current the balance reads ${fmt(p.m0)} g. With a current of ${p.I} A the reading rises to ${fmt(sig(m1, 6))} g. (g = 10 N/kg)`,
      parts: [
        calc("a", "(a)", "Calculate the force on the wire.", { label: "Force:", answer: qty(F, ["N"], { sf: 2, alternatives: G_ALTS((g) => (p.dm / 1000) * g) }), errors: errors(F, ["N"], [[p.dm * 10, "Convert grams to kilograms first."], [m1 / 100, "Use the change in reading, not the new reading."]]) }, 3, [`M1 for change in mass = ${fmt(p.dm)} g = ${fmt(p.dm / 1000)} kg`, `M1 for ${fmt(p.dm / 1000)} × 10`, `A1 for ${fmt(sig(F, 3))} N (−1 for a power-of-ten error)`], `Δm = ${fmt(p.dm)} g = ${fmt(p.dm / 1000)} kg; F = m g = ${fmt(p.dm / 1000)} × 10 = ${fmt(sig(F, 3))} N.`),
        pickOne("b", "(b)", "Why does the balance reading increase?", "the wire pushes the magnet down with an equal and opposite force", [["the current makes the wire heavier", "Current doesn't add mass."], ["the magnet gets stronger", "The magnet is unchanged."], ["the wire pulls the magnet upwards", "That would reduce the reading."]], "The force on the wire is upwards, so by Newton's third law the wire pushes the magnet down."),
        { ...changes, id: "c", label: "(c)" }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MI2 · The d.c. motor
// ---------------------------------------------------------------------------

const MOTOR: Point[] = [
  { id: "current", text: "There is a current in the coil, which is in a magnetic field", accept: [["current", "coil|wire|loop|side*|field"]] },
  { id: "forces", text: "The forces on the two sides of the coil are in opposite directions (one up, one down)", accept: [["opposite|one up|one side up|other down|up and down|one upwards|up on one|down on the other|one side down|other side up"]], reject: [["same direction"]] },
  { id: "turn", text: "This gives a turning effect (moment), so the coil rotates", accept: [["turn*|rotat*|spin*|moment|torque"]] },
  { id: "commutator", text: "The split-ring commutator reverses the current in the coil every half turn", accept: [["commutator|split ring|split-ring|splitring", "revers*|switch*|change*|swap*"], ["revers*|swap*", "current", "half turn|half a turn|half rotation|every half|180|vertical"]], reject: [["commutator reverses the magnet|reverses the magnet|reverses the field|magnet reverses"]] },
  { id: "keep", text: "so the forces keep turning the coil the same way", accept: [["same way|same direction|keeps turning|keep turning|continu*|carries on|keeps rotating|keep rotating|keeps spinning|keep spinning"]] },
  { id: "brushes", text: "The brushes keep contact with the commutator as it turns", accept: [["brush*"]] }
];

type MI2 = { m: number; v: number; rows: number[] };

export const mi2: Pattern<MI2> = {
  pick(rng) {
    return { m: rng.int(0, 4), v: rng.int(0, 3), rows: rng.shuffle([rng.pick([2, 6]), ...rng.shuffle([0, 1, 3, 4, 5, 7, 8, 9]).slice(0, 3)]) };
  },
  build(p, difficulty): QuestionContent {
    const use = ["an electric fan", "a toy car", "an electric drill", "a food mixer", "a model train"][p.m];
    const POOL: Array<[string, string]> = [["a larger current", "faster"], ["fewer turns on the coil", "slower"], ["the battery connections swapped", "turns the other way"], ["a stronger magnet", "faster"], ["more turns on the coil", "faster"], ["a weaker magnet", "slower"], ["the magnet turned round", "turns the other way"], ["a larger voltage", "faster"], ["a smaller current", "slower"], ["a smaller voltage", "slower"]];
    const faster = tickOne("b", "(b)", "How would each change affect the motor? Tick one box in each row.", ["faster", "slower", "turns the other way"], p.rows.map((i) => POOL[i]), 3, "More current, more turns or a stronger field make the motor faster (more force); reversing the current or the field reverses it.");
    if (difficulty === "medium") {
      return {
        stem: `${use[0].toUpperCase()}${use.slice(1)} uses a simple d.c. motor: a coil on an axle between two magnets.`,
        parts: [
          explain("a", "(a)", "Explain why the coil starts to turn when there is a current in it.", MOTOR.slice(0, 3), 3, "The current in the coil is in a magnetic field, so the two sides feel forces in opposite directions. This turning effect makes the coil rotate."),
          faster
        ]
      };
    }
    return {
      stem: `${use[0].toUpperCase()}${use.slice(1)} uses a simple d.c. motor with a split-ring commutator and carbon brushes.`,
      parts: [
        explain("a", "(a)", "Explain how the motor keeps turning in the same direction.", MOTOR, 5, "The current-carrying sides feel opposite forces, making a turning effect. Every half turn the split-ring commutator reverses the current, so the forces keep turning the coil the same way; the brushes keep the contact."),
        pickOne("b", "(b)", "Without a commutator, what would the coil do?", "turn as far as the vertical and then stop (or rock back)", [["turn faster", "Without reversing the current the forces would oppose the rotation after half a turn."], ["turn the other way all the time", "It would only swing to the vertical."], ["not move at all", "It would turn until the forces lined up."]], "Without reversing the current, the forces stop turning the coil once it passes the vertical.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MI3 · Loudspeakers and microphones
// ---------------------------------------------------------------------------

type MI3 = { mic: boolean; f: number };

export const mi3: Pattern<MI3> = {
  pick(rng) {
    return { mic: rng.bool(), f: rng.int(2, 80) * 50 };
  },
  build(p): QuestionContent {
    if (!p.mic) {
      return {
        stem: `A loudspeaker has a coil fixed to a paper cone, around a permanent magnet. An alternating current of ${fmt(p.f)} Hz flows in the coil.`,
        parts: [
          explain("a", "(a)", "Explain how the loudspeaker produces a sound.", [
            { id: "field", text: "The current in the coil produces a magnetic field", accept: [["current|coil", "magnetic field|field|electromagnet"]] },
            { id: "force", text: "which interacts with the permanent magnet's field, giving a force on the coil", accept: [["force|push*|pull*|interact*|attract*|repel*"]] },
            { id: "reverse", text: "The current is alternating, so the force keeps changing direction", accept: [["alternat*|a.c.|ac|changes direction|reverses|back and forth|to and fro", "current|force|direction|field"]] },
            { id: "vibrate", text: `so the coil and cone vibrate (at ${fmt(p.f)} Hz), making the air vibrate: a sound wave`, accept: [["vibrat*|oscillat*|move* in and out|back and forth"]] }
          ], 4, "The coil's field interacts with the magnet's field, giving a force. The a.c. reverses the force continually, so the cone vibrates at the same frequency and pushes the air into a sound wave."),
          pickOne("b", "(b)", "The frequency of the current is increased. What happens to the sound?", "its pitch gets higher", [["it gets louder", "A larger current would do that."], ["it gets slower", "Sound in air travels at about the same speed."], ["nothing changes", "The cone vibrates at the frequency of the current."]], "The cone vibrates at the current's frequency, so a higher frequency gives a higher pitch.")
        ]
      };
    }
    return {
      stem: `A moving-coil microphone has a light coil fixed to a thin diaphragm, around a permanent magnet. Someone sings a note of ${fmt(p.f)} Hz into it.`,
      parts: [
        explain("a", "(a)", "Explain how the microphone produces an electrical signal.", [
          { id: "vibrate", text: "The sound waves make the diaphragm (and the coil) vibrate", accept: [["vibrat*|oscillat*|move*|back and forth"]] },
          { id: "cut", text: "The coil moves in the magnetic field (cuts field lines)", accept: [["cut*|move* in the field|moves through the field|in a magnetic field|relative to the magnet|field lines|magnetic field"]] },
          { id: "induced", text: "so a voltage (current) is induced in the coil", accept: [["induc*|generat*|produce*|creat*", "voltage|current|p.d.|potential difference|emf|signal|electricity"]] },
          { id: "ac", text: `It changes direction as the coil moves back and forth, giving an alternating signal (at ${fmt(p.f)} Hz)`, accept: [["alternat*|changes direction|reverses|same frequency as|back and forth|both ways"]] }
        ], 4, "Sound makes the diaphragm and coil vibrate. The coil moves in the magnet's field, so an alternating voltage is induced, matching the sound's frequency."),
        pickOne("b", "(b)", "The person sings more loudly at the same pitch. What happens to the signal?", "its voltage (amplitude) increases", [["its frequency increases", "The pitch, not the loudness, decides the frequency."], ["it becomes direct current", "The coil still moves back and forth."], ["nothing changes", "Bigger vibrations move the coil faster, inducing a bigger voltage."]], "Louder sound makes larger, faster vibrations, so the induced voltage is larger.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MI4 · Electromagnetic induction
// ---------------------------------------------------------------------------

type MI4 = { v: number; set: number; rows: number[] };

export const mi4: Pattern<MI4> = {
  pick(rng) {
    return { v: rng.int(0, 3), set: rng.int(0, 3), rows: rng.shuffle([...rng.shuffle([0, 2, 3, 4, 6, 7, 9, 10]).slice(0, 2), ...rng.shuffle([1, 5, 8, 11, 12]).slice(0, 2)]) };
  },
  build(p, difficulty): QuestionContent {
    const POOL: Array<[string, string]> = [
      ["moving the magnet into the coil", "reading"], ["holding the magnet still inside the coil", "no reading"], ["pulling the magnet out of the coil", "reading"],
      ["moving the coil over the stationary magnet", "reading"], ["moving the magnet faster into the coil", "reading"], ["leaving the magnet at rest beside the coil", "no reading"],
      ["moving the coil away from the magnet", "reading"], ["moving a straight wire down between the poles of a magnet", "reading"], ["moving a straight wire along the field lines of a magnet", "no reading"],
      ["moving a straight wire up between the poles of a magnet", "reading"], ["pushing the magnet into the coil", "reading"], ["moving the magnet and coil together at the same speed", "no reading"], ["holding a straight wire still between the poles of a magnet", "no reading"]
    ];
    const table = tickOne("a", "(a)", "Does each action give a reading on the meter? Tick one box in each row.", ["reading", "no reading"], p.rows.map((i) => POOL[i]), 3, "A voltage is induced only while the conductor cuts field lines: there must be relative movement across the field.");
    const kit = ["a coil of wire connected to a sensitive ammeter", "a coil connected to a centre-zero meter", "a coil connected to a sensitive voltmeter", "a coil connected to a data logger"][p.v];
    const bigger: Point[] = [
      { id: "faster", text: "Move the magnet (or coil) faster", accept: [["faster|quicker|more quickly|speed"]], reject: [["slower|more slowly"]] },
      { id: "stronger", text: "Use a stronger magnet", accept: [["strong*|bigger magnet|more powerful|larger magnet"]] },
      { id: "turns", text: "Use more turns on the coil", accept: [["turns|loops|coils|windings"]], reject: [["fewer turns|less turns|fewer loops"]] }
    ];
    if (difficulty === "easy") {
      return {
        stem: `A student uses a bar magnet and ${kit}. The meter can also be connected to a straight wire.`,
        parts: [table, explain("b", "(b)", "Give two ways to make the induced voltage bigger.", bigger, 2, "Faster movement, a stronger magnet or more turns on the coil all induce a larger voltage.")]
      };
    }
    const why: Point[] = [
      { id: "cut", text: "The wire (coil) cuts magnetic field lines (or the field through the coil changes)", accept: [["cut*|chang*|moves through|move through|across", "field|lines|flux|magnetic"]] },
      { id: "induced", text: "so a voltage is induced across it", accept: [["induc*", "voltage|p.d.|potential difference|emf|current"], ["voltage|current|p.d.|emf", "produce*|generat*|creat*"]] },
      { id: "circuit", text: "and, as the circuit is complete, an induced current flows", accept: [["complete|closed|circuit|meter|flows|ammeter"]] }
    ];
    return {
      stem: `A student pushes a bar magnet into ${kit}. The meter needle moves ${["to the right", "to the left", "one way", "up"][p.v]}, then returns to zero when the magnet stops.`,
      parts: [
        explain("a", "(a)", "Explain why there is a reading while the magnet moves.", why, 3, "The moving magnet changes the field through the coil (the coil cuts field lines), inducing a voltage; the circuit is complete, so a current flows."),
        pickOne("b", "(b)", "The magnet is then pulled out of the coil. What does the meter show?", "a reading in the opposite direction", [["no reading", "The magnet is moving, so a voltage is induced."], ["a reading in the same direction", "Reversing the movement reverses the induced voltage."], ["a steady reading after the magnet stops", "There's only a reading while the magnet moves."]], "Reversing the movement reverses the induced voltage and current."),
        ...(difficulty === "hard" ? [{ ...explain("c", "(c)", "Give three ways to make the induced voltage bigger.", bigger, 3, "Faster movement, a stronger magnet and more turns all induce a larger voltage.") }] : [{ ...table, id: "c", label: "(c)" }])
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MI5 · Generators, a.c. and d.c.
// ---------------------------------------------------------------------------

type MI5 = { u: number; f: number; rows: number[]; q: number };

export const mi5: Pattern<MI5> = {
  pick(rng) {
    return { u: rng.int(0, 4), f: rng.int(2, 25), rows: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4), q: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const use = ["a bicycle dynamo", "a wind turbine", "a hand-cranked torch", "a power station generator", "a small water turbine"][p.u];
    const gen: Point[] = [
      { id: "rotate", text: "The magnet (or coil) rotates", accept: [["rotat*|turn*|spin*"]] },
      { id: "cut", text: "so the coil cuts magnetic field lines (the field through the coil changes)", accept: [["cut*|chang*|moves through|across", "field|lines|flux|magnetic"]] },
      { id: "induced", text: "so a voltage is induced in the coil", accept: [["induc*", "voltage|current|p.d.|emf"], ["voltage|current|p.d.|emf", "produce*|generat*|creat*"]] },
      { id: "ac", text: "The direction reverses every half turn, so the output is alternating", accept: [["alternat*|a.c.|reverse*|changes direction|switches direction|back and forth"]] }
    ];
    if (difficulty === "medium") {
      return {
        stem: `In ${use}, a magnet rotates inside a coil of wire.`,
        parts: [
          explain("a", "(a)", "Explain how a voltage is produced.", gen.slice(0, 3), 3, "The rotating magnet changes the field through the coil (the coil cuts field lines), so a voltage is induced."),
          tickOne("b", "(b)", "How does each change affect the generator's output voltage? Tick one box in each row.", ["bigger", "smaller"], p.rows.map((i) => ([["turning it faster", "bigger"], ["using fewer turns in the coil", "smaller"], ["using a stronger magnet", "bigger"], ["turning it more slowly", "smaller"], ["using more turns in the coil", "bigger"], ["using a weaker magnet", "smaller"], ["adding an iron core inside the coil", "bigger"], ["removing the iron core", "smaller"]] as Array<[string, string]>)[i]), 2, "Faster rotation, more turns and a stronger magnet increase the induced voltage."),
          [
            pickOne("c", "(c)", "What type of current does it produce?", "alternating current", [["direct current", "The induced voltage reverses every half turn."], ["no current", "A rotating magnet induces a voltage."]], "The direction reverses every half turn, so the output is a.c."),
            pickOne("c", "(c)", "Which energy transfer happens in the generator?", "kinetic energy to electrical energy", [["electrical energy to kinetic energy", "That is a motor."], ["chemical energy to electrical energy", "That is a battery."], ["thermal energy to kinetic energy", "That is an engine."]], "A generator transfers kinetic energy (movement) into electrical energy."),
            pickOne("c", "(c)", "What happens to the output if the magnet stops turning?", "there is no voltage", [["the voltage becomes steady d.c.", "No movement means no induced voltage."], ["the voltage doubles", "No movement means no induced voltage."]], "A voltage is induced only while the field through the coil is changing.")
          ][p.q]
        ]
      };
    }
    const T = 1 / p.f;
    return {
      stem: `In ${use}, a magnet rotates ${p.f} times a second inside a coil of wire.`,
      parts: [
        explain("a", "(a)", "Explain how the generator produces an alternating voltage.", gen, 4, "The rotating magnet makes the coil cut field lines, inducing a voltage. Each half turn the direction reverses, so the output is alternating."),
        calc("b", "(b)", "Calculate the time period of the alternating voltage.", { label: "Time period:", answer: qty(T, ["s"], { sf: 2 }), errors: errors(T, ["s"], [[p.f, "The period is 1 ÷ frequency."]]) }, 2, [`M1 for 1 ÷ ${p.f}`, `A1 for ${fmt(sig(T, 3))} s`], `One turn gives one cycle, so f = ${p.f} Hz and T = 1 ÷ ${p.f} = ${fmt(sig(T, 3))} s.`),
        explain("c", "(c)", "How is alternating current different from direct current?", [
          { id: "ac", text: "Alternating current keeps changing (reversing) direction", accept: [["alternating|ac", "chang*|revers*|switch*|back and forth|both directions|swap*"]], reject: [["direct current changes|direct current reverses|direct current keeps changing|direct current switches|dc changes|dc reverses|dc keeps changing|dc switches"]] },
          { id: "dc", text: "Direct current flows in one direction only", accept: [["direct|dc", "one direction|same direction|single direction|one way|doesnt change|does not change|constant direction"]], reject: [["alternating current flows in one direction|alternating current goes one way|alternating current is in one direction|ac flows in one direction|ac goes one way|ac only flows|ac is in one direction"]] }
        ], 2, "Alternating current repeatedly reverses direction; direct current flows one way only.")
      ]
    };
  }
};
