// Manufacturing accounts (spec 4N, 4O): the three kinds of inventory, prime cost, production cost and the trading section.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { LayoutOwn } from "@/features/marking/types";
import type { Rng } from "@/shared/lib/rng";
import { day, inOrder, money, PEOPLE, pickOne, some, step, tickOne, work, yearEnd, yearStart, type Pattern } from "./common";
import { A, follow, from, named, near, printed } from "./final";
import { statement, type Block, type Line } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });

const RAW = "Raw materials";
const WIP = "Work in progress";
const DONE = "Finished goods";
/** What a factory makes, with items for each kind of inventory. */
const FACTORIES: Array<{ makes: string; raw: string[]; wip: string[]; done: string[] }> = [
  { makes: "wooden tables", raw: ["Planks of wood", "Boxes of screws", "Tins of varnish"], wip: ["Tables with no legs fitted yet", "Table tops waiting to be varnished"], done: ["Tables ready to be sold", "Tables packed for a customer"] },
  { makes: "cotton shirts", raw: ["Rolls of cotton cloth", "Boxes of buttons", "Reels of thread"], wip: ["Shirts with no sleeves yet", "Shirts waiting for buttons"], done: ["Shirts packed for sale", "Ironed shirts in the store"] },
  { makes: "bicycles", raw: ["Steel tubes for frames", "Boxes of tyres", "Chains bought from a supplier"], wip: ["Frames with no wheels yet", "Bicycles waiting for brakes"], done: ["Bicycles ready to be sold", "Bicycles boxed for delivery"] },
  { makes: "leather bags", raw: ["Sheets of leather", "Packets of zips", "Metal buckles"], wip: ["Bags waiting for handles", "Bags with no lining yet"], done: ["Bags ready for the shops", "Bags wrapped for sale"] },
  { makes: "biscuits", raw: ["Sacks of flour", "Bags of sugar", "Blocks of butter"], wip: ["Dough waiting to be baked", "Baked biscuits not yet iced"], done: ["Sealed packets of biscuits", "Cartons of biscuits ready to be sold"] },
  { makes: "candles", raw: ["Blocks of wax", "Rolls of wick", "Bottles of scented oil"], wip: ["Candles still in their moulds", "Candles waiting for labels"], done: ["Boxed candles ready to be sold", "Candles packed for a shop"] }
];
const KINDS_NOTE = "Raw materials have not been worked on yet. Work in progress is partly made. Finished goods are complete and ready to be sold.";
const PRIME = "Prime cost";
const OVERHEAD = "Factory overhead";
const OFFICE = "Income statement expense";
const COSTS: Array<[string, string]> = [
  ["Raw materials used", PRIME], ["Wages of the workers who make the goods", PRIME], ["Royalty paid for each item made", PRIME], ["Carriage paid on raw materials", PRIME],
  ["Wages of the factory supervisor", OVERHEAD], ["Depreciation of factory machinery", OVERHEAD], ["Rent of the factory", OVERHEAD], ["Electricity used in the factory", OVERHEAD], ["Repairs to factory machinery", OVERHEAD], ["Wages of the factory cleaner", OVERHEAD],
  ["Salaries of the office staff", OFFICE], ["Depreciation of office computers", OFFICE], ["Advertising", OFFICE], ["Carriage on goods sold", OFFICE], ["Wages of the sales staff", OFFICE], ["Rent of the office", OFFICE]
];
const COST_NOTE = "Prime cost is the total of the direct costs: raw materials, direct wages and royalties. Factory overheads are the other costs of running the factory. The costs of the office and of selling go in the income statement.";

// --- MA1: inventories and costs ------------------------------------------------------------------------------------------

