/** Dados de teste do diagnóstico, usados pelos specs do store e das telas. */
import { Diagnostic, Profile, Questionnaire } from './diagnostic.models';

export const questionnaire: Questionnaire = {
  version: 'diagnostico-v1',
  estimatedMinutes: 5,
  questionCount: 2,
  blocks: [
    {
      id: 'momento',
      title: 'Seu momento',
      description: null,
      questions: [
        {
          id: 'horas',
          text: 'Quantas horas?',
          type: 'choice',
          options: [
            { id: 'ate-5', text: 'Até 5' },
            { id: 'mais-5', text: 'Mais de 5' },
          ],
        },
      ],
    },
    {
      id: 'afinidades',
      title: 'Afinidades',
      description: null,
      questions: [{ id: 'logica', text: 'Gosto de lógica', type: 'scale', options: [] }],
    },
  ],
};

export const diagnostic = (version: number, answers = {}): Diagnostic => ({
  id: 'd1',
  questionnaireVersion: 'diagnostico-v1',
  answers,
  version,
  startedAt: '2026-12-19T10:00:00Z',
});

export const profile: Profile = {
  diagnosticId: 'd1',
  questionnaireVersion: 'diagnostico-v1',
  completedAt: '2026-12-19T10:05:00Z',
  scores: [
    { id: 'logica', name: 'Lógica', description: 'Raciocínio', score: 80 },
    { id: 'visual', name: 'Visual', description: 'Aparência', score: 40 },
  ],
  strongest: ['logica', 'visual'],
  context: [{ label: 'Horas por semana', value: 'Até 5' }],
};
