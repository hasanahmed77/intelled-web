// Technology in accounting and the security of data (spec 1D, 1E).
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { explain, inOrder, matchUp, PEOPLE, pickOne, SHOPS, some, tickOne, type Pattern, type Point } from "./common";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });

// --- TE1: accounting software and spreadsheets --------------------------------------------------

/** [feature, the benefit it gives]: each benefit fits only its own feature. */
const FEATURES: Array<[string, string]> = [
  ["Formulas add up each column", "Fewer mistakes in arithmetic"],
  ["One entry updates every ledger account it affects", "The same transaction does not have to be typed twice"],
  ["Reports can be produced at any time", "The owner has up-to-date figures for making decisions"],
  ["Records are held on a computer, not in books", "Less storage space is needed in the office"],
  ["A search finds any transaction", "Old transactions are found in seconds"],
  ["Overdue customers are listed automatically", "Late payers can be chased sooner"],
  ["Several people can use the records at once", "Staff in different places can work on the accounts together"],
  ["Invoices are created from stored customer details", "Names and addresses do not have to be written out each time"]
];
const BENEFITS: Array<[string, string]> = [
  ["Calculations are done automatically, so there are fewer arithmetic errors", "This is a benefit of accounting software."],
  ["Financial statements can be produced quickly", "This is a benefit of accounting software."],
  ["Information can be searched and found quickly", "This is a benefit of accounting software."],
  ["Ledger accounts are updated as soon as a transaction is entered", "This is a benefit of accounting software."]
];
const DRAWBACKS: Array<[string, string]> = [
  ["The software and computers cost money to buy", "This is a drawback of accounting software."],
  ["Staff may need training to use it", "This is a drawback of accounting software."],
  ["Records may be lost if the system fails", "This is a drawback of accounting software."],
  ["Hackers may try to get at the records", "This is a drawback of accounting software."]
];
const MYTHS: Array<[string, string]> = [
  ["It is impossible to enter a wrong figure", "Software cannot tell that a wrong figure has been typed in."],
  ["No records of transactions need to be kept", "The business still has to record every transaction."],
  ["The business will always make a profit", "Software records the results; it does not decide them."],
  ["Source documents such as invoices are no longer needed", "Entries are still made from source documents."]
];

const SOFT_GOOD: Point[] = [
  P("speed", "Transactions are recorded, or statements produced, more quickly", [
    ["quick*|fast*|speed*|save* time|saves time|less time|time saving|instant*|automatic*", "record*|transaction*|statement*|report*|calculat*|enter*|entries|entry|post*|update*|prepar*|produc*|process*|bookkeeping|accounts"]
  ], [["slow*|takes longer|more time", "record*|transaction*|statement*|report*|calculat*|enter*|entries|post*|update*|prepar*|produc*"]]),
  P("accuracy", "Calculations are automatic, so there are fewer arithmetic errors", [
    ["fewer|less|reduce*|avoid*|lower risk of|prevent*|minimis*", "error*|mistake*"], ["calculat*|figure*|totals|arithmetic|result*", "accura*|automatic*|correct*"]
  ], [["more errors|more mistakes|less accura*|more likely to make"], ["no errors|no mistakes|error free|never", "error*|mistake*|wrong"]]),
  P("access", "Information can be found or shared easily", [
    ["easy|easier|easily|quick*|search*|share*|anywhere|remote*|several people|more than one person", "find|found|search*|access*|share*|locat*|retriev*|information|data|record*"]
  ], [["hard to find|harder to find|difficult to find|difficult to access|hackers"]]),
  P("storage", "Less storage space (or paper) is needed", [["less|no|save*|little|reduce*", "space|storage|paper|filing|books to store"]], [["more storage|more space|more paper"]]),
  P("current", "Up-to-date figures are available for decisions", [
    ["up to date|current|real time|latest|any time|at any moment", "figure*|information|data|report*|record*|account*|balance*|statement*|decision*"]
  ], [["out of date|not up to date"]])
];
const SOFT_BAD: Point[] = [
  P("cost", "The software, computers or updates cost money", [["cost*|expensive|price*|money|pay for|subscription*", "software|computer*|hardware|equipment|system*|buy*|purchas*|updat*|install*|set up|program*"]], [["cheap*|saves money|save money|costs less|lower cost*"]]),
  P("training", "Staff (or the owner) need training", [["train*|learn*|not know how|do not know how|lack of skill*|lacks skill*|unfamiliar|need skill*"]], [["no training|training is not needed|no need for training|without training"]]),
  P("failure", "Data may be lost if the system fails or there is a power cut", [
    ["fail*|crash*|power cut*|no electricity|break* down|breakdown*|corrupt*|malfunction*|virus*", "data|record*|lost|lose|information|work|access*|computer*|system*|software|hardware"]
  ], [["never crash*|cannot be lost|never lost|cannot fail"]]),
  P("security", "The records could be hacked or seen by unauthorised people", [["hack*|unauthorised|unauthorized|cyber*|stolen|theft|virus*|security risk*|leak*"]], [["cannot be hacked|safe from hack*|prevents hack*|no risk of hack*|more secure"]]),
  P("typing", "Wrong figures can still be typed in", [["type*|typing|enter*|input*|key*", "wrong*|error*|incorrect*|mistake*"]], [["no errors|cannot be entered wrongly|no mistakes|fewer errors|fewer mistakes"]])
];