export const ma1 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const f = rng.pick(FACTORIES);
  const base = `${owner} owns a factory that makes ${f.makes}.`;
  const kinds = (id: string, n: [number, number, number]) => tickOne(id, "", "Tick to show which kind of inventory each item is.", [RAW, WIP, DONE], rng.shuffle([...some(rng, f.raw, n[0]).map((x): [string, string] => [x, RAW]), ...some(rng, f.wip, n[1]).map((x): [string, string] => [x, WIP]), ...some(rng, f.done, n[2]).map((x): [string, string] => [x, DONE])]), n[0] + n[1] + n[2], KINDS_NOTE);
  if (d === "easy") return { stem: base, parts: [kinds("a", rng.pick<[number, number, number]>([[2, 2, 1], [2, 1, 2], [1, 2, 2]]))] };
  const costs = (id: string, k: number, more: number) => tickOne(id, "", "Tick to show where each cost goes.", [PRIME, OVERHEAD, OFFICE], rng.shuffle([PRIME, OVERHEAD, OFFICE].flatMap((c, i) => some(rng, COSTS.filter((x) => x[1] === c), k + (i === 1 ? more : 0)))), 3 * k + more, COST_NOTE);
  if (d === "medium") return { stem: base, parts: [costs("a", 2, 2)] };
  const [x, y] = rng.pick([[3, 1], [4, 1], [3, 2], [7, 3]]);
  const part = step(rng, 400, 2600, 20);
  const total = part * (x + y);
  const cost = rng.pick(["Rent", "Insurance", "Electricity"]);
  return {
    stem: `${base} ${cost} of ${money(total)} was paid for the year. It is shared between the factory and the office in the ratio ${x}:${y}.`,
    parts: [
      work("a", `Calculate the ${cost.toLowerCase()} to be charged to the factory.`, { label: "Factory ($):", value: part * x, errors: [[part * y, "This is the office's share."], [total / x, `Divide by ${x + y}, the total number of parts, then multiply by ${x}.`], [total, "Take only the factory's share."]] }, 1, [`B1 ${money(total)} ÷ ${x + y} × ${x} = ${money(part * x)}`], `${money(total)} ÷ ${x + y} × ${x} = ${money(part * x)}. The rest, ${money(part * y)}, is for the office.`),
      pickOne("b", "", "Where does the factory's share go?", "In the manufacturing account, as a factory overhead", [["In the manufacturing account, as part of prime cost", "It is not a direct cost of making each item."], ["In the income statement, as an expense", "That is where the office's share goes."], ["In the statement of financial position, as an asset", "The cost has been used up during the year."]], COST_NOTE),
      costs("c", 1, 1)
    ]
  };
});

// --- MA2: the manufacturing account ------------------------------------------------------------------------------------------

const MAKING = "Raw materials used, plus direct wages and royalties, is the prime cost. Factory overheads are added. Opening work in progress is added and closing work in progress is taken off. The result is the production cost. Finished goods and office costs do not go in this account.";
type Fact = { name: string; told: string; v: number; note?: string; accept?: string[] };

/** The figures of a factory, in sensible proportions. */
function factory(rng: Rng) {
  const buy = step(rng, 42000, 118000, 100);
  return { buy, rawOpen: near(rng, buy, 0.09), rawClose: near(rng, buy, 0.1), wages: near(rng, buy, 0.62), royalty: near(rng, buy, 0.05), wipOpen: near(rng, buy, 0.05), wipClose: near(rng, buy, 0.055), doneOpen: near(rng, buy, 0.13), doneClose: near(rng, buy, 0.14) };
}

