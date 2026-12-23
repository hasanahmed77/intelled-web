// Business organisations and stakeholders (spec 1A, 1B): sectors, sole traders and partnerships, stakeholders.
import type { QuestionPart } from "@/features/content/template";
import type { Difficulty } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { explain, inOrder, matchUp, PEOPLE, pickOne, SHOPS, some, tickOne, type Pattern, type Point } from "./common";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });

// --- BO1: public or private sector ------------------------------------------------------------

const PUBLIC = "Public sector";
const PRIVATE = "Private sector";
/** [organisation, sector, why] */
const ORGANISATIONS: Array<[string, string, string]> = [
  ["A state school run by the government", PUBLIC, "it is owned and paid for by the government"],
  ["A fire service paid for from taxes", PUBLIC, "it is paid for from taxes to serve the public"],
  ["A town council that collects rubbish", PUBLIC, "local government owns and runs it"],
  ["A public library run by the local council", PUBLIC, "local government owns and runs it"],
  ["A hospital owned by the government", PUBLIC, "the government owns it"],
  ["The armed forces of a country", PUBLIC, "the government runs them"],
  ["A railway owned by the state", PUBLIC, "the state owns it"],
  ["A hairdresser who works alone", PRIVATE, "a private individual owns it"],
  ["Two friends who own a café together", PRIVATE, "private individuals own it as a partnership"],
  ["A family business that sells furniture", PRIVATE, "private individuals own it"],
  ["A taxi driver who owns the taxi", PRIVATE, "a private individual owns it"],
  ["A partnership of three dentists", PRIVATE, "the partners own it"],
  ["A sole trader who repairs computers", PRIVATE, "a private individual owns it"],
  ["A shop owned by one person", PRIVATE, "a private individual owns it"]
];
/** Features: true for the public sector, the private sector. */
const FEATURES: Array<[string, string]> = [
  ["Owned by the government", PUBLIC],
  ["Mainly paid for from taxes", PUBLIC],
  ["Main aim is to provide a service to the public", PUBLIC],
  ["Answers to the government for how it spends money", PUBLIC],
  ["Owned by private individuals", PRIVATE],
  ["Main aim is to make a profit for its owners", PRIVATE],
  ["The owners put in the capital", PRIVATE],
  ["The owners may take drawings", PRIVATE],
  ["The owners bear any loss", PRIVATE]
];
const SECTOR_NOTE = "The public sector is owned and run by the government for the benefit of the public. The private sector is owned by individuals, such as sole traders and partners, who hope to make a profit.";

/** [feature, sole trader, partnership, public sector]: exactly one column fits each. */
const THREE_WAY: Array<[string, string]> = [
  ["One person owns the business", "Sole trader"],
  ["One owner takes all the profit", "Sole trader"],
  ["One owner makes every decision", "Sole trader"],
  ["One owner bears all the losses", "Sole trader"],
  ["Two or more owners share the profits", "Partnership"],
  ["Owners share the decisions and the work", "Partnership"],
  ["An agreement sets out how the owners share profits", "Partnership"],
  ["The owners may be jointly responsible for its debts", "Partnership"],
  ["Money comes mainly from taxes", "Public sector organisation"],
  ["It is owned by the government", "Public sector organisation"],
  ["Its main aim is to serve the public, not to make a profit", "Public sector organisation"]
];

function aimQuestion(rng: Rng): QuestionPart {
  return rng.pick([
    () =>
      pickOne("a", "", "What is the main aim of most public sector organisations?", "To provide a service to the public", [
        ["To make a profit for the owners", "Making a profit for owners is the usual aim of the private sector."],
        ["To give the owners more drawings", "Drawings are taken by the owners of private sector businesses."],
        ["To sell shares to the public", "'Public sector' means owned by the government, not sold to the public."]
      ], SECTOR_NOTE),
    () =>
      pickOne("a", "", "What is the main aim of most private sector businesses?", "To make a profit for the owners", [
        ["To provide free services to the public", "Services paid for by taxes come from the public sector."],
        ["To collect taxes for the government", "Collecting taxes is a job of the government."],
        ["To carry out the policies of the government", "That is the role of the public sector."]
      ], SECTOR_NOTE),
    () =>
      pickOne("a", "", "Who owns the organisations in the public sector?", "The government", [
        ["Members of the public who buy shares", "Businesses with shareholders are in the private sector."],
        ["Partners", "Partnerships are in the private sector."],
        ["Sole traders", "Sole traders are in the private sector."]
      ], SECTOR_NOTE),
    () =>
      pickOne("a", "", "Which type of organisation is in the public sector?", "One owned by the government", [
        ["One owned by a sole trader", "Sole traders are in the private sector."],
        ["One owned by two partners", "Partnerships are in the private sector."],
        ["One that is open to customers every day", "'Public sector' is about who owns it, not about being open to the public."]
      ], SECTOR_NOTE)
  ])();
}

