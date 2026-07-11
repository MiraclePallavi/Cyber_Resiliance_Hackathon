export const SEV = {
  critical: { text: 'text-critical', bg: 'bg-critical/10', border: 'border-critical/20' },
  high:     { text: 'text-high',     bg: 'bg-high/10',     border: 'border-high/20'     },
  medium:   { text: 'text-medium',   bg: 'bg-medium/10',   border: 'border-medium/20'   },
  low:      { text: 'text-low',      bg: 'bg-low/10',      border: 'border-low/20'      },
}

export const STATUS = {
  open:          { text: 'text-critical', bg: 'bg-critical/10' },
  investigating: { text: 'text-info',     bg: 'bg-info/10'     },
  resolved:      { text: 'text-low',      bg: 'bg-low/10'      },
}

export const AGENTS = {
  behavior_agent:       'Behavior Engine',
  mitre_agent:          'MITRE Mapper',
  rag_agent:            'Threat Intelligence',
  prediction_agent:     'Prediction Engine',
  recommendation_agent: 'Recommendation Engine',
  correlation_agent:    'Correlation Engine',
}