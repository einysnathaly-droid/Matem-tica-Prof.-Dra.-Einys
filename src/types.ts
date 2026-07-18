export interface Topic {
  id: string;
  title: string;
  shortDescription: string;
  iconName: string;
  lessonContent: string; // Markdown or rich content
  exercises: PracticeQuestion[];
  playgroundType: "truth-table" | "proof-assistant" | "venn-diagram" | "relations" | "quantifiers";
}

export interface PracticeQuestion {
  id: string;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  inputType: "multiple-choice" | "text" | "formula";
}

export interface ProofSubmission {
  theorem: string;
  proofSteps: string;
}

export interface RelationPropertyCheck {
  setElements: string[];
  pairs: [string, string][];
}