export const bo1 = ask((rng, d) => {
  if (d === "easy") {
    const [org, sector, why] = rng.pick(ORGANISATIONS);
    const other = sector === PUBLIC ? PRIVATE : PUBLIC;
    const rest = some(rng, ORGANISATIONS.filter((o) => o[1] === other), 3);
    const which = sector === PUBLIC ? "public" : "private";
    return {
      stem: "",
      parts: [
        aimQuestion(rng),
        pickOne("b", "", `Which of these is in the ${which} sector?`, org, rest.map(([o, , w]) => [o, `This is in the ${which === "public" ? "private" : "public"} sector: ${w}.`]), `${org} is in the ${which} sector, because ${why}.`)
      ]
    };
  }
  if (d === "medium") {
    const pub = some(rng, FEATURES.filter((f) => f[1] === PUBLIC), 2);
    const priv = some(rng, FEATURES.filter((f) => f[1] === PRIVATE), 2);
    return { stem: "", parts: [tickOne("a", "", "Tick to show the sector each feature belongs to.", [PUBLIC, PRIVATE], rng.shuffle([...pub, ...priv]), 3, SECTOR_NOTE)] };
  }
  const rows = ["Sole trader", "Partnership", "Public sector organisation"].flatMap((c, i) => some(rng, THREE_WAY.filter((f) => f[1] === c), i === 1 ? 2 : 2 - (i === 2 ? 1 : 0)));
  return {
    stem: "",
    parts: [
      tickOne("a", "", "Tick to show the type of organisation each feature describes.", ["Sole trader", "Partnership", "Public sector organisation"], rng.shuffle(rows), 4,
        "A sole trader has one owner, who takes all the profit and bears all the losses. Partners share the profits, the decisions and the risk. A public sector organisation is owned by the government and mainly paid for from taxes.")
    ]
  };
});

// --- BO2: sole trader or partnership ----------------------------------------------------------

type Claim = [text: string, feedback: string];
const SOLE_GOOD: Claim[] = [
  ["The owner keeps all the profit", "This is an advantage of being a sole trader."],
  ["The owner can make decisions quickly without asking anyone", "This is an advantage of being a sole trader."],
  ["The owner has full control of the business", "This is an advantage of being a sole trader."]
];
const SOLE_BAD: Claim[] = [
  ["The owner bears all the losses alone", "This is a disadvantage of being a sole trader."],
  ["The capital is limited to what one owner can raise", "This is a disadvantage of being a sole trader."],
  ["There is no partner to run the business when the owner is ill", "This is a disadvantage of being a sole trader."]
];
const PARTNER_GOOD: Claim[] = [
  ["More capital can be raised by the owners", "This is an advantage of a partnership."],
  ["The owners can share the work and the decisions", "This is an advantage of a partnership."],
  ["The owners can bring different skills", "This is an advantage of a partnership."],
  ["Any losses are shared between the owners", "This is an advantage of a partnership."]
];
const PARTNER_BAD: Claim[] = [
  ["The profit has to be shared", "This is a disadvantage of a partnership."],
  ["The owners may disagree", "This is a disadvantage of a partnership."],
  ["Decisions may take longer because the owners must agree", "This is a disadvantage of a partnership."],
  ["One owner may have to pay for mistakes made by another", "This is a disadvantage of a partnership."]
];

const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });

