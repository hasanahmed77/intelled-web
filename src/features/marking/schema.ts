import { z } from "zod";
import type { AnswerSpec, ItemSpec } from "@/features/marking/types";

/** Runtime schemas for answer specs, for validating generated or stored content. */

export const accuracySchema = z
  .union([
    z.object({ kind: z.literal("exact") }).strict(),
    z.object({ kind: z.literal("dp"), dp: z.number().int().min(0).max(10) }).strict(),
    z.object({ kind: z.literal("sf"), sf: z.number().int().min(1).max(10) }).strict(),
    z.object({ kind: z.literal("range"), min: z.number(), max: z.number() }).strict()
  ])
  .refine((a) => a.kind !== "range" || a.min <= a.max, "range min is above max");

const numberSpec = z.object({
  type: z.literal("number"),
  value: z.number().finite(),
  accuracy: accuracySchema.optional(),
  units: z.array(z.string().min(1)).optional(),
  standardForm: z.boolean().optional(),
  form: z.enum(["plain", "prime-factors"]).optional(),
  unit: z
    .object({
      accept: z.array(z.string().min(1)).min(1),
      required: z.boolean().optional(),
      box: z.string().regex(/^[a-z][a-z0-9-]*$/).optional()
    })
    .strict()
    .optional(),
  pot: z.boolean().optional(),
  ratio: z.boolean().optional(),
  toOne: z.boolean().optional(),
  alternatives: z.array(z.number().finite()).optional()
}).strict();

const unitSpec = z.object({
  type: z.literal("unit"),
  accept: z.array(z.string().min(1)).min(1),
  prefixes: z.boolean().optional()
}).strict();

const exactSpec = z.object({
  type: z.literal("exact"),
  value: z.string().min(1),
  simplestFraction: z.boolean().optional(),
  decimalOk: z.boolean().optional(),
  simplestSurd: z.boolean().optional(),
  rationalised: z.boolean().optional(),
  form: z.enum(["a+b√c", "a+√b"]).optional()
}).strict();

const variables = z.array(z.string().regex(/^[a-zA-Z]$/, "variables are single letters")).min(1);

const expressionSpec = z.object({
  type: z.literal("expression"),
  value: z.string().min(1),
  // none: a value such as (e^6 - 1)/3 or 2ln 3, marked by value
  variables: z.array(z.string().regex(/^[a-zA-Z]$/, "variables are single letters")),
  form: z.enum(["any", "expanded", "factorised", "simplified", "prime-factors", "fraction"]).optional(),
  subject: z.string().regex(/^[a-zA-Z]$/, "the subject is a single letter").optional(),
  plusConstant: z.boolean().optional()
}).strict();

const equationSpec = z.object({
  type: z.literal("equation"),
  value: z.string().includes("="),
  variables,
  integerCoefficients: z.boolean().optional()
}).strict();

const inequalitySpec = z.object({
  type: z.literal("inequality"),
  variable: z.string().regex(/^[a-zA-Z]$/),
  value: z.string().min(1),
  variables: z.array(z.string().regex(/^[a-zA-Z]$/)).min(2).optional(),
  condoneStrict: z.boolean().optional(),
  aliases: z.array(z.string().min(1)).optional()
}).strict();

const textSpec = z.object({
  type: z.literal("text"),
  accept: z.array(z.string().min(1)).min(1)
}).strict();

export const itemSpecSchema: z.ZodType<ItemSpec> = z.discriminatedUnion("type", [
  numberSpec,
  exactSpec,
  expressionSpec,
  textSpec
]);

const phrasings = z.array(z.array(z.string().min(1)).min(1));

export const writtenSpecSchema = z
  .object({
    type: z.literal("written"),
    points: z
      .array(
        z.object({ id: z.string().regex(/^[a-z0-9-]+$/), text: z.string().min(1), accept: phrasings.min(1), reject: phrasings.optional() }).strict()
      )
      .min(1),
    modelAnswer: z.string().min(1)
  })
  .strict();

export const choiceOptionSchema = z
  .object({
    id: z.string().min(1),
    text: z.string().min(1).optional(),
    svg: z.string().startsWith("<svg").optional(),
    alt: z.string().min(1).optional(),
    feedback: z.string().min(1).optional()
  })
  .strict();

const choiceSpec = z
  .object({
    type: z.literal("choice"),
    options: z.array(choiceOptionSchema).min(2).max(6),
    answer: z.string().min(1),
    fixedOrder: z.boolean().optional()
  })
  .strict();

const itemId = z.string().min(1);
const listItem = z.object({ id: itemId, text: z.string().min(1) }).strict();

const tableSpecs = [
  z
    .object({
      type: z.literal("tick-table"),
      mode: z.enum(["one", "any"]),
      columns: z.array(listItem).min(2).max(6),
      rows: z.array(listItem.extend({ ticks: z.array(itemId) }).strict()).min(1).max(12)
    })
    .strict(),
  z
    .object({
      type: z.literal("select"),
      options: z.array(choiceOptionSchema).min(2).max(8),
      answers: z.array(itemId).min(1),
      fixedOrder: z.boolean().optional()
    })
    .strict(),
  z
    .object({
      type: z.literal("match"),
      left: z.array(listItem).min(2).max(8),
      right: z.array(listItem).min(2).max(8),
      answer: z.record(itemId, itemId)
    })
    .strict(),
  z.object({ type: z.literal("order"), items: z.array(listItem).min(2).max(10), answer: z.array(itemId).min(2) }).strict(),
  z
    .object({
      type: z.literal("gaps"),
      text: z.string().min(1),
      words: z.record(z.string().min(1), z.array(z.string().min(1)).min(2).max(12)),
      gaps: z.array(z.object({ id: itemId, words: z.string().min(1), answer: z.array(z.string().min(1)).min(1) }).strict()).min(1).max(12)
    })
    .strict(),
  z
    .object({
      type: z.literal("formula"),
      value: z.string().includes("="),
      quantities: z.record(z.string().min(1), z.array(z.string().min(1))),
      alternatives: z.array(z.string().includes("=")).optional()
    })
    .strict()
] as const;

