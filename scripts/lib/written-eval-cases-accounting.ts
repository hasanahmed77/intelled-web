import { generateQuestion, type Difficulty, type Template } from "@/features/content/template";
import type { WrittenPoint } from "@/features/marking/types";
import p1_applying_ethics from "../../content/accounting/templates/p1/professional-ethics/applying-ethics";
import p1_causes_and_methods from "../../content/accounting/templates/p1/depreciation/causes-and-methods";
import p1_classify from "../../content/accounting/templates/p1/capital-and-revenue-expenditure/classify";
import p1_classify_receivables from "../../content/accounting/templates/p1/other-receivables-and-payables/classify";
import p1_data_security from "../../content/accounting/templates/p1/technology-in-accounting/data-security";
import p1_debt_or_provision from "../../content/accounting/templates/p1/irrecoverable-debts/debt-or-provision";
import p1_discounts from "../../content/accounting/templates/p1/business-documents/discounts";
import p1_double_entry from "../../content/accounting/templates/p1/ledger-accounts/double-entry";
import p1_explain_the_concept from "../../content/accounting/templates/p1/accounting-concepts/explain-the-concept";
import p1_posting from "../../content/accounting/templates/p1/day-books/posting";
import p1_purpose from "../../content/accounting/templates/p1/control-accounts/purpose";
import p1_purpose_and_control from "../../content/accounting/templates/p1/petty-cash-book/purpose-and-control";
import p1_purpose_and_limits from "../../content/accounting/templates/p1/trial-balance/purpose-and-limits";
import p1_software_and_spreadsheets from "../../content/accounting/templates/p1/technology-in-accounting/software-and-spreadsheets";
import p1_sole_trader_or_partnership from "../../content/accounting/templates/p1/business-organisations/sole-trader-or-partnership";
import p1_stakeholders from "../../content/accounting/templates/p1/business-organisations/stakeholders";
import p1_terms_and_purpose from "../../content/accounting/templates/p1/bank-reconciliation/terms-and-purpose";
import p2_agreement from "../../content/accounting/templates/p2/partnerships/agreement";
import p2_profitability_or_liquidity from "../../content/accounting/templates/p2/accounting-ratios/profitability-or-liquidity";
import p2_section_24_and_llps from "../../content/accounting/templates/p2/partnerships/section-24-and-llps";
import p2_statements from "../../content/accounting/templates/p2/incomplete-records/statements";
import p2_what_ratios_say from "../../content/accounting/templates/p2/accounting-ratios/what-ratios-say";
import p2_which_concept from "../../content/accounting/templates/p2/applying-accounting-concepts/which-concept";

/**
 * O Level Accounting eval cases, with the question and points taken live from the template (a fixed seed,
 * difficulty and part). Mostly wrong answers that use the right words: a flipped direction, two ideas
 * swapped, or something true that answers another question. The right ones avoid the mark scheme's words.
 */
function live(template: Template<unknown>, difficulty: Difficulty, seed: number, partId: string): { question: string; points: WrittenPoint[] } {
  const q = generateQuestion(template, { seed, difficulty });
  const part = q.content.parts.find((p) => p.id === partId);
  const answer = part?.boxes.find((b) => b.answer.type === "written")?.answer;
  if (!part || answer?.type !== "written") throw new Error(`${template.id} ${difficulty} ${seed}: no written part ${partId}`);
  return { question: [q.content.stem, part.stem].filter(Boolean).join("\n"), points: answer.points };
}

