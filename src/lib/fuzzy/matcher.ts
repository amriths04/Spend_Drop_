export interface RuleMatch {
  matched: boolean;
  ruleId?: string;
  pattern?: string;
  bucketId?: string | null;
  score: number;
}

export function fuzzyMatchRule(
  input: string,
  rules: { id: string; pattern: string; bucketId: string | null }[],
  threshold: number = 0.65
): RuleMatch {
  const normalizedInput = normalize(input);

  let bestMatch: { rule: typeof rules[0]; score: number } | null = null;

  for (const rule of rules) {
    const normalizedPattern = normalize(rule.pattern);
    const score = calculateSimilarity(normalizedInput, normalizedPattern);

    if (score >= threshold && (!bestMatch || score > bestMatch.score)) {
      bestMatch = { rule, score };
    }
  }

  if (bestMatch) {
    return {
      matched: true,
      ruleId: bestMatch.rule.id,
      pattern: bestMatch.rule.pattern,
      bucketId: bestMatch.rule.bucketId,
      score: bestMatch.score,
    };
  }

  return { matched: false, score: 0 };
}

function normalize(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
}

function calculateSimilarity(a: string, b: string): number {
  if (a === b) return 1;

  if (a.includes(b) || b.includes(a)) {
    const longer = a.length > b.length ? a : b;
    const shorter = a.length > b.length ? b : a;
    return 0.7 + 0.3 * (shorter.length / longer.length);
  }

  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;

  const distance = levenshteinDistance(a, b);
  return 1 - distance / maxLen;
}

function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[b.length][a.length];
}