const layoutId = z.string().regex(/^[a-z][a-z0-9-]*$/, "layout ids are lowercase");
// "d" and "t" are the details and date cells
const columnId = layoutId.refine((id) => id !== "d" && id !== "t", "d and t are taken");
const figures = z.record(columnId, z.number().finite());
const layoutOwn = z
  .object({
    plus: z.number().finite().optional(),
    terms: z
      .array(z.object({ ref: z.string().min(1), column: columnId.optional(), times: z.number().finite().optional(), but: z.array(layoutId).optional() }).strict())
      .min(1)
  })
  .strict();
const layoutSpec = z
  .object({
    type: z.literal("layout"),
    form: z
      .object({
        title: z.string().min(1),
        columns: z.array(z.object({ id: columnId, label: z.string().min(1) }).strict()).min(1).max(7),
        dates: z.enum(["any", "month"]).optional(),
        detailsLabel: z.string().min(1).optional(),
        sections: z
          .array(
            z
              .object({
                id: layoutId,
                title: z.string().min(1).optional(),
                side: z.enum(["debit", "credit"]).optional(),
                columns: z.array(columnId).min(1).optional(),
                lines: z
                  .array(z.object({ id: layoutId, label: z.string().min(1), hint: z.string().min(1).optional(), given: figures.optional() }).strict())
                  .max(24)
                  .optional(),
                rows: z.number().int().min(1).max(14).optional(),
                total: z.boolean().optional()
              })
              .strict()
          )
          .min(1)
          .max(16),
        negatives: z.boolean().optional(),
        names: z.array(z.string().min(1)).optional()
      })
      .strict(),
    entries: z
      .array(
        z
          .object({
            id: layoutId,
            section: layoutId,
            label: z.string().min(1),
            accept: z.array(z.string().min(1)).optional(),
            date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
            values: figures,
            own: z.record(columnId, layoutOwn).optional(),
            signed: z.boolean().optional(),
            minus: z.boolean().optional()
          })
          .strict()
      )
      .min(1)
      .max(40),
    marks: z
      .array(
        z
          .object({
            id: layoutId,
            entries: z.array(layoutId).min(1),
            marks: z.number(),
            ownMarks: z.number().int().optional(),
            on: z.enum(["figures", "details", "dates"]).optional(),
            columns: z.array(columnId).min(1).optional()
          })
          .strict()
      )
      .min(1)
  })
  .strict();

const stateSymbol = z.enum(["s", "l", "g", "aq"]);
const chemTerm = z
  .object({
    formula: z.string().min(1),
    coefficient: z.number().positive().optional(),
    state: z.union([stateSymbol, z.array(stateSymbol).min(1)]).optional(),
    accept: z.array(z.string().min(1)).optional()
  })
  .strict();
const chemistrySpecs = [
  z
    .object({ type: z.literal("chem-formula"), value: z.string().min(1), match: z.enum(["exact", "composition"]).optional(), accept: z.array(z.string().min(1)).optional() })
    .strict(),
  z
    .object({
      type: z.literal("chem-equation"),
      reactants: z.array(chemTerm).min(1),
      products: z.array(chemTerm).min(1),
      items: z.array(z.enum(["formulae", "balance", "equation", "states"])).min(1).optional(),
      wholeNumbers: z.boolean().optional(),
      exactCoefficients: z.boolean().optional(),
      reversible: z.enum(["required", "allowed"]).optional(),
      alternatives: z.array(z.object({ reactants: z.array(chemTerm).min(1), products: z.array(chemTerm).min(1) }).strict()).optional()
    })
    .strict(),
  z
    .object({ type: z.literal("word-equation"), reactants: z.array(z.array(z.string().min(1)).min(1)).min(1), products: z.array(z.array(z.string().min(1)).min(1)).min(1) })
    .strict(),
  z.object({ type: z.literal("electron-config"), value: z.string().min(1), notation: z.enum(["shells", "orbitals"]).optional() }).strict()
] as const;

export const answerSpecSchema: z.ZodType<AnswerSpec> = z.union([
  ...chemistrySpecs,
  layoutSpec,
  writtenSpecSchema,
  unitSpec,
  choiceSpec,
  ...tableSpecs,
  numberSpec,
  exactSpec,
  expressionSpec,
  equationSpec,
  inequalitySpec,
  textSpec,
  z
    .object({ type: z.literal("irrational"), min: z.number().finite(), max: z.number().finite() })
    .strict()
    .refine((s) => s.min < s.max, "irrational range min must be below max"),
  z.object({ type: z.literal("set"), items: z.array(itemSpecSchema) }).strict(),
  z
    .object({
      type: z.literal("tuple"),
      items: z.array(itemSpecSchema).min(1),
      vector: z.union([z.literal("parallel"), z.object({ along: z.array(z.string().min(1)).min(1) }).strict()]).optional()
    })
    .strict(),
  z.object({ type: z.literal("matrix"), rows: z.array(z.array(itemSpecSchema).min(1)).min(1) }).strict(),
  z
    .object({
      type: z.literal("venn"),
      sets: z.array(z.string().regex(/^[A-Z]$/)).min(2).max(3),
      layout: z.enum(["overlap", "row", "nested"]),
      regions: z.record(z.union([z.object({ type: z.literal("set"), items: z.array(itemSpecSchema) }).strict(), numberSpec, expressionSpec]))
    })
    .strict()
]);
