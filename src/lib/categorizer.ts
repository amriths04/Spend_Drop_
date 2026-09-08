import type { CategorizationRule } from '../types';

export function categorizeTransactions<T extends { description: string }>(
  transactions: T[],
  rules: CategorizationRule[]
): (T & { bucketId: string | null })[] {
  return transactions.map(tx => {
    const matchingRule = rules.find(rule =>
      tx.description.toLowerCase().includes(rule.pattern.toLowerCase())
    );
    return {
      ...tx,
      bucketId: matchingRule?.bucketId ? matchingRule.bucketId : null,
    };
  });
}

export const DEFAULT_RULES: Omit<CategorizationRule, 'id' | 'bucketId'>[] = [
  { pattern: 'swiggy' },
  { pattern: 'zomato' },
  { pattern: 'uber eats' },
  { pattern: 'dominos' },
  { pattern: 'mcdonalds' },
  { pattern: 'starbucks' },
  { pattern: 'restaurant' },
  { pattern: 'cafe' },
  { pattern: 'amazon' },
  { pattern: 'flipkart' },
  { pattern: 'myntra' },
  { pattern: 'ajio' },
  { pattern: 'meesho' },
  { pattern: 'uber' },
  { pattern: 'ola' },
  { pattern: 'rapido' },
  { pattern: 'metro' },
  { pattern: 'petrol' },
  { pattern: 'fuel' },
  { pattern: 'electricity' },
  { pattern: 'broadband' },
  { pattern: 'airtel' },
  { pattern: 'jio' },
  { pattern: 'vodafone' },
  { pattern: 'insurance' },
  { pattern: 'netflix' },
  { pattern: 'spotify' },
  { pattern: 'hotstar' },
  { pattern: 'prime video' },
  { pattern: 'youtube' },
  { pattern: 'salary' },
  { pattern: 'interest' },
  { pattern: 'dividend' },
  { pattern: 'refund' },
];