const SOLE_ADVANTAGES: Point[] = [
  P("profit", "The owner keeps all the profit", [
    ["keep all|keeps all|keep the whole|keeps the whole|takes all|take all|gets all|get all|receives all|receive all|all of the|all the|no need to share|not have to share|not share|not shared|doesnt share|dont share|entitled to all", "profit*"]
  ], [["shares the profit|share the profit|profit is shared|profits are shared|shares profit"]]),
  P("decisions", "The owner can make decisions alone and quickly", [
    ["alone|on their own|on his own|on her own|own decision*|by themselves|themselves|quick*|fast*|without consult*|without ask*|not consult|no need to consult|not have to consult|no one to consult|independent*", "decision*|decide*"]
  ], [["slow*|longer|delay*", "decision*|decide*"]]),
  P("control", "The owner has full control of the business", [["full|complete|total|all the|sole|whole", "control"], ["own boss"]], [["less control|lose* control|share* control|no control"]]),
  P("simple", "It is easy to set up", [["easy|easier|simple|simpler|cheap*|few formalities|less paperwork", "set up|setting up|start|start up|form|establish"]], [["difficult|hard|harder|expensive", "set up|setting up|start|start up|form|establish"]])
];
const SOLE_DRAWBACKS: Point[] = [
  P("losses", "The owner bears all the losses alone", [
    ["all the loss*|all loss*|any loss*|all of the loss*|bear* the loss*|suffer* the loss*|full loss*|losses alone|loss* are not shared|loss* is not shared|no one to share the loss*|nobody to share the loss*|cannot share loss*"]
  ], [["loss* are shared|loss* is shared|share* the loss*"]]),
  P("capital", "Only a limited amount of capital can be raised", [
    ["limited|less|little|small|smaller|difficult|hard|harder|lack of|not enough|only one person to provide|only their own", "capital|finance|funds|money to invest|money to start|investment"]
  ], [["more capital|more finance|more funds|greater capital"]]),
  P("skills", "There is only one person's skills and ideas to use", [["only one|one person|one owner|limited|lack of|fewer|no one to share|nobody to share", "skill*|idea*|expertise|experience|knowledge"]], [["more skill*|more idea*|wider range"]]),
  P("absence", "There is no one to run the business when the owner is ill or away", [
    ["ill|illness|sick*|holiday*|away|absent|absence", "business|no one|nobody|close*|shut*|stop*|run"]
  ], [["partner can take over|partner covers|someone else can run"]]),
  P("workload", "The owner has a heavy workload with no one to share it", [["workload|work|long hours|responsib*", "heavy|all the|no one to share|nobody to share|not shared|long hours|alone|too much|stress*"]], [["work is shared|share the work|shares the work"]])
];
const PARTNER_ADVANTAGES: Point[] = [
  P("capital", "More capital can be raised", [["more|extra|additional|greater|larger|increase* the|bigger", "capital|finance|funds|equity|money to invest|investment"]], [["less capital|less finance|limited capital|fewer funds"]]),
  P("work", "The work can be shared", [["work|workload|responsibilit*|duties|tasks", "share*|sharing|split|divided"]], [["work cannot be shared|no one to share"]]),
  P("skills", "The partners bring different skills and ideas", [["different|more|wider|variety|range|new|combine*|extra|share*|other", "skill*|idea*|expertise|experience|knowledge|special*"]], [["fewer skill*|less skill*|same skill*"]]),
  P("losses", "Any losses are shared", [["loss*|risk*", "share*|sharing|split|divided|spread"]], [["loss* are not shared|bear* all the loss*"]]),
  P("cover", "Another partner can run the business when one is ill or away", [
    ["ill|illness|sick*|holiday*|away|absent|absence", "other|another|partner|cover*|still run|continue*|take over"]
  ], [["no one to run|nobody to run|has to close"]])
];
const PARTNER_DRAWBACKS: Point[] = [
  P("profit", "The profit has to be shared", [["profit*", "share*|sharing|split|divided"]], [["profit* are not shared|keep* all the profit*|keeps all profit*"]]),
  P("disagree", "The partners may disagree", [["disagree*|argu*|conflict*|dispute*|fall out|different opinions"]], [["fewer|less|no", "disagree*|argu*|conflict*|dispute*"]]),
  P("slow", "Decisions may take longer, because all the partners need to agree", [
    ["decision*|decid*", "slow*|longer|delay*|time consuming|consult*|more time"]
  ], [["quicker decision*|faster decision*|quick decision*|decisions are quick*|decisions are fast*"]]),
  P("liable", "A partner may be responsible for debts caused by another partner", [
    ["responsib*|liable|liability|pay for|suffer*|affected by", "other partner*|another partner*|each other*|mistake* of|debts of the partnership|others mistake*|partners mistake*"]
  ], [["not liable|not responsible"]]),
  P("control", "Each owner has less control", [["less control|lose* control|share* control|loss of control|not have full control|no longer have full control"]], [["more control|full control of|complete control"]])
];