export const te1 = ask((rng, d) => {
  const n = rng.pick(PEOPLE);
  const stem = `${n} owns ${rng.pick(SHOPS)} and keeps the accounting records by hand. ${n} is thinking of using ${rng.pick(["accounting software", "a spreadsheet", "accounting software on a laptop"])} instead.`;
  if (d === "easy") {
    const good = rng.pick(BENEFITS);
    const bad = rng.pick(DRAWBACKS);
    return {
      stem,
      parts: [
        pickOne("a", "", "Which is a benefit of the change?", good[0], [...some(rng, DRAWBACKS, 1), ...some(rng, MYTHS, 2)], `${good[0]}. The figures still have to be entered correctly, because software cannot tell when a wrong amount is typed.`),
        pickOne("b", "", "Which is a drawback of the change?", bad[0], [...some(rng, BENEFITS.filter((b) => b !== good), 3)], `${bad[0]}. The owner has to weigh this against the time saved.`)
      ]
    };
  }
  if (d === "medium") {
    const good = rng.bool();
    return {
      stem,
      parts: [
        explain("a", "", `State two ${good ? "benefits" : "drawbacks"} to ${n} of the change.`, good ? SOFT_GOOD : SOFT_BAD, 2,
          good ? "Say what is quicker or easier: 'it is faster' alone does not earn the mark." : "Think about the money, the people and what could go wrong with the records.")
      ]
    };
  }
  const three = some(rng, FEATURES, 4);
  const [point, q] = rng.pick<[Point, string]>([
    [SOFT_BAD[1], "The staff have never used a computer for the accounts. State what this means for the business if the change goes ahead."],
    [SOFT_BAD[2], "The shop often loses its electricity supply. State why this is a drawback of keeping the records on a computer."],
    [SOFT_BAD[4], `${n} says, 'With software there will be no errors in the books.' Explain why this is wrong.`],
    [SOFT_BAD[3], `The computer would be connected to the internet. State one risk to the records from this.`]
  ]);
  return {
    stem,
    parts: [
      matchUp("a", "", "Match each feature to the benefit it gives.", three, 4, "Each feature saves a different thing: arithmetic, typing, space, searching or waiting for figures."),
      explain("b", "", q, [point], 1, `${point.text}. Software does the arithmetic, but it depends on the people, the power and the figures it is given.`)
    ]
  };
});

// --- TE2: keeping data safe ---------------------------------------------------------------------

/** [risk, protection]: each protection answers one risk in the list. */
const RISKS: Array<[string, string]> = [
  ["The computer breaks down and its records are lost", "Backing up the records and keeping the copy somewhere else"],
  ["Someone in the office opens records they should not see", "Giving each user a password"],
  ["A virus is received with an email", "Up-to-date anti-virus software"],
  ["A hacker tries to get in through the internet", "A firewall"],
  ["Records are read while they are being sent to the accountant", "Encryption, which turns the data into a code"],
  ["The laptop is stolen from the shop at night", "Locking the equipment away"]
];
const GOOD_MEASURES = [
  "Changing passwords regularly", "Keeping a backup copy in another building", "Installing anti-virus software", "Logging out when leaving the computer",
  "Using a firewall", "Giving staff access only to the records they need", "Encrypting files before they are sent", "Locking the office at night"
];
const BAD_MEASURES = [
  "Writing the password on a note beside the screen", "Letting all the staff share one password", "Keeping the only backup on the same computer",
  "Opening attachments from unknown senders", "Turning off the firewall to save time", "Leaving the computer logged in at lunch", "Never updating the anti-virus software"
];
const SAFE = "Helps to keep data safe";
const UNSAFE = "Puts data at risk";
const SAFETY_NOTE = "Passwords and limited access keep people out, a firewall and anti-virus software keep hackers and viruses out, encryption hides what is sent, and a backup kept somewhere else replaces what is lost.";

