/** Contratos de /api/diagnostic e /api/profile (DiagnosticController na API). */
export type QuestionType = 'scale' | 'choice';

export interface QuestionOption {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  options: QuestionOption[];
}

export interface QuestionBlock {
  id: string;
  title: string;
  description: string | null;
  questions: Question[];
}

export interface Questionnaire {
  version: string;
  estimatedMinutes: number;
  questionCount: number;
  blocks: QuestionBlock[];
}

/** Resposta de uma pergunta: `optionId` nas de escolha, `scale` (1 a 5) nas de escala. */
export interface Answer {
  optionId: string | null;
  scale: number | null;
}

export type Answers = Record<string, Answer>;

export interface Diagnostic {
  id: string;
  questionnaireVersion: string;
  answers: Answers;
  /** Versão da linha (xmin). Vai em cada gravação; se outra aba gravou antes, a API responde 409. */
  version: number;
  startedAt: string;
}

export interface DimensionScore {
  id: string;
  name: string;
  description: string;
  score: number;
}

export interface Profile {
  diagnosticId: string;
  questionnaireVersion: string;
  completedAt: string;
  scores: DimensionScore[];
  /** Ids das duas dimensões mais fortes, da maior para a menor. */
  strongest: string[];
  context: { label: string; value: string }[];
}

export const SCALE_MIN = 1;
export const SCALE_MAX = 5;

export function isAnswered(question: Question, answer: Answer | undefined): boolean {
  if (!answer) return false;
  return question.type === 'scale'
    ? answer.scale !== null && answer.scale >= SCALE_MIN && answer.scale <= SCALE_MAX
    : question.options.some((o) => o.id === answer.optionId);
}
