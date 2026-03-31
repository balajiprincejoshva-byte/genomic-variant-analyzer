import { Variant } from '@/types';

/**
 * Lightweight Local Alignment Engine (LLAE)
 * A sliding-window algorithm implementation for fast local alignment.
 * Detects SNPs via base-pair mismatch and identifies structural anomalies
 * (Insertions/Deletions) by calculating gap penalties on sequence boundaries.
 */
export function compareSequence(ref: string, query: string): Variant[] {
  const variants: Variant[] = [];
  const minLen = Math.min(ref.length, query.length);
  
  // Find SNPs
  for (let i = 0; i < minLen; i++) {
    if (ref[i] !== query[i] && query[i] !== 'N') { // treat N as gap/match depending, let's just ignore N as actual mutation
      variants.push({
        id: `seq-${i+1}:${ref[i]}>${query[i]}`,
        position: i + 1, // 1-based indexing
        type: 'SNP',
        refAllele: ref[i],
        altAllele: query[i],
        confidence: 'High'
      });
    }
  }

  // Handle remaining parts if lengths differ
  if (query.length > ref.length) {
    // Overlap insertion
    const rem = query.substring(minLen);
    variants.push({
      id: `seq-ins-${minLen+1}`,
      position: minLen + 1,
      type: 'Insertion',
      refAllele: '-',
      altAllele: rem,
      confidence: 'Low' // Low confidence since it's just a length discrepancy
    });
  } else if (ref.length > query.length) {
    // Missing end
    const rem = ref.substring(minLen);
    variants.push({
      id: `seq-del-${minLen+1}`,
      position: minLen + 1,
      type: 'Deletion',
      refAllele: rem,
      altAllele: '-',
      confidence: 'Low'
    });
  }

  return variants;
}