/** Two sentences about the owner, then the choice being made. */
function scenario(rng: Rng) {
  const [a, b] = some(rng, PEOPLE, 2);
  return { a, b, shop: rng.pick(SHOPS) };
}

export const bo2 = ask((rng, d) => {
  const s = scenario(rng);
  if (d === "easy") {
    const sets = [
      { q: `${s.a} is going to open ${s.shop} as a sole trader. Which is an advantage of this?`, right: SOLE_GOOD, wrong: [SOLE_BAD, PARTNER_GOOD, PARTNER_BAD] },
      { q: `${s.a} and ${s.b} are going to open ${s.shop} as partners. Which is an advantage of a partnership?`, right: PARTNER_GOOD, wrong: [PARTNER_BAD, SOLE_BAD, SOLE_GOOD] },
      { q: `${s.a} is a sole trader who owns ${s.shop}. Which is a disadvantage of being a sole trader?`, right: SOLE_BAD, wrong: [SOLE_GOOD, PARTNER_BAD, PARTNER_GOOD] },
      { q: `${s.a} and ${s.b} are partners who own ${s.shop}. Which is a disadvantage of a partnership?`, right: PARTNER_BAD, wrong: [PARTNER_GOOD, SOLE_GOOD, SOLE_BAD] }
    ];
    const [x, y] = some(rng, sets, 2);
    const part = (id: string, q: (typeof sets)[number], stem: string) => {
      const right = rng.pick(q.right);
      return pickOne(id, "", stem, right[0], q.wrong.map((w) => rng.pick(w)), `${right[0]}. A sole trader has one owner, who takes all the profit, all the decisions and all the risk; partners share them.`);
    };
    return { stem: "", parts: [part("a", x, x.q), part("b", y, y.q)] };
  }
  if (d === "medium") {
    const sets: Array<[string, Point[], string]> = [
      [`${s.a} owns ${s.shop} as a sole trader. State two advantages to ${s.a} of being a sole trader rather than having a partner.`, SOLE_ADVANTAGES, "A sole trader does not share the profit or the decisions with anyone."],
      [`${s.a} owns ${s.shop} as a sole trader. State two disadvantages to ${s.a} of being a sole trader rather than having a partner.`, SOLE_DRAWBACKS, "A sole trader has no one to share the losses, the work or the cost of starting up."],
      [`${s.a} is a sole trader who owns ${s.shop}. ${s.b} has offered to become a partner. State two advantages to ${s.a} of forming a partnership.`, PARTNER_ADVANTAGES, "A new partner brings capital, skills and another pair of hands, and takes a share of any loss."],
      [`${s.a} is a sole trader who owns ${s.shop}. ${s.b} has offered to become a partner. State two disadvantages to ${s.a} of forming a partnership.`, PARTNER_DRAWBACKS, "The profit, the decisions and the control all have to be shared with a partner."]
    ];
    const [stem, points, note] = rng.pick(sets);
    return { stem: "", parts: [explain("a", "", stem, points, 2, `${note} Give two different points: the same point in other words earns one mark.`)] };
  }
  const help = rng.pick<[string, string, string]>([
    ["needs $20,000 for a second shop and cannot borrow it", "More capital can be raised by the owners", "A new partner brings capital, so the second shop can be paid for without a loan."],
    ["is good at selling but finds bookkeeping difficult", "The owners can bring different skills", "A partner with bookkeeping skills covers what the owner finds difficult."],
    ["has to close the shop on days when there is a family matter to deal with", "The owners can share the work and the decisions", "With a partner to share the work, the shop can stay open when one owner is away."],
    ["is worried about bearing all of any loss", "Any losses are shared between the owners", "Partners share losses as well as profits."]
  ]);
  const hurt = rng.pick<[string, Point[]]>([
    [`State two ways in which ${s.a} could be worse off after forming the partnership.`, PARTNER_DRAWBACKS],
    [`State two reasons why ${s.a} might decide to stay a sole trader.`, SOLE_ADVANTAGES]
  ]);
  return {
    stem: `${s.a} is a sole trader who owns ${s.shop}. ${s.a} ${help[0]}. ${s.b} has offered to become a partner.`,
    parts: [
      pickOne("a", "", `Which feature of a partnership would help ${s.a} most with this problem?`, help[1],
        PARTNER_GOOD.filter(([t]) => t !== help[1]).map(([t]) => [t, "This is an advantage of a partnership, but it does not solve this problem."]), help[2]),
      explain("b", "", hurt[0], hurt[1], 2, "As a sole trader the owner keeps all the profit and makes the decisions alone. A partner takes a share of both.")
    ]
  };
});

