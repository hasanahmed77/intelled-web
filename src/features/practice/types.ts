// Legacy sets (read-only archive since L-1).

export type Difficulty = "easy" | "medium" | "hard";
export type WorksheetSource = "ai" | "static";

export type VennDiagramData = {
  setLabels: [string, string] | string[];
  regions: {
    A_only: string;
    intersection: string;
    B_only: string;
    outside?: string;
  };
};

export type VennThreeDiagramData = {
  setLabels: [string, string, string] | string[];
  regions: {
    A_only: string;
    B_only: string;
    C_only: string;
    AB?: string;
    AC?: string;
    BC?: string;
    ABC?: string;
    A_B?: string;
    A_C?: string;
    B_C?: string;
    A_B_C?: string;
    outside?: string;
  };
};

export type QuestionDiagram =
  | {
      type: "venn2";
      data: VennDiagramData;
    }
  | {
      type: "venn3";
      data: VennThreeDiagramData;
    };
