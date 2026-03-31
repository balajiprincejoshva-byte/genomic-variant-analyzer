import { Variant } from '@/types';

export interface ComparisonResult {
  shared: Variant[];
  uniqueA: Variant[];
  uniqueB: Variant[];
  totalVariants: number;
  divergenceScore: number;
}

/**
 * Compares two Variant sets.
 * We define identity as matching position and altAllele strictly.
 */
export function compareSamples(sampleA: Variant[], sampleB: Variant[]): ComparisonResult {
  const shared: Variant[] = [];
  const uniqueA: Variant[] = [];
  const uniqueB: Variant[] = [...sampleB];

  sampleA.forEach(a => {
    // Find matching variant in B
    const matchIndex = uniqueB.findIndex(b => b.position === a.position && b.altAllele === a.altAllele);
    
    if (matchIndex > -1) {
      shared.push(a);
      // Remove from uniqueB pool since it's shared
      uniqueB.splice(matchIndex, 1);
    } else {
      uniqueA.push(a);
    }
  });

  const totalVariants = shared.length + uniqueA.length + uniqueB.length;
  // Divergence Score: What % of total variant events are unique? (100% = completely different, 0% = identical)
  const divergenceScore = totalVariants === 0 ? 0 : ((uniqueA.length + uniqueB.length) / totalVariants) * 100;

  return {
    shared,
    uniqueA,
    uniqueB,
    totalVariants,
    divergenceScore
  };
}
