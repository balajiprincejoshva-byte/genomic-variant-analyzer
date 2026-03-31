export type MutationType = 'SNP' | 'Insertion' | 'Deletion';

export interface Variant {
  id: string; // e.g., "chr1:12345:A>T"
  position: number;
  type: MutationType;
  refAllele: string;
  altAllele: string;
  gene?: string;
  effect?: string; // predicted effect
  notes?: string;
  confidence?: 'High' | 'Medium' | 'Low';
}

export interface AnnotationRegion {
  name: string;
  start: number;
  end: number;
  type: 'CDS' | 'promoter' | 'intron' | 'snRNA';
  strand?: '+' | '-';
  product?: string;
}

export interface AnalysisSummary {
  fileName: string;
  totalVariants: number;
  snpCount: number;
  insertionsCount: number;
  deletionsCount: number;
  sequenceLength: number;
}

export interface AnalysisInsight {
  id: string;
  type: 'critical' | 'informational' | 'warning';
  title: string;
  description: string;
}

export interface AnalysisSession {
  id: string; // unique uuid for the session
  timestamp: string; // iso string
  inputType: 'fasta' | 'vcf' | 'text';
  summary: AnalysisSummary;
  insights: AnalysisInsight[];
  variants: Variant[];
}

export interface ReferenceSequence {
  id: string;
  description: string;
  sequence: string; // The raw ACGT string
}