export const ma2 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const kind = rng.pick(FACTORIES);
  const end = yearEnd(rng);
  const start = yearStart(end);
  const f = factory(rng);
  if (f.rawOpen === f.rawClose || f.wipOpen === f.wipClose) return ma2.pick(rng, d);
  const base = `${owner} owns a factory that makes ${kind.makes}. These figures are for the year ended ${day(end)}:`;
  const title = `Manufacturing account for the year ended ${day(end)}`;
  const share = (name: string, rate: number): Fact => {
    const [x, y] = rng.pick([[3, 1], [4, 1], [3, 2]]);
    const part = Math.max(20, Math.round((f.buy * rate) / (10 * (x + y))) * 10);
    const total = part * (x + y);
    return { name, v: part * x, told: `${name}: ${money(total)}, shared between the factory and the office ${x}:${y}`, note: `${name}: ${money(total)} ÷ ${x + y} × ${x} = ${money(part * x)}.`, accept: [`Factory ${name.toLowerCase()}`, `${name} of factory`] };
  };
  const wear = (): Fact => {
    const cost = step(rng, 30000, 80000, 1000);
    const rate = rng.pick([10, 15, 20]);
    return { name: "Depreciation of machinery", v: (cost * rate) / 100, told: `Factory machinery cost ${money(cost)}. It is depreciated at ${rate}% a year using the straight line method.`, note: `Depreciation: ${rate}% × ${money(cost)} = ${money((cost * rate) / 100)}.`, accept: ["Depreciation", "Depreciation of factory machinery", "Depreciation on machinery", "Machinery depreciation", "Factory machinery depreciation", "Depreciation machinery"] };
  };
  const plain = (name: string, rate: number, accept: string[] = []): Fact => {
    const v = near(rng, f.buy, rate);
    return { name, v, told: `${name}: ${money(v)}`, accept };
  };
  const owing = (name: string, rate: number, accept: string[]): Fact => {
    const v = near(rng, f.buy, rate);
    const x = Math.max(10, Math.round((v * rng.int(4, 14)) / 1000) * 10);
    return rng.bool() ? { name, v: v + x, told: `${name} paid: ${money(v)}. A further ${money(x)} was owed at the end of the year.`, note: `${name}: ${money(v)} + ${money(x)} = ${money(v + x)}.`, accept } : { name, v: v - x, told: `${name} paid: ${money(v)}. This includes ${money(x)} for next year.`, note: `${name}: ${money(v)} − ${money(x)} = ${money(v - x)}.`, accept };
  };
  const SUPER: [string, string[]] = ["Supervisor's wages", ["Supervisor wages", "Factory supervisor's wages", "Wages of supervisor", "Indirect wages"]];
  const overheads: Fact[] = d === "easy" ? some(rng, [plain("Factory rent", 0.12), plain("Factory electricity", 0.05), plain("Factory insurance", 0.03), plain("Repairs to machinery", 0.03)], 2)
    : d === "medium" ? [plain(SUPER[0], 0.14, SUPER[1]), share("Rent", 0.16), wear()] : [owing(SUPER[0], 0.14, SUPER[1]), share(rng.pick(["Rent", "Insurance"]), 0.14), owing("Factory electricity", 0.05, ["Electricity", "Electricity of factory"]), wear()];
  const carriage = near(rng, f.buy, 0.015);
  const returns = near(rng, f.buy, 0.02);
  const owedWages = d === "hard" ? Math.max(10, Math.round((f.wages * rng.int(2, 6)) / 1000) * 10) : 0;
  const wages = f.wages + owedWages;
  const hasRoyalty = d !== "easy" || rng.bool();
  const free = d === "hard";
  const raw: Line[] = free
    ? [named("o", "Opening inventory of raw materials", f.rawOpen, { accept: ["Opening inventory", "Opening raw materials", "Inventory of raw materials at start"] }), named("p", "Purchases of raw materials", f.buy, { accept: ["Purchases"] }), named("ci", "Carriage inwards", carriage, { accept: ["Carriage on raw materials", "Carriage inwards on raw materials"] }), named("ro", "Returns outwards", returns, { minus: true, accept: ["Purchases returns", "Returns of raw materials"] }), named("c", "Closing inventory of raw materials", f.rawClose, { minus: true, accept: ["Closing inventory", "Closing raw materials", "Inventory of raw materials at end"] })]
    : [printed("o", "Opening inventory", f.rawOpen), printed("p", "Purchases", f.buy, { with: "o" }), ...(d === "medium" ? [printed("ci", "Carriage inwards", carriage)] : []), printed("c", "Closing inventory", f.rawClose, { minus: true })];
  const used = raw.reduce((s, l) => s + (l.minus ? -l.values.a : l.values.a), 0);
  const direct: Line[] = [printed("w", "Direct wages", wages), ...(hasRoyalty ? [printed("y", "Royalties", f.royalty)] : [])];
  const prime = used + wages + (hasRoyalty ? f.royalty : 0);
  const over = overheads.reduce((s, x) => s + x.v, 0);
  const cost = prime + over + f.wipOpen - f.wipClose;
  const blocks: Block[] = [
    { id: "raw", title: RAW, lines: raw, ...(free ? { spare: 1 } : {}) }, { id: "ru", lines: [printed("u", "Cost of raw materials used", used, { own: from("#raw") })] }, { id: "dir", title: "Direct costs", lines: direct }, { id: "pr", lines: [printed("pc", "Prime cost", prime, { own: from("u", "#dir") })] },
    { id: "oh", title: "Factory overheads", lines: overheads.map((x, i) => (d === "easy" ? printed(`h${i + 1}`, x.name, x.v) : named(`h${i + 1}`, x.name, x.v, x.accept?.length ? { accept: x.accept } : {}))), ...(d === "easy" ? {} : { spare: 1 }) },
    { id: "to", lines: [printed("t", "Total factory overheads", over, { own: from("#oh") })] }, { id: "wip", title: WIP, lines: [printed("wo", "Opening work in progress", f.wipOpen), printed("wc", "Closing work in progress", f.wipClose, { minus: true })] },
    { id: "end", lines: [printed("z", "Production cost", cost, { own: from("pc", "t", "#wip") })] }
  ];
  const office = near(rng, f.buy, 0.13);
  const facts = [
    `Purchases of raw materials: ${money(f.buy)}`, ...(d !== "easy" ? [`Carriage inwards on raw materials: ${money(carriage)}`] : []), ...(free ? [`Raw materials returned to suppliers: ${money(returns)}`] : []), free ? `Wages of the workers who make the goods, paid: ${money(f.wages)}. A further ${money(owedWages)} was owed at the end of the year.` : `Direct wages: ${money(f.wages)}`,
    ...(hasRoyalty ? [`Royalties: ${money(f.royalty)}`] : []), ...overheads.map((x) => x.told), ...(d !== "easy" ? [`Office salaries: ${money(office)}`] : [])
  ];
  const stock = (label: string, a: number, b: number) => `${label}: ${money(a)} on ${day(start)}, ${money(b)} on ${day(end)}`;
  const notes = [...(owedWages ? [`Direct wages: ${money(f.wages)} + ${money(owedWages)} = ${money(wages)}.`] : []), ...overheads.map((x) => x.note).filter(Boolean)].join(" ");
  return {
    stem: `${base}\n${rng.shuffle(facts).join("\n")}\nInventories:\n${[stock(RAW, f.rawOpen, f.rawClose), stock(WIP, f.wipOpen, f.wipClose), ...(d !== "easy" ? [stock(DONE, f.doneOpen, f.doneClose)] : [])].join("\n")}`,
    parts: [statement("a", `Prepare the manufacturing account for the year ended ${day(end)}.${d === "easy" ? "" : ` Name ${free ? "each raw materials item and " : ""}each factory overhead. Leave out any item that does not belong.`}`, { title, columns: A, negatives: true, blocks },
      `${MAKING}${notes ? `\n${notes}` : ""}\nRaw materials used: ${money(used)}. Prime cost: ${money(prime)}. Production cost: ${money(cost)}.`)]
  };
});

