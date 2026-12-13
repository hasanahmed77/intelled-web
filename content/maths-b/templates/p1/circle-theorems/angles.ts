// CT1, CT2, CT3: angle facts in circles (pattern catalogue: circle-theorems.md).
// Every diagram is drawn from the angles in the question, on a circle of radius 5 centred at O.
// Easy (one fact): angle at the centre; opposite angles of a cyclic quadrilateral; angle in a
// semicircle; angles in the same segment.
// Medium (two facts): tangent and radius with an isosceles triangle; alternate segment then a cyclic
// quadrilateral; the angle at the centre with the point on the minor arc.
// Hard (three facts): a cyclic quadrilateral with the centre (isosceles triangle, centre angle,
// opposite angles); two tangents from a point (tangent ⟂ radius, quadrilateral, angle at the centre).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Figure, type Vec } from "@/features/content/diagrams/geometry";

type Params = { a: number; b: number; v: number };

const on = (deg: number, r = 5): Vec => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
const deg = (d: number) => `${d}^{\\circ}`;

export default defineTemplate<Params>({
  id: "mb1-circle-theorems-angles",
  subject: "maths-b",
  paper: 1,
  topic: "circle-theorems",
  specRefs: ["6K", "6L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CT1, CT2, CT3: angles at the centre and circumference, cyclic quadrilaterals, tangents and the alternate segment theorem",
  pick: (rng, difficulty) => ({ a: rng.int(18, 80), b: rng.int(55, 125), v: rng.int(0, difficulty === "easy" ? 3 : difficulty === "medium" ? 2 : 1) }),
  accept: ({ a, b, v }, difficulty) => {
    if (difficulty === "easy") return v === 1 ? b !== 90 : v === 2 ? a <= 70 : a <= 75;
    if (difficulty === "medium") return v === 0 ? a <= 38 : v === 1 ? a >= 45 && a <= 75 : a >= 30 && a <= 75;
    if (v === 0) return a <= 60 && b - a < 85 && b - a > 10 && Math.abs(b - 90) > 4;
    return a % 2 === 0 && a >= 30 && a <= 80;
  },
  build: ({ a, b, v }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    let figure: Figure;
    let alt: string;
    const one = (id: string, label: string, ask: string, value: number, scheme: string[], explanation: string, marks = 2, wrong?: { value: number; feedback: string }): QuestionPart => ({
      id,
      label,
      stem: ask,
      boxes: [{ id: id === "a" ? "x" : `x${id}`, label: "", answer: { type: "number", value }, ...(wrong && wrong.value !== value ? { commonErrors: [{ match: { type: "number" as const, value: wrong.value }, feedback: wrong.feedback }] } : {}) }],
      rule: { kind: "all", marks },
      markScheme: scheme,
      explanation
    });
    if (difficulty === "easy") {
      if (v === 0) {
        figure = {
          points: { O: [0, 0], P: on(-90 - a), R: on(-90 + a), Q: on(90) },
          circles: [{ centre: "O", radius: 5 }],
          segments: [{ from: "O", to: "P" }, { from: "O", to: "R" }, { from: "Q", to: "P" }, { from: "Q", to: "R" }],
          angles: [{ at: "O", from: "P", to: "R", text: `${2 * a}°` }, { at: "Q", from: "P", to: "R", text: "x" }]
        };
        alt = `A circle with centre O. P and R are on the lower part of the circle and Q is at the top. Angle POR is marked ${2 * a} degrees and angle PQR is marked x.`;
        stem = `\\(P\\), \\(Q\\) and \\(R\\) are points on a circle with centre \\(O\\)\nAngle \\(POR = ${deg(2 * a)}\\)`;
        parts.push(one("a", "", "Find the size of angle \\(PQR\\), marked \\(x\\)", a, [`B2 for ${a} (B1 for the reason: the angle at the centre is twice the angle at the circumference)`], `The angle at the centre is twice the angle at the circumference.\n\\(x = ${2 * a} \\div 2 = ${deg(a)}\\)`, 2, { value: 4 * a, feedback: "The angle at the centre is twice the angle at the circumference, so halve it." }));
      } else if (v === 1) {
        figure = {
          points: { O: [0, 0], A: on(90), B: on(90 + b), C: on(270), D: on(90 - b) },
          circles: [{ centre: "O", radius: 5 }],
          polygons: [["A", "B", "C", "D"]],
          angles: [{ at: "C", from: "D", to: "B", text: `${b}°` }, { at: "A", from: "B", to: "D", text: "y" }]
        };
        alt = `A cyclic quadrilateral ABCD. Angle BCD is marked ${b} degrees and angle BAD is marked y.`;
        stem = `The points \\(A\\), \\(B\\), \\(C\\) and \\(D\\) all lie on one circle.\nAngle \\(BCD = ${deg(b)}\\)`;
        parts.push(one("a", "", "Find the size of angle \\(BAD\\), marked \\(y\\)", 180 - b, [`B2 for ${180 - b} (B1 for the reason: opposite angles of a cyclic quadrilateral add up to \\(180^{\\circ}\\))`], `Opposite angles of a cyclic quadrilateral add up to \\(180^{\\circ}\\).\n\\(y = 180 - ${b} = ${deg(180 - b)}\\)`, 2, { value: b, feedback: "Opposite angles of a cyclic quadrilateral are not equal: they add up to 180°." }));
      } else if (v === 2) {
        figure = {
          points: { O: [0, 0], A: on(180), B: on(0), C: on(2 * a) },
          circles: [{ centre: "O", radius: 5 }],
          polygons: [["A", "B", "C"]],
          angles: [{ at: "A", from: "B", to: "C", text: `${a}°` }, { at: "B", from: "C", to: "A", text: "z" }]
        };
        alt = `A circle with centre O and diameter AB. C is on the circle, forming triangle ABC. Angle CAB is marked ${a} degrees and angle ABC is marked z.`;
        stem = `\\(AB\\) is a diameter of a circle with centre \\(O\\), and \\(C\\) is a point on the circle.\nAngle \\(CAB = ${deg(a)}\\)`;
        parts.push(one("a", "", "Find the size of angle \\(ABC\\), marked \\(z\\)", 90 - a, ["M1 for angle \\(ACB = 90^{\\circ}\\) (angle in a semicircle)", `A1 for ${90 - a}`], `The angle in a semicircle is \\(90^{\\circ}\\), so angle \\(ACB = 90^{\\circ}\\)\n\\(z = 180 - 90 - ${a} = ${deg(90 - a)}\\)`, 2, { value: 180 - 2 * a, feedback: "Triangle ABC isn't isosceles: angle ACB is 90° because AB is a diameter." }));
      } else {
        figure = {
          points: { O: [0, 0], A: on(-90 - a), B: on(-90 + a), C: on(55), D: on(135) },
          circles: [{ centre: "O", radius: 5 }],
          segments: [{ from: "A", to: "C" }, { from: "B", to: "C" }, { from: "A", to: "D" }, { from: "B", to: "D" }],
          angles: [{ at: "C", from: "A", to: "B", text: `${a}°` }, { at: "D", from: "A", to: "B", text: "w" }]
        };
        alt = `A, B, C and D on a circle; A and B on the lower part, C and D on the upper part. Angle ACB is marked ${a} degrees and angle ADB is marked w.`;
        stem = `The points \\(A\\), \\(B\\), \\(C\\) and \\(D\\) all lie on one circle.\nAngle \\(ACB = ${deg(a)}\\)`;
        parts.push(one("a", "", "Find the size of angle \\(ADB\\), marked \\(w\\)", a, [`B2 for ${a} (B1 for the reason: angles in the same segment are equal)`], `Angles in the same segment are equal (both stand on the chord \\(AB\\)).\n\\(w = ${deg(a)}\\)`, 2, { value: 2 * a, feedback: "Both angles are at the circumference on the same arc, so they are equal." }));
      }
    } else if (difficulty === "medium") {
      if (v === 0) {
        // R, O, S in a straight line; tangent at T through S; angle OTR = a → angle TOS = 2a, x = 90 − 2a
        const S: Vec = [5 / Math.cos((2 * a * Math.PI) / 180), 0];
        const T = on(2 * a);
        const U: Vec = [T[0] + (T[0] - S[0]) * 0.6, T[1] + (T[1] - S[1]) * 0.6];
        figure = {
          points: { O: [0, 0], R: on(180), T, S, U },
          circles: [{ centre: "O", radius: 5 }],
          segments: [{ from: "R", to: "S" }, { from: "U", to: "S" }, { from: "O", to: "T" }, { from: "R", to: "T" }],
          angles: [{ at: "T", from: "O", to: "R", text: `${a}°` }, { at: "S", from: "O", to: "T", text: "x" }]
        };
        alt = `A circle with centre O. R is on the circle and ROS is a straight line, with S outside the circle. The tangent at T on the circle passes through S and U. Angle OTR is marked ${a} degrees and angle OST is marked x.`;
        stem = `\\(R\\) and \\(T\\) are points on a circle with centre \\(O\\)\nThe tangent \\(SU\\) touches the circle at \\(T\\), and \\(ROS\\) is a straight line.\nAngle \\(OTR = ${deg(a)}\\)`;
        parts.push({
          id: "a",
          label: "",
          stem: "Find the size of angle \\(OST\\), marked \\(x\\)",
          boxes: [
            { id: "tos", label: "Working: angle \\(TOS\\)", answer: { type: "number", value: 2 * a } },
            { id: "x", label: "\\(x =\\)", answer: { type: "number", value: 90 - 2 * a } }
          ],
          rule: { kind: "final", final: "x", marks: 3, method: [{ box: "tos", marks: 1 }] },
          markScheme: [`M1 for angle \\(ORT = ${a}\\) (isosceles triangle, \\(OR = OT\\)) and angle \\(TOS = ${2 * a}\\)`, "M1 for angle \\(OTS = 90^{\\circ}\\) (tangent ⟂ radius)", `A1 for ${90 - 2 * a}`],
          explanation: `\\(OR = OT\\) (radii), so angle \\(ORT = ${deg(a)}\\)\nAngle \\(TOS = ${a} + ${a} = ${deg(2 * a)}\\) (exterior angle of triangle \\(ORT\\))\nAngle \\(OTS = 90^{\\circ}\\) (a tangent is perpendicular to the radius)\n\\(x = 180 - 90 - ${2 * a} = ${deg(90 - 2 * a)}\\)`
        });
      } else if (v === 1) {
        // tangent at A (bottom), F to the right; angle FAB = a → ACB = a (C on the major arc); D on the minor arc: ADB = 180 − a
        const A = on(-90);
        const B = on(-90 + 2 * a);
        figure = {
          points: { O: [0, 0], A, B, C: on(150), D: on(-90 + a), E: [A[0] - 6, A[1]], F: [A[0] + 6, A[1]] },
          circles: [{ centre: "O", radius: 5 }],
          segments: [{ from: "E", to: "F" }, { from: "A", to: "B" }, { from: "A", to: "C" }, { from: "B", to: "C" }, { from: "A", to: "D" }, { from: "B", to: "D" }],
          angles: [{ at: "A", from: "F", to: "B", text: `${a}°` }, { at: "C", from: "A", to: "B", text: "p" }, { at: "D", from: "A", to: "B", text: "q" }]
        };
        alt = `A circle with A at the bottom and the tangent EAF along the bottom. Chord AB; C is on the far side of the circle and D is on the small arc between A and B. Angle FAB is marked ${a} degrees; angles ACB and ADB are marked p and q.`;
        stem = `The points \\(A\\), \\(B\\), \\(C\\) and \\(D\\) all lie on one circle.\nThe tangent \\(EAF\\) touches the circle at \\(A\\)\nAngle \\(FAB = ${deg(a)}\\)`;
        parts.push(
          one("a", "(a)", "Find the size of angle \\(ACB\\), marked \\(p\\)", a, [`B1 for ${a} (alternate segment theorem)`], `The angle between a tangent and a chord equals the angle in the alternate segment.\n\\(p = ${deg(a)}\\)`, 1),
          one("b", "(b)", "Find the size of angle \\(ADB\\), marked \\(q\\)", 180 - a, [`M1 for \\(180 - ${a}\\) (opposite angles of cyclic quadrilateral \\(ACBD\\))`, `A1 for ${180 - a}`], `\\(ACBD\\) is a cyclic quadrilateral, so opposite angles add up to \\(180^{\\circ}\\)\n\\(q = 180 - ${a} = ${deg(180 - a)}\\)`, 2, { value: a, feedback: "D is on the other side of AB from C, so angles C and D are opposite angles of a cyclic quadrilateral." })
        );
      } else {
        figure = {
          points: { O: [0, 0], P: on(90 + a), R: on(90 - a), Q: on(90) },
          circles: [{ centre: "O", radius: 5 }],
          segments: [{ from: "O", to: "P" }, { from: "O", to: "R" }, { from: "Q", to: "P" }, { from: "Q", to: "R" }],
          angles: [{ at: "O", from: "R", to: "P", text: `${2 * a}°` }, { at: "Q", from: "P", to: "R", text: "x" }]
        };
        alt = `A circle with centre O. P, Q and R are on the upper part of the circle with Q between P and R. Angle POR is marked ${2 * a} degrees and angle PQR is marked x.`;
        stem = `\\(P\\), \\(Q\\) and \\(R\\) are points on a circle with centre \\(O\\). \\(Q\\) is on the minor arc \\(PR\\)\nAngle \\(POR = ${deg(2 * a)}\\)`;
        parts.push({
          id: "a",
          label: "",
          stem: "Find the size of angle \\(PQR\\), marked \\(x\\)",
          boxes: [
            { id: "reflex", label: "Working: the reflex angle \\(POR\\)", answer: { type: "number", value: 360 - 2 * a } },
            { id: "x", label: "\\(x =\\)", answer: { type: "number", value: 180 - a }, commonErrors: [{ match: { type: "number", value: a }, feedback: "Q is on the minor arc, so angle PQR stands on the reflex angle at O." }] }
          ],
          rule: { kind: "final", final: "x", marks: 3, method: [{ box: "reflex", marks: 1 }] },
          markScheme: [`M1 for the reflex angle \\(360 - ${2 * a} = ${360 - 2 * a}\\)`, "M1 for halving it (angle at the centre is twice the angle at the circumference)", `A1 for ${180 - a}`],
          explanation: `\\(Q\\) is on the minor arc, so angle \\(PQR\\) stands on the major arc. The reflex angle \\(POR = 360 - ${2 * a} = ${deg(360 - 2 * a)}\\)\nThe angle at the centre is twice the angle at the circumference: \\(x = ${360 - 2 * a} \\div 2 = ${deg(180 - a)}\\)`
        });
      }
    } else if (v === 0) {
      // B at the top; angle OAB = a → angle AOB = 180 − 2a; angle ABC = b → arc ADC = 2b; D on that arc
      const angA = 90 + (180 - 2 * a);
      const angC = angA + 2 * b;
      const angD = angA + b;
      figure = {
        points: { O: [0, 0], B: on(90), A: on(angA), C: on(angC), D: on(angD) },
        circles: [{ centre: "O", radius: 5 }],
        polygons: [["A", "B", "C", "D"]],
        segments: [{ from: "O", to: "A" }, { from: "O", to: "B" }],
        angles: [{ at: "A", from: "O", to: "B", text: `${a}°` }, { at: "B", from: "A", to: "C", text: `${b}°` }]
      };
      alt = `A cyclic quadrilateral ABCD in a circle with centre O; O is joined to A and B. Angle OAB is marked ${a} degrees and angle ABC is marked ${b} degrees.`;
      stem = `The points \\(A\\), \\(B\\), \\(C\\) and \\(D\\) all lie on one circle with centre \\(O\\)\nAngle \\(OAB = ${deg(a)}\\) and angle \\(ABC = ${deg(b)}\\)`;
      parts.push(
        one("a", "(a)", "Find the size of angle \\(AOB\\)", 180 - 2 * a, [`M1 for angle \\(OBA = ${a}\\) (\\(OA = OB\\))`, `A1 for ${180 - 2 * a}`], `\\(OA = OB\\) (radii), so triangle \\(OAB\\) is isosceles and angle \\(OBA = ${deg(a)}\\)\nAngle \\(AOB = 180 - 2 \\times ${a} = ${deg(180 - 2 * a)}\\)`, 2),
        one("b", "(b)", "Find the size of angle \\(ADC\\)", 180 - b, [`B1 for ${180 - b} (opposite angles of a cyclic quadrilateral)`], `Opposite angles of a cyclic quadrilateral add up to \\(180^{\\circ}\\): \\(180 - ${b} = ${deg(180 - b)}\\)`, 1),
        one("c", "(c)", "Find the size of angle \\(OBC\\)", b - a, [`B1 for ${b - a} (ft their angle \\(OBA\\))`], `Angle \\(OBC = ${b} - ${a} = ${deg(b - a)}\\)`, 1)
      );
    } else {
      // tangents PA, PB from P; angle APB = a → angle AOB = 180 − a; C on the major arc: ACB = (180 − a)/2
      const half = (180 - a) / 2; // angle AOP
      const P: Vec = [5 / Math.cos((half * Math.PI) / 180), 0];
      figure = {
        points: { O: [0, 0], A: on(half), B: on(-half), P, C: on(180) },
        circles: [{ centre: "O", radius: 5 }],
        segments: [{ from: "P", to: "A" }, { from: "P", to: "B" }, { from: "O", to: "A" }, { from: "O", to: "B" }, { from: "C", to: "A" }, { from: "C", to: "B" }],
        angles: [{ at: "P", from: "A", to: "B", text: `${a}°` }]
      };
      alt = `A circle with centre O. PA and PB are tangents from the point P outside the circle. C is on the far side of the circle, joined to A and B. Angle APB is marked ${a} degrees.`;
      stem = `\\(A\\), \\(B\\) and \\(C\\) are points on a circle with centre \\(O\\)\n\\(PA\\) and \\(PB\\) are tangents to the circle.\nAngle \\(APB = ${deg(a)}\\)`;
      parts.push(
        one("a", "(a)", "Find the size of angle \\(AOB\\)", 180 - a, ["M1 for angles \\(OAP = OBP = 90^{\\circ}\\) (tangent ⟂ radius)", `A1 for ${180 - a}`], `Angles \\(OAP\\) and \\(OBP\\) are \\(90^{\\circ}\\) (a tangent is perpendicular to the radius).\nThe angles of quadrilateral \\(OAPB\\) add up to \\(360^{\\circ}\\): \\(360 - 90 - 90 - ${a} = ${deg(180 - a)}\\)`, 2),
        one("b", "(b)", "Find the size of angle \\(ACB\\)", (180 - a) / 2, [`B1 for ${(180 - a) / 2} (ft their angle \\(AOB\\) halved)`], `The angle at the centre is twice the angle at the circumference: \\(${180 - a} \\div 2 = ${deg((180 - a) / 2)}\\)`, 1),
        one("c", "(c)", "Find the size of angle \\(PAB\\)", (180 - a) / 2, [`B1 for ${(180 - a) / 2} (\\(PA = PB\\), or the alternate segment theorem)`], `\\(PA = PB\\) (tangents from a point), so triangle \\(PAB\\) is isosceles: \\(\\frac{180 - ${a}}{2} = ${deg((180 - a) / 2)}\\)`, 1)
      );
    }
    return { stem, diagram: { svg: renderFigure(figure), alt }, parts };
  }
});