// --- BO3: stakeholders ------------------------------------------------------------------------

const INTERNAL = ["Owner", "Manager", "Employee"];
const EXTERNAL = ["Lender, such as a bank", "Trade payable (supplier)", "Customer", "Government", "Potential investor", "Competitor"];
/** Each stakeholder's main interest, one that fits nobody else in the list. */
const INTEREST: Array<[string, string]> = [
  ["Owner", "The profit made on the money invested in the business"],
  ["Employee", "Whether their jobs and wages are safe"],
  ["Lender, such as a bank", "Whether a loan and its interest will be repaid"],
  ["Trade payable (supplier)", "Whether goods sold on credit will be paid for on time"],
  ["Government", "Whether the right amount of tax is being paid"],
  ["Customer", "Whether the business will go on supplying goods"],
  ["Potential investor", "Whether to put money into the business in future"],
  ["Manager", "Whether the departments they run are meeting their targets"]
];
const INTEREST_NOTE = "Internal stakeholders are inside the business: owners, managers and employees. External stakeholders are outside it, such as lenders, suppliers, customers and the government. Each reads the financial statements for a different reason.";

export type Reader = { who: string; ask: string; points: Point[]; figure: string; wrong: Claim[]; note: string };
const READERS: Reader[] = [
  {
    who: "a bank that has been asked for a loan",
    ask: "Explain why the bank would want to see the financial statements.",
    points: [
      P("repay", "To see whether the business can repay the loan", [["repay*|pay back|paid back|pay the loan|pays back|repaid|pay it back", "loan|bank|money|amount|borrow*|debt"]], [["cannot tell"]]),
      P("interest", "To see whether the business can pay the interest", [["interest", "pay*|afford|meet|cover*"]], [["interest received by the business|receive interest from the bank"]]),
      P("security", "To see whether there are non-current assets to use as security for the loan", [["security|collateral"]])
    ],
    figure: "The carrying value of non-current assets, which could be security for the loan",
    wrong: [
      ["The discount received from suppliers", "Discount received tells the bank little about security for its loan."],
      ["The carriage paid on goods sold", "Carriage outwards is a small expense; it gives no security."],
      ["The number of customers", "This is not a figure in the financial statements."]
    ],
    note: "A bank wants its loan and interest paid on time, and something to sell if they are not."
  },
  {
    who: "a new supplier who has been asked to sell goods on credit",
    ask: "Explain why the supplier would want to see the financial statements.",
    points: [
      P("pay", "To see whether the business can pay for the goods on time", [
        ["pay*|paid|settle*", "on time|goods|debt*|supplier*|owe*|owed|credit|back|amount*"]
      ], [["whether the supplier can pay|supplier can pay"]]),
      P("credit", "To decide whether to give credit and how much", [["give|allow|offer|grant|how much|whether to sell|decide*|extend|limit", "credit"]])
    ],
    figure: "Current assets compared with current liabilities, which shows whether it can pay its short-term debts",
    wrong: [
      ["The depreciation charge for the year", "Depreciation is not paid in cash, so it says little about paying suppliers on time."],
      ["The owner's opening equity", "Opening equity does not show whether debts can be paid soon."],
      ["The original cost of the buildings", "The cost of buildings does not show whether debts can be paid soon."]
    ],
    note: "A supplier who sells on credit is waiting for money, so liquidity matters most."
  },
  {
    who: "an employee",
    ask: "Explain why the employee would be interested in the financial statements.",
    points: [
      P("job", "To see whether their job is safe", [["job*|employment|redundan*|position", "safe|secur*|keep|lose|losing|continu*|future|risk"], ["job security"]]),
      P("wages", "To see whether the business can pay their wages or afford a pay rise", [["wage*|salar*|pay rise|pay|bonus*", "afford|able|can|increase*|rise|paid|higher"]])
    ],
    figure: "The profit for the year, which shows whether the business is doing well enough to continue",
    wrong: [
      ["The discount allowed to customers", "Discount allowed is one small expense; it does not show how secure the jobs are."],
      ["The cost of the owner's car", "This does not show how the business is doing."],
      ["The owner's drawings for the first month", "Drawings are not a measure of how well the business is doing."]
    ],
    note: "Employees depend on the business for their jobs and their pay."
  },
  {
    who: "a person thinking of investing in the business as a partner",
    ask: "Explain why this person would want to see the financial statements.",
    points: [
      P("return", "To see whether the business makes enough profit to give a good return", [["profit*|return|earn*", "make*|good|enough|high*|worth|receive*|get|share|invest*|making|on their"]], [["low return|poor return"]]),
      P("risk", "To judge how risky it would be to invest", [["risk*|safe|lose their money|lose money", "invest*|money|business|it"]])
    ],
    figure: "The profit for the year compared with the capital employed, which shows the return on money invested",
    wrong: [
      ["The balance of petty cash", "Petty cash is far too small to show the return on an investment."],
      ["The number of employees", "This is not a figure in the financial statements."],
      ["The carriage paid on goods bought", "One small cost does not show the return on an investment."]
    ],
    note: "An investor compares the return with what the money could earn elsewhere, and with the risk."
  }
];

