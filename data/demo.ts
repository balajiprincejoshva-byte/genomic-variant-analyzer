import { AnnotationRegion, ReferenceSequence, Variant } from '../types';

// Random 1200bp sequence for demo purposes
// We load it from a helper file or define a mock one directly
export const DEMO_REFERENCE: ReferenceSequence = {
  id: "MOCK-1",
  description: "Mock synthetic sequence for Variant Analyzer Demo",
  sequence: "ATGCGTACGTTAGCTAGCTAGCTGATCGATCGTAGCTAGCTAGCTAGCTAGCTAGCTAGCTAGCTAGCTAGCTAGCTAGCTAGCTAG" // Will be overridden or used as a fallback
};

export const DEMO_REGIONS: AnnotationRegion[] = [
  { name: 'Gene A', start: 100, end: 350, type: 'CDS', strand: '+', product: 'Mock Protein Alpha' },
  { name: 'Promoter B', start: 400, end: 450, type: 'promoter', strand: '+', product: 'Control Region' },
  { name: 'Gene B', start: 450, end: 850, type: 'CDS', strand: '+', product: 'Mock Protein Beta' },
  { name: 'Intron 1', start: 850, end: 950, type: 'intron', strand: '-' },
  { name: 'Gene C', start: 950, end: 1150, type: 'CDS', strand: '-', product: 'Mock Protein Gamma' }
];

// Helper to get demo sequence data
export const getDemoSequence = async () => {
  const { DEMO_SEQUENCE } = await import('./demo-sequence');
  return DEMO_SEQUENCE;
};

// 1. Synthetic Cancer Segment (BRCA-like, high mutation density, frameshifts)
export const CANCER_VARIANTS: Variant[] = [
  ...Array.from({ length: 45 }).map((_, i) => ({
    id: `brca-var-snp-${i}`,
    position: 200 + i * 15,
    type: 'SNP' as const,
    refAllele: 'A',
    altAllele: 'T',
    gene: 'Gene A (BRCA-like)',
    effect: 'Missense',
    confidence: 'High' as const,
  })),
  { id: 'brca-var-fs-1', position: 600, type: 'Deletion' as const, refAllele: 'AG', altAllele: '-', gene: 'Gene B', effect: 'Frameshift', confidence: 'High' as const },
  { id: 'brca-var-ns-1', position: 850, type: 'SNP' as const, refAllele: 'C', altAllele: 'T', gene: 'Gene B', effect: 'Nonsense', confidence: 'High' as const }
];

// 2. Synthetic Viral Segment (Frequent SNPs, high divergence, but no structural indels)
export const VIRAL_VARIANTS: Variant[] = [
  ...Array.from({ length: 15 }).map((_, i) => ({
    id: `viral-var-snp-${i}`,
    position: 50 + i * 75,
    type: 'SNP' as const,
    refAllele: 'G',
    altAllele: 'A',
    gene: 'Spike Region',
    effect: i % 3 === 0 ? 'Missense' : 'Synonymous',
    confidence: 'Medium' as const,
  }))
];

// 3. Control Sample (Near perfect alignment, baseline noise)
export const CONTROL_VARIANTS: Variant[] = [
  { id: 'ctrl-1', position: 1050, type: 'SNP' as const, refAllele: 'T', altAllele: 'C', gene: 'Non-coding', effect: 'Intronic', confidence: 'Low' as const },
  { id: 'ctrl-2', position: 1100, type: 'Insertion' as const, refAllele: '-', altAllele: 'A', gene: 'Non-coding', effect: 'Intronic', confidence: 'Low' as const },
];

