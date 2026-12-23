// Professional ethics (spec 1F, 1G): the five principles, applying them, and the public interest.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { explain, inOrder, matchUp, nameIt, PEOPLE, pickOne, some, tickOne, type Pattern, type Point } from "./common";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });

type Principle = "integrity" | "objectivity" | "competence" | "confidentiality" | "behaviour";
const NAME: Record<Principle, string> = {
  integrity: "Integrity",
  objectivity: "Objectivity",
  competence: "Professional competence and due care",
  confidentiality: "Confidentiality",
  behaviour: "Professional behaviour"
};
const ACCEPT: Record<Principle, string[]> = {
  integrity: ["Integrity", "principle of integrity"],
  objectivity: ["Objectivity", "objective", "principle of objectivity"],
  competence: ["Professional competence and due care", "professional competence & due care", "professional competence", "competence and due care", "competence", "due care", "professional competency and due care", "professional competency"],
  confidentiality: ["Confidentiality", "confidential", "principle of confidentiality"],
  behaviour: ["Professional behaviour", "professional behavior", "professional conduct", "behaviour", "behavior"]
};
const MEANS: Record<Principle, string> = {
  integrity: "Integrity: being straightforward and honest.",
  objectivity: "Objectivity: not letting bias, a conflict of interest or the influence of others change a judgement.",
  competence: "Professional competence and due care: keeping skills up to date and working carefully.",
  confidentiality: "Confidentiality: not sharing information about a client or business without permission, unless the law requires it.",
  behaviour: "Professional behaviour: obeying laws and rules, and doing nothing that would bring the profession into disrepute."
};
const ALL = Object.keys(NAME) as Principle[];

const DESCRIBED: Array<[Principle, string]> = [
  ["integrity", "Being straightforward and honest in all work"],
  ["integrity", "Never signing a statement known to be untrue"],
  ["integrity", "Telling the truth, even when it is not what the client wants to hear"],
  ["objectivity", "Not letting friendship affect a judgement"],
  ["objectivity", "Refusing to be influenced by gifts or pressure"],
  ["objectivity", "Avoiding work where there is a conflict of interest"],
  ["competence", "Keeping knowledge of accounting rules up to date"],
  ["competence", "Working carefully, and only on tasks one is trained for"],
  ["competence", "Taking regular training to keep skills current"],
  ["confidentiality", "Not telling others about a client's results"],
  ["confidentiality", "Keeping information learned at work private"],
  ["confidentiality", "Not using a client's private information for personal gain"],
  ["behaviour", "Obeying the laws and rules that apply to accountants"],
  ["behaviour", "Doing nothing that would damage the good name of accountants"],
  ["behaviour", "Treating clients and staff with courtesy and respect"]
];