export const bo3 = ask((rng, d) => {
  if (d === "easy") {
    const internal = rng.bool();
    const right = rng.pick(internal ? INTERNAL : EXTERNAL);
    const wrong = some(rng, internal ? EXTERNAL : INTERNAL, 3);
    const [who, why] = rng.pick(INTEREST);
    const others = some(rng, INTEREST.filter(([w]) => w !== who), 3);
    return {
      stem: "",
      parts: [
        pickOne("a", "", `Which is an ${internal ? "internal" : "external"} stakeholder of a business?`, right,
          wrong.map((w) => [w, internal ? "This stakeholder is outside the business, so it is external." : "This stakeholder is inside the business, so it is internal."]), INTEREST_NOTE),
        pickOne("b", "", `Which stakeholder reads the financial statements mainly to find this out?\n${why}`, who, others.map(([w, i]) => [w, `This stakeholder mainly wants to know: ${i[0].toLowerCase()}${i.slice(1)}.`]), INTEREST_NOTE)
      ]
    };
  }
  if (d === "medium") {
    const pairs = some(rng, INTEREST, 4);
    return { stem: "", parts: [matchUp("a", "", "Match each stakeholder to what they mainly want to find out from the financial statements.", pairs, 4, INTEREST_NOTE)] };
  }
  const r = rng.pick(READERS);
  const owner = rng.pick(PEOPLE);
  const marks = r.points.length >= 3 ? 2 : 1;
  return {
    stem: `${owner} owns ${rng.pick(SHOPS)}. The financial statements have been requested by ${r.who}.`,
    parts: [
      explain("a", "", r.ask, r.points, marks, r.note),
      pickOne("b", "", "Which information in the financial statements would be most useful to them?", r.figure, r.wrong, r.note)
    ]
  };
});
export { PARTNER_ADVANTAGES, PARTNER_DRAWBACKS, READERS, SOLE_ADVANTAGES, SOLE_DRAWBACKS };
