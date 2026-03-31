import { parseFasta, parseVcf, cleanSequence } from './parsers';
import { compareSequence } from './comparison';
import { annotateVariants } from './annotator';
import { generateInsights } from './interpreter';
import { DEMO_REFERENCE, DEMO_REGIONS } from '@/data/demo';
import { AnalysisSummary, Variant, ReferenceSequence, AnalysisSession } from '@/types';

/**
 * The Bioinformatics Pipeline Layer
 * Orchestrates parsing, normalization, LLAE comparison, and rule-based variant annotation.
 */
export async function runAnalysisPipeline(
  fileName: string, 
  content: string, 
  type: 'fasta' | 'vcf' | 'text',
  customReference?: ReferenceSequence
): Promise<AnalysisSession> {
  
  let variants: Variant[] = [];
  const referenceSeq = customReference?.sequence || DEMO_REFERENCE.sequence;

  if (type === 'vcf') {
    // VCF already contains variants
    variants = parseVcf(content);
  } else {
    // FASTA or Plain text requires alignment against reference via LLAE
    let querySeq = "";
    if (type === 'fasta') {
      const parsed = parseFasta(content);
      querySeq = parsed.sequence;
    } else {
      querySeq = cleanSequence(content);
    }
    
    variants = compareSequence(referenceSeq, querySeq);
  }

  // Annotation Engine
  const annotatedVariants = annotateVariants(variants, DEMO_REGIONS);

  // Derive Statistics
  const snpCount = annotatedVariants.filter(v => v.type === 'SNP').length;
  const insertionsCount = annotatedVariants.filter(v => v.type === 'Insertion').length;
  const deletionsCount = annotatedVariants.filter(v => v.type === 'Deletion').length;
  const seqLength = type === 'vcf' ? referenceSeq.length : (type === 'fasta' ? parseFasta(content).sequence.length : cleanSequence(content).length);

  const summary: AnalysisSummary = {
    fileName,
    totalVariants: annotatedVariants.length,
    snpCount,
    insertionsCount,
    deletionsCount,
    sequenceLength: seqLength
  };

  const insights = generateInsights(summary, annotatedVariants, seqLength);

  const session: AnalysisSession = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    inputType: type,
    summary,
    insights,
    variants: annotatedVariants
  };

  return session;
}