export const ACCOUNTING_CASES: Array<{ question: string; points: WrittenPoint[]; answer: string; met: string[] }> = [
  { ...live(p1_explain_the_concept, "medium", 1, "b"), met: ["period"], answer: "The payment covers part of next year, so that part is not an expense of this year." },
  { ...live(p1_explain_the_concept, "medium", 1, "b"), met: [], answer: "The rent was paid this year, so all of it is an expense of this year." },
  { ...live(p1_explain_the_concept, "medium", 5, "b"), met: [], answer: "Using a different method each year lets the results be compared." },
  { ...live(p1_explain_the_concept, "medium", 8, "b"), met: [], answer: "The owner and the business are the same, so personal costs are business costs." },
  { ...live(p1_explain_the_concept, "hard", 2, "c"), met: [], answer: "The profit would be too low because the expenses would be too high." },
  { ...live(p1_explain_the_concept, "hard", 2, "c"), met: ["effect"], answer: "Profit would come out bigger than it really was." },
  { ...live(p1_terms_and_purpose, "hard", 1, "a"), met: ["errors", "update"], answer: "It shows up mistakes in the cash book, and charges the bank has taken can be entered in it." },
  { ...live(p1_terms_and_purpose, "hard", 1, "a"), met: [], answer: "So the bank statement can be corrected and the bank pays less in charges." },
  { ...live(p1_discounts, "medium", 1, "b"), met: ["bulk"], answer: "So that people order more at one time." },
  { ...live(p1_discounts, "medium", 1, "b"), met: [], answer: "To encourage customers to pay sooner." },
  { ...live(p1_discounts, "medium", 3, "b"), met: [], answer: "To encourage customers to buy in bulk." },
  { ...live(p1_sole_trader_or_partnership, "medium", 2, "a"), met: ["losses", "absence"], answer: "If the shop loses money it all falls on Farhan, and nobody can open the shop if Farhan is ill." },
  { ...live(p1_sole_trader_or_partnership, "medium", 2, "a"), met: [], answer: "The losses are shared and decisions take longer." },
  { ...live(p1_sole_trader_or_partnership, "medium", 3, "a"), met: [], answer: "The owner shares the profit and has to ask before making decisions." },
  { ...live(p1_stakeholders, "hard", 7, "a"), met: [], answer: "To see whether the business is owed money by the bank and is popular with customers." },
  { ...live(p1_classify, "hard", 1, "b"), met: [], answer: "It keeps the premises in working order, so it is a running cost." },
  { ...live(p1_classify, "medium", 1, "b"), met: [], answer: "Money spent on the daily running of the business, not on non-current assets." },
  { ...live(p1_classify, "medium", 3, "b"), met: ["rev"], answer: "Spending on everyday costs such as wages and electricity." },
  { ...live(p1_purpose, "medium", 1, "a"), met: ["check", "total"], answer: "The balance can be checked against the ledger, and it gives the amount customers owe altogether." },
  { ...live(p1_purpose, "medium", 1, "a"), met: [], answer: "It proves that there are no errors in the books and that there has been no fraud." },
  { ...live(p1_purpose, "hard", 1, "a"), met: [], answer: "The employee who keeps the ledger also prepares the control account, so the totals agree." },
  { ...live(p1_posting, "hard", 1, "a"), met: [], answer: "They replace the ledger, so double entry is not needed." },
  { ...live(p1_causes_and_methods, "medium", 1, "a"), met: ["wear", "obsolete"], answer: "It wears out with use and newer models come out." },
  { ...live(p1_causes_and_methods, "medium", 1, "a"), met: [], answer: "Its price in the shops goes up and it is worth more." },
  { ...live(p1_causes_and_methods, "hard", 1, "b"), met: [], answer: "It charges more in the early years and less in the later years." },
  { ...live(p1_causes_and_methods, "hard", 2, "b"), met: [], answer: "It charges the same amount in every year." },
  { ...live(p1_debt_or_provision, "medium", 1, "b"), met: [], answer: "Give customers longer to pay and a higher credit limit." },
  { ...live(p1_debt_or_provision, "hard", 1, "a"), met: [], answer: "An amount that may not be paid, so the owner estimates it." },
  { ...live(p1_debt_or_provision, "hard", 1, "b"), met: [], answer: "A debt that will definitely never be paid and is written off." },
  { ...live(p1_double_entry, "hard", 1, "b"), met: [], answer: "The customer has not paid for the goods yet, so the customer owes money." },
  { ...live(p1_double_entry, "hard", 1, "b"), met: ["overpaid"], answer: "The customer sent more money than was due." },
  { ...live(p1_classify_receivables, "hard", 1, "b"), met: [], answer: "So that all the money paid in the year is counted as an expense of the year." },
  { ...live(p1_purpose_and_control, "medium", 1, "a"), met: [], answer: "To record all the large cheques paid by the business." },
  { ...live(p1_purpose_and_control, "hard", 1, "b"), met: [], answer: "To show that the goods were delivered to the customer." },
  { ...live(p1_purpose_and_control, "hard", 4, "a"), met: [], answer: "The petty cashier can take as much cash as needed at any time." },
  { ...live(p1_applying_ethics, "hard", 1, "c"), met: [], answer: "So that the client always gets the figures the client wants." },
  { ...live(p1_data_security, "hard", 1, "c"), met: [], answer: "Give everyone in the business the same password so that all of them can open the records." },
  { ...live(p1_software_and_spreadsheets, "hard", 8, "b"), met: [], answer: "The software checks every figure that is typed, so there will be no mistakes." },
  { ...live(p1_software_and_spreadsheets, "medium", 3, "a"), met: [], answer: "It takes longer to record transactions and more paper is used." },
  { ...live(p1_purpose_and_limits, "medium", 1, "a"), met: [], answer: "To prove that there are no errors of any kind in the books." },
  { ...live(p1_purpose_and_limits, "hard", 1, "a"), met: ["hidden"], answer: "A sale could have been left out of the books completely and both sides would still be equal." },
  { ...live(p1_purpose_and_limits, "hard", 1, "a"), met: [], answer: "If the totals agree, every entry must have been made in the right account." },
  { ...live(p2_profitability_or_liquidity, "medium", 1, "b"), met: ["profit", "liquid"], answer: "Profitability looks at how much a business earns compared with its sales. Liquidity looks at whether it has the cash to pay what it owes soon." },
  { ...live(p2_profitability_or_liquidity, "medium", 1, "b"), met: [], answer: "Liquidity is how much profit a business makes from its sales, and profitability is whether it can pay its short-term debts." },
  { ...live(p2_profitability_or_liquidity, "hard", 1, "a"), met: [], answer: "The business sold a van for cash and the owner put in more money." },
  { ...live(p2_profitability_or_liquidity, "hard", 1, "a"), met: [], answer: "Its suppliers have not been paid yet and depreciation was charged." },
  { ...live(p2_profitability_or_liquidity, "hard", 1, "a"), met: ["credit", "loan"], answer: "Sales were made but the customers will pay later. Money borrowed from the bank was given back." },
  { ...live(p2_what_ratios_say, "hard", 1, "a"), met: [], answer: "The owner put in more capital and customers paid more quickly." },
  { ...live(p2_what_ratios_say, "hard", 1, "b"), met: [], answer: "Use a bank overdraft to buy more inventory." },
  { ...live(p2_what_ratios_say, "hard", 2, "a"), met: [], answer: "Expenses fell faster than revenue." },
  { ...live(p2_what_ratios_say, "hard", 3, "a"), met: [], answer: "Wages and rent went up during the year." },
  { ...live(p2_what_ratios_say, "hard", 3, "b"), met: [], answer: "Cut the wages and spend less on advertising." },
  { ...live(p2_what_ratios_say, "hard", 3, "b"), met: ["cheaper"], answer: "Shop around for goods that cost less to buy in." },
  { ...live(p2_which_concept, "medium", 4, "b"), met: [], answer: "The rent was received this year, so it is income of this year." },
  { ...live(p2_which_concept, "medium", 5, "b"), met: [], answer: "The interest will be paid next year, so it belongs to next year." },
  { ...live(p2_which_concept, "medium", 6, "b"), met: [], answer: "Trade receivables would be too low if the debt were left in the books." },
  { ...live(p2_statements, "hard", 1, "c"), met: [], answer: "So that less tax has to be paid and suppliers can be paid less." },
  { ...live(p2_agreement, "medium", 1, "b"), met: ["dispute"], answer: "Then nobody can quarrel later about who gets what." },
  { ...live(p2_agreement, "medium", 1, "b"), met: [], answer: "Because the partners have to pay for the business's debts." },
  { ...live(p2_agreement, "hard", 1, "a"), met: [], answer: "It rewards the partner who takes the most money out of the business." },
  { ...live(p2_agreement, "hard", 4, "b"), met: [], answer: "It rewards the partner who works the longest hours." },
  { ...live(p2_agreement, "hard", 5, "b"), met: [], answer: "It rewards the partner who has put in the most capital." },
  { ...live(p2_section_24_and_llps, "hard", 2, "b"), met: [], answer: "The partners have to pay all the debts from their own money if the business fails." },
  { ...live(p2_section_24_and_llps, "hard", 1, "b"), met: [], answer: "It does not have to be registered and its accounts stay private." },
];