/** Something an accountant did or is asked to do: {n}. The principle broken, and what to do instead. */
type Case = { p: Principle; text: string; right: string; wrong: Array<[string, string]> };
const CASES: Case[] = [
  {
    p: "integrity",
    text: "{n} is asked by a client to leave some expenses out of the accounts, so that a bank will think the profit is higher.",
    right: "Refuse, and explain that all the expenses must be recorded",
    wrong: [
      ["Do it, because the client pays the fee", "Being paid does not make a false statement honest."],
      ["Do it, but only for this year", "It is dishonest in any year."],
      ["Leave out only half of the expenses", "The accounts would still be false."]
    ]
  },
  {
    p: "integrity",
    text: "{n} finds that a report already sent to a client contains a large mistake made by {n}.",
    right: "Tell the client and correct the report",
    wrong: [
      ["Say nothing unless the client asks", "Hiding a known mistake is not honest."],
      ["Blame another member of staff", "That is dishonest and unfair."],
      ["Change the client's records to match the report", "That makes the records false."]
    ]
  },
  {
    p: "objectivity",
    text: "{n} is asked to check the accounts of a business owned by {n}'s cousin.",
    right: "Explain the conflict of interest and let someone else do the check",
    wrong: [
      ["Do the work and give the cousin a good report", "The report would be biased."],
      ["Do the work but tell nobody about the family link", "The conflict of interest would be hidden."],
      ["Do the work for free", "Working for free does not remove the bias."]
    ]
  },
  {
    p: "objectivity",
    text: "A client offers {n} an expensive holiday just before {n} reports on the client's accounts.",
    right: "Refuse the holiday, and report on the accounts fairly",
    wrong: [
      ["Accept it and write a good report", "The gift would have influenced the judgement."],
      ["Accept it but keep it secret", "The gift could still influence the judgement."],
      ["Ask for a different gift", "Any large gift could influence the judgement."]
    ]
  },
  {
    p: "competence",
    text: "{n} has not kept up with recent changes in the rules, but is asked to prepare a set of accounts that depends on them.",
    right: "Learn the new rules first, or pass the work to someone who knows them",
    wrong: [
      ["Prepare the accounts using the old rules", "The accounts would be wrong."],
      ["Guess what the new rules say", "That is not working with due care."],
      ["Prepare the accounts and say nothing", "The client would be relying on work {n} is not able to do properly."]
    ]
  },
  {
    p: "competence",
    text: "{n} is in a hurry and is about to send accounts to a client without checking them.",
    right: "Check the accounts before sending them",
    wrong: [
      ["Send them and hope that they are right", "That is not working with due care."],
      ["Send them and let the client find any errors", "Checking is the accountant's job."],
      ["Send only the pages that look right", "The client would be missing information."]
    ]
  },
  {
    p: "confidentiality",
    text: "A friend of {n} asks how much profit one of {n}'s clients made last year.",
    right: "Refuse to give any information about the client",
    wrong: [
      ["Tell the friend, but ask for it to be kept secret", "The information has still been shared without permission."],
      ["Tell the friend only the rough amount", "Any figure is still private information."],
      ["Tell the friend, because the two do not work together", "Private information cannot be shared with anyone without permission."]
    ]
  },
  {
    p: "confidentiality",
    text: "{n} is about to talk about a client's debts with a colleague on a crowded bus.",
    right: "Wait, and talk about it in private at the office",
    wrong: [
      ["Talk about it, but quietly", "Other passengers could still hear."],
      ["Talk about it, because the colleague works for the same firm", "The other passengers do not."],
      ["Talk about it, but leave out the smaller debts", "Private information would still be heard by others."]
    ]
  },
  {
    p: "behaviour",
    text: "{n} knows that a new law applies to a client's business, but following it would take a lot of time.",
    right: "Follow the law",
    wrong: [
      ["Ignore the law until someone notices", "Accountants must obey the laws that apply to them."],
      ["Follow only the parts that are quick", "The whole law must be followed."],
      ["Ask the client to choose whether to follow it", "Obeying the law is not a choice."]
    ]
  },
  {
    p: "behaviour",
    text: "{n} wants to win clients with an advertisement making false claims about other accountants.",
    right: "Advertise honestly, without insulting other accountants",
    wrong: [
      ["Use the advertisement, but only online", "False claims would damage the profession wherever they appear."],
      ["Use the advertisement for one week", "Even one week would bring the profession into disrepute."],
      ["Ask a friend to publish it instead", "The claims would still be false."]
    ]
  }
];

const others = (rng: Rng, p: Principle, how = 3): Array<[string, string]> => some(rng, ALL.filter((x) => x !== p), how).map((x) => [NAME[x], MEANS[x]]);
const R = ["i", "ii", "iii"];

export const pe1 = ask((rng, d) => {
  if (d === "easy") {
    const [p1, t1] = rng.pick(DESCRIBED);
    const [p2, t2] = rng.pick(DESCRIBED.filter(([p]) => p !== p1));
    return {
      stem: "",
      parts: [
        pickOne("a", "", `Which principle of professional ethics is this?\n${t1}`, NAME[p1], others(rng, p1), MEANS[p1]),
        pickOne("b", "", `Which principle of professional ethics is this?\n${t2}`, NAME[p2], others(rng, p2), MEANS[p2])
      ]
    };
  }
  if (d === "medium") {
    const four = some(rng, ALL, 4).map((p): [string, string] => [rng.pick(DESCRIBED.filter(([x]) => x === p))[1], NAME[p]]);
    const left = ALL.filter((p) => !four.some(([, r]) => r === NAME[p])).map((p) => NAME[p]);
    return { stem: "", parts: [matchUp("a", "", "Match each description to the principle of professional ethics.", four, 4, ALL.map((p) => MEANS[p]).join("\n"), left)] };
  }
  const cases = some(rng, ALL, 3).map((p) => rng.pick(CASES.filter((c) => c.p === p)));
  const people = some(rng, PEOPLE, 3);
  return {
    stem: `These three accountants each have a decision to make.\n${cases.map((c, i) => `(${R[i]}) ${c.text.replaceAll("{n}", people[i])}`).join("\n")}`,
    parts: [
      nameIt("a", "Name the principle of professional ethics most at risk in each case.", cases.map((c, i) => ({ id: R[i], label: `(${R[i]})`, accept: ACCEPT[c.p] })), cases.map((c) => MEANS[c.p]).join("\n"))
    ]
  };
});

// --- PE2 ----------------------------------------------------------------------------------------