// --- MA3: the trading section of a manufacturer ---------------------------------------------------------------------------------

export const ma3 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const kind = rng.pick(FACTORIES);
  const end = yearEnd(rng);
  const start = yearStart(end);
  const base = `${owner} owns a factory that makes ${kind.makes}.`;
  const production = step(rng, 88000, 214000, 100);
  const open = near(rng, production, 0.08);
  const close = near(rng, production, 0.085);
  if (open === close) return ma3.pick(rng, d);
  const bought = d === "easy" ? 0 : near(rng, production, 0.07);
  const use = d === "hard" ? near(rng, production, 0.004) : 0;
  const cos = open + production + bought - use - close;
  const revenue = Math.round((cos * rng.int(135, 175)) / 10000) * 100;
  const back = d === "easy" ? 0 : near(rng, revenue, 0.015);
  const net = revenue - back;
  const line = (id: string, label: string, v: number, more: Partial<Line> = {}): Line => (d === "easy" ? printed(id, label, v, more) : named(id, label, v, more));
  const make = (id: string, own?: LayoutOwn) => statement(id, `Prepare the trading section of the income statement for the year ended ${day(end)}.${d === "easy" ? "" : " Name each item in the cost of sales. Leave out any item that does not belong."}`, {
    title: `Income statement for the year ended ${day(end)} (extract)`, columns: A, negatives: true, blocks: [
      { id: "rev", lines: [printed("r", "Revenue", revenue), ...(back ? [printed("ri", "Returns inwards", back, { minus: true })] : [])] }, ...(back ? [{ id: "net", lines: [printed("n", "Net revenue", net, { own: from("#rev") })] }] : []),
      { id: "cos", title: "Less cost of sales", ...(d === "easy" ? {} : { spare: 1 }), lines: [
        line("o", "Opening inventory of finished goods", open, { accept: ["Opening inventory", "Opening finished goods", "Finished goods at start"] }), line("p", "Production cost", production, { accept: ["Cost of production", "Production cost of goods completed"], ...(own ? { own: { a: own } } : {}) }),
        ...(bought ? [line("b", "Purchases of finished goods", bought, { accept: ["Purchases", "Finished goods purchased"] })] : []), ...(use ? [line("w", "Goods for own use", use, { minus: true })] : []), line("c", "Closing inventory of finished goods", close, { minus: true, accept: ["Closing inventory", "Closing finished goods", "Finished goods at end"] })
      ] },
      { id: "end", lines: [printed("s", "Cost of sales", cos, { own: from("#cos") }), printed("g", "Gross profit", net - cos, { own: from(back ? "n" : "#rev", "-s") })] }
    ]
  }, `A manufacturer's cost of sales is opening finished goods plus production cost${bought ? ", plus any finished goods bought," : ""} less closing finished goods${use ? ". Goods taken by the owner come off" : ""}. Raw materials and work in progress are already in the production cost.\nCost of sales: ${money(cos)}. Gross profit: ${money(net)} − ${money(cos)} = ${money(net - cos)}.`);
  const facts = [`Revenue: ${money(revenue)}`, ...(back ? [`Returns inwards: ${money(back)}`] : []), ...(bought ? [`Purchases of finished goods: ${money(bought)}`] : []), ...(use ? [`Finished goods taken by ${owner} for personal use, at cost: ${money(use)}`] : [])];
  const raw = near(rng, production, 0.05);
  const stocks = [`Finished goods: ${money(open)} on ${day(start)}, ${money(close)} on ${day(end)}`, ...(d === "medium" ? [`Raw materials: ${money(raw)} on ${day(start)}, ${money(raw + 340)} on ${day(end)}`] : [])];
  const head = `${base} These figures are for the year ended ${day(end)}:`;
  if (d !== "hard") return { stem: `${head}\n${rng.shuffle([...facts, `Production cost: ${money(production)}`]).join("\n")}\nInventories:\n${stocks.join("\n")}`, parts: [make("a")] };
  const over = Math.round((production * rng.int(18, 26)) / 1000) * 10;
  const wo = near(rng, production, 0.03);
  let wc = near(rng, production, 0.032);
  if (wc === wo) wc += 110;
  const prime = production - over - wo + wc;
  return {
    stem: `${head}\n${rng.shuffle([...facts, `Prime cost: ${money(prime)}`, `Factory overheads: ${money(over)}`]).join("\n")}\nInventories:\n${[...stocks, `Work in progress: ${money(wo)} on ${day(start)}, ${money(wc)} on ${day(end)}`].join("\n")}`,
    parts: [
      follow(work("a", "Calculate the production cost.", { label: "Production cost ($):", value: production, errors: [[prime + over, "Adjust for the work in progress: add the opening figure and take off the closing figure."], [prime + over + wc - wo, "Add opening work in progress and take off closing work in progress."]] }, 2, [`M1 ${money(prime)} + ${money(over)} = ${money(prime + over)}`, `A1 ${money(production)}, or a figure that follows from their total`],
        `${money(prime)} + ${money(over)} + ${money(wo)} − ${money(wc)} = ${money(production)}.`, [{ id: "m", label: "Prime cost plus overheads ($):", answer: { type: "number", value: prime + over }, marks: 1 }]), `x${wo > wc ? "+" : "-"}${Math.abs(wo - wc)}`, "a/m"),
      make("b", { terms: [{ ref: "a/v" }] })
    ]
  };
});
