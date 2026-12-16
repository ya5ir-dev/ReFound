export const REASONS = {
  "no-market-need": "No market need",
  "ran-out-of-cash": "Ran out of cash",
  competition: "Outcompeted",
  "bad-unit-economics": "Bad unit economics",
  "regulation-legal": "Regulation / legal",
  "team-conflict": "Team / founder issues",
  fraud: "Fraud",
  "bad-timing": "Bad timing",
  "product-flaws": "Product flaws",
  "scaled-too-fast": "Scaled too fast",
  "pivot-failed": "Failed pivot",
  "acquired-and-shut": "Acquired & shut down",
} as const;

export type Reason = keyof typeof REASONS;
export const REASON_KEYS = Object.keys(REASONS) as Reason[];
export const isReason = (r: string): r is Reason => r in REASONS;

export const INDUSTRIES = [
  "Consumer apps",
  "E-commerce",
  "Fintech",
  "Hardware",
  "Food & delivery",
  "Health",
  "Edtech",
  "Mobility",
  "Crypto",
  "B2B / SaaS",
  "Cybersecurity",
  "Media & entertainment",
  "Social",
  "Real estate",
  "Travel",
  "Other",
] as const;
