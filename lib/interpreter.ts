import { Variant, AnalysisSummary, AnalysisInsight } from '@/types';

/**
 * AI-Assisted Interpretation Engine
 * Ingests mapped variant datasets and summarizes key demographic insights for research triage.
 */
export function generateInsights(summary: AnalysisSummary, variants: Variant[], sequenceLength: number): AnalysisInsight[] {
  const insights: AnalysisInsight[] = [];
  
  if (variants.length === 0) {
    insights.push({
      id: 'no-variants',
      type: 'informational',
      title: 'Genomic Homology Confirmed',
      description: 'The uploaded dataset maintains perfect parity with the reference sequence. No structural or point-level mutagenesis detected.'
    });
    return insights;
  }

  // 1. Mutation Density
  const density = variants.length / (sequenceLength / 1000); // variants per kb
  if (density > 50) {
    insights.push({
      id: 'high-density',
      type: 'critical',
      title: 'Hyper-Mutated Locus Identified',
      description: `Analysis indicates a region of extreme mutational density (${density.toFixed(1)} var/kb). Suggests severe genomic instability, hallmark evolutionary divergence, or potentially compromised replication fidelity.`
    });
  } else if (density > 10) {
    insights.push({
      id: 'mod-density',
      type: 'warning',
      title: 'Elevated Mutational Load',
      description: `Target presents a region of elevated mutational density (${density.toFixed(1)} var/kb), suggesting potential structural or functional evolutionary drift.`
    });
  } else {
    insights.push({
      id: 'low-density',
      type: 'informational',
      title: 'Baseline Sequence Fidelity',
      description: `Query exhibits highly conserved regional stability with negligible mutational drift (${density.toFixed(1)} var/kb).`
    });
  }

  // 2. High-Impact Mutations (Nonsense, Frameshifts)
  const highImpact = variants.filter(v => v.effect === 'Frameshift' || v.effect === 'Nonsense');
  if (highImpact.length > 0) {
    insights.push({
      id: 'high-impact',
      type: 'critical',
      title: 'Putative Protein Truncation Events',
      description: `Engine flagged critical structural disruptions (${highImpact.length} predicted frameshift/nonsense mutations). High probability of premature terminating codons leading to severe downstream phenotypic consequences.`
    });
  }

  // 3. SNP vs Indel ratio
  if (summary.insertionsCount + summary.deletionsCount > summary.snpCount) {
    insights.push({
      id: 'structural',
      type: 'warning',
      title: 'Extensive Indel Signatures',
      description: `Genomic alignment reveals a dominant pattern of structural indels relative to single nucleotide drift. Highly indicative of replication slippage or major cross-over errors.`
    });
  } else {
    insights.push({
      id: 'snps',
      type: 'informational',
      title: 'Point Mutation Dominance',
      description: `Variant landscape is heavily characterized by single nucleotide polymorphisms (accounting for >${((summary.snpCount / variants.length) * 100).toFixed(0)}% of divergence), typical of standard sequence deterioration.`
    });
  }

  // 4. Clinical Educational Disclaimer
  insights.push({
    id: 'disclaimer',
    type: 'informational',
    title: 'Research & Heuristic Scope Limitations',
    description: 'Predictions are strictly limited to structural interpolation against dummy coordinates. Designed for exploratory bioinformatics rendering—not parameterized for clinical utility.'
  });

  return insights;
}