const KEEPS = "Keeps to the principles";
const BREAKS = "Breaks a principle";
const ACTIONS: Array<[string, string, Principle]> = [
  ["Refusing to sign accounts known to be false", KEEPS, "integrity"],
  ["Telling a client about a mistake in work already done", KEEPS, "integrity"],
  ["Turning down work for a close relative's business", KEEPS, "objectivity"],
  ["Going on a course about new accounting rules", KEEPS, "competence"],
  ["Refusing to tell a friend about a client's profit", KEEPS, "confidentiality"],
  ["Reporting to the authorities when the law requires it", KEEPS, "behaviour"],
  ["Leaving out an expense because the client asked", BREAKS, "integrity"],
  ["Giving a better report after receiving a gift", BREAKS, "objectivity"],
  ["Doing work one has not been trained for, without help", BREAKS, "competence"],
  ["Posting a client's sales figures online", BREAKS, "confidentiality"],
  ["Ignoring a law that is inconvenient", BREAKS, "behaviour"],
  ["Using a client's secret plans to make money", BREAKS, "confidentiality"]
];

const PUBLIC_INTEREST: Point[] = [
  P("rely", "Many people, not only the client, rely on the financial statements to make decisions", [
    ["rely*|relies|depend*|trust*|use the financial statements|use the accounts|use the information|base* their decision*", "people|public|investor*|lender*|bank*|stakeholder*|others|employee*|supplier*|government|users|everyone"]
  ], [["only the client relies|only the client uses|only the client"]]),
  P("trust", "People must be able to trust accountants and their work", [
    ["trust*|confidence|faith|believe|reputation", "accountant*|profession|accounts|statements|work|accounting"]
  ], [["lose trust in the client|only the client"]]),
  P("harm", "People could lose money, or be harmed, if the information were false or misleading", [
    ["lose money|lose their money|harm*|losses|suffer*|mislead*|misled|wrong decision*|bad decision*|poor decision*|cheated", "false|people|public|investor*|others|stakeholder*|wrong|decision*|statement*|information|lender*|employee*"]
  ])
];
const PUBLIC_NOTE = "The public interest is the good of everyone who may be affected by an accountant's work: investors, lenders, employees, suppliers, customers and the government. It comes before what one client wants.";

export const pe2 = ask((rng, d) => {
  const n = rng.pick(PEOPLE);
  if (d === "easy") {
    const c = rng.pick(CASES);
    return {
      stem: `${n} is an accountant. ${c.text.replaceAll("{n}", n)}`,
      parts: [
        pickOne("a", "", "Which principle of professional ethics is most at risk?", NAME[c.p], others(rng, c.p), MEANS[c.p]),
        pickOne("b", "", `What should ${n} do?`, c.right, c.wrong.map(([t, f]) => [t, f.replaceAll("{n}", n)]), `${c.right}. ${MEANS[c.p]}`)
      ]
    };
  }
  if (d === "medium") {
    const rows = rng.shuffle([...some(rng, ACTIONS.filter((a) => a[1] === KEEPS), 2), ...some(rng, ACTIONS.filter((a) => a[1] === BREAKS), 2)]);
    return {
      stem: "",
      parts: [
        tickOne("a", "", "Tick to show whether each action by an accountant keeps to the principles of professional ethics or breaks one.", [KEEPS, BREAKS], rows.map(([t, c]): [string, string] => [t, c]), 3,
          [...new Set(rows.map((r) => r[2]))].map((p) => MEANS[p]).join("\n")),
        rng.bool()
          ? pickOne("b", "", "What does it mean for an accountant to act in the public interest?", "Thinking of everyone who may be affected by the work, not only the client", [
              ["Doing whatever the client asks", "That is the client's interest. The public interest is wider."],
              ["Making every client's accounts public", "That would break confidentiality."],
              ["Working only for the government", "Accountants in every kind of business must act in the public interest."]
            ], PUBLIC_NOTE)
          : pickOne("b", "", "A client's wishes and the public interest are in conflict. Which should an accountant put first?", "The public interest", [
              ["The client's wishes, because the client pays", "Paying a fee does not come before the good of everyone who relies on the accounts."],
              ["The accountant's own interests", "An accountant's own gain must not affect the work."],
              ["Whichever takes less time", "The time needed is not a reason to mislead people."]
            ], PUBLIC_NOTE)
      ]
    };
  }
  const c = rng.pick(CASES);
  return {
    stem: `${n} is an accountant. ${c.text.replaceAll("{n}", n)}`,
    parts: [
      nameIt("a", "Name the principle of professional ethics most at risk.", [{ id: "p", label: "Principle:", accept: ACCEPT[c.p] }], MEANS[c.p]),
      pickOne("b", "", `What should ${n} do?`, c.right, c.wrong.map(([t, f]) => [t, f.replaceAll("{n}", n)]), `${c.right}. ${MEANS[c.p]}`),
      explain("c", "", "Explain why it is important for accountants to act in the public interest.", PUBLIC_INTEREST, 2, PUBLIC_NOTE)
    ]
  };
});

export { PUBLIC_INTEREST };