const INCIDENTS: Array<{ text: string; risk: string; risks: Array<[string, string]>; fix: Point; note: string }> = [
  {
    text: "A water leak destroyed the only computer. All the customers' account balances were lost.",
    risk: "Loss of data",
    risks: [["Unauthorised access", "Nobody got into the records; they were destroyed."], ["Loss of confidentiality", "Nobody read the records; they were destroyed."], ["An error of principle", "This is a bookkeeping error, not a risk to data."]],
    fix: P("backup", "Keep a backup copy of the records somewhere else (or online)", [["back up*|backup*|backed up|back ups|copy|copies|cloud"]], [["same computer"], ["password", "only"]]),
    note: "Only a copy kept away from the computer would have saved the records. A password does not protect against water."
  },
  {
    text: "A member of staff looked at the wages of everyone else on the shared computer.",
    risk: "Unauthorised access to confidential data",
    risks: [["Loss of data", "Nothing was lost; it was read by someone who should not have seen it."], ["Hardware failure", "The computer was working."], ["A computer virus", "No virus was involved."]],
    fix: P("password", "Use passwords (or limit which records each person can open)", [["password*|log in|login*|passcode*|pin|fingerprint*|biometric*"], ["limit*|restrict*|control*|only authorised|only authorized", "access*|record*|file*|open|see"]], [["share the password|shared password|same password"]]),
    note: "Each person should have a password that opens only the records needed for the job."
  },
  {
    text: "An unknown sender's email attachment was opened, and a virus then deleted files.",
    risk: "Loss of data caused by a virus",
    risks: [["Theft of the computer", "The computer was not stolen."], ["Power failure", "The files were deleted by a virus."], ["A trial balance error", "This is a bookkeeping matter, not the risk here."]],
    fix: P("antivirus", "Use up-to-date anti-virus software (or do not open attachments from unknown senders)", [["anti virus|antivirus|virus protection|virus software|virus checker|anti malware|antimalware|malware protection"], ["not open*|never open*|avoid open*|dont open", "attachment*|email*|unknown*"]], [["turn off|turning off|uninstall*"]]),
    note: "Anti-virus software finds a virus before it does damage, but only if it is kept up to date."
  },
  {
    text: "Someone outside the business got in through the internet connection and copied customers' bank details.",
    risk: "Unauthorised access by a hacker",
    risks: [["Hardware failure", "The computer was working."], ["Power failure", "The details were copied by a hacker."], ["Loss of the backup copy", "Nothing says that a backup was lost."]],
    fix: P("firewall", "Use a firewall (or encrypt the data)", [["firewall*|fire wall*"], ["encrypt*"]], [["turn off|turning off|remove", "firewall"]]),
    note: "A firewall blocks connections that should not be made, and encryption makes any copied data unreadable."
  }
];

const METHODS: Point[] = [
  P("password", "Use passwords", [["password*|passcode*|pin number*|log in detail*|fingerprint*|biometric*|face recognition"]], [["share the password|shared password|same password|write the password|writing the password"]]),
  P("backup", "Make backup copies and keep them somewhere else", [["back up*|backup*|backed up|back ups|cloud"], ["copy|copies", "record*|data|file*|store*|keep"]], [["same computer"]]),
  P("antivirus", "Use anti-virus software", [["anti virus|antivirus|virus protection|virus software|anti malware|antimalware"]], [["turn off|remove|uninstall*"]]),
  P("firewall", "Use a firewall", [["firewall*|fire wall*"]], [["turn off|remove", "firewall"]]),
  P("encrypt", "Encrypt the data", [["encrypt*"]]),
  P("lock", "Keep the computers in a locked room or restrict who can use them", [["lock*|restrict*|limit*|only authorised|only authorized|cctv", "room|office|computer*|access*|door*|staff|people|equipment|users"]], [["unlock*"]])
];

export const te2 = ask((rng, d) => {
  const n = rng.pick(PEOPLE);
  const shop = rng.pick(SHOPS);
  if (d === "easy") {
    const rows = rng.shuffle([...some(rng, GOOD_MEASURES, 2).map((t): [string, string] => [t, SAFE]), ...some(rng, BAD_MEASURES, 2).map((t): [string, string] => [t, UNSAFE])]);
    return {
      stem: `${n} owns ${shop} and keeps the accounting records on a computer.`,
      parts: [tickOne("a", "", "Tick to show whether each action helps to keep the data safe or puts it at risk.", [SAFE, UNSAFE], rows, 3, SAFETY_NOTE)]
    };
  }
  if (d === "medium") {
    if (rng.bool(0.6)) {
      return { stem: `${n} owns ${shop} and keeps the accounting records on a computer.`, parts: [matchUp("a", "", "Match each risk to the protection that deals with it best.", some(rng, RISKS, 4), 4, SAFETY_NOTE)] };
    }
    return {
      stem: `${n} owns ${shop} and keeps the accounting records on a computer.`,
      parts: [explain("a", "", `State three ways in which ${n} could protect the data.`, METHODS, 3, `${SAFETY_NOTE} Two kinds of password count as one way.`)]
    };
  }
  const [x, y] = some(rng, INCIDENTS, 2);
  return {
    stem: `${n} owns ${shop} and keeps the accounting records on a computer.`,
    parts: [
      pickOne("a", "", `${x.text}\nWhich risk to data does this show?`, x.risk, x.risks, x.note),
      explain("b", "", "State how this could have been prevented, or the data saved.", [x.fix], 1, x.note),
      explain("c", "", `On another day, this happened:\n${y.text}\nState how this could have been prevented, or the data saved.`, [y.fix], 1, y.note)
    ]
  };
});

export { SOFT_GOOD, SOFT_BAD, METHODS, INCIDENTS };
