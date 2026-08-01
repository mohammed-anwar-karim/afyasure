export const CONFIDENCE_THRESHOLD = 0.55;

export const CONFIDENCE_DEFINITION = {
  title: 'Grounded confidence score',
  summary:
    'Measures how strongly the user\'s question matched approved policy clauses before an answer is generated.',
  formula:
    'Starting at 55%, plus 14% for each keyword overlap with retrieved clauses, plus 5% when a second supporting clause is found (maximum 95%).',
  thresholds: [
    {
      range: '55% or above',
      meaning: 'Sufficient evidence found — answer is shown with citations.',
    },
    {
      range: 'Below 55%',
      meaning: 'Insufficient evidence — answer is withheld and escalation to a human officer is offered.',
    },
  ],
};

export const DASHBOARD_METRICS = [
  {
    id: 'questions',
    label: 'Questions this session',
    definition:
      'Count of AI responses generated in the current browser session (each user question that received an answer or refusal).',
  },
  {
    id: 'avgConfidence',
    label: 'Avg. grounded confidence',
    definition:
      'Mean confidence score across all AI responses this session, expressed as a percentage. Reflects retrieval strength, not user satisfaction.',
  },
  {
    id: 'containment',
    label: 'Routine containment',
    definition:
      'Percentage of AI responses that were resolved in chat without escalation to the human officer queue. Formula: (answered − escalated) ÷ answered × 100.',
  },
  {
    id: 'satisfaction',
    label: 'Positive feedback',
    definition:
      'Percentage of rated AI responses marked “Helpful” (👍). Only responses with explicit feedback are included; unrated answers are excluded from this calculation.',
  },
];

export function formatConfidence(confidence) {
  return `${(confidence * 100).toFixed(0)}%`;
}

export function confidenceBand(confidence) {
  return confidence >= CONFIDENCE_THRESHOLD ? 'high' : 'low';
}
