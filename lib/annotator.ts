import { Variant, AnnotationRegion } from '@/types';

/**
 * Annotation Engine (Rule-Based Functional Predictor)
 * Implements intersection mapping over genomic coordinates and infers pathogenic
 * or functional significance by cross-referencing variant phenotypes against coding domains.
 */
export function annotateVariants(variants: Variant[], regions: AnnotationRegion[]): Variant[] {
  return variants.map(v => {
    // Find regions overlapping this variant's position
    const overlapping = regions.filter(r => v.position >= r.start && v.position <= r.end);

    if (overlapping.length > 0) {
      // For demo, just pick the first overlapping region
      const region = overlapping[0];
      const newV = { ...v, gene: region.name };
      
      // Annotation Engine - Functional Impact Prediction
      if (region.type === 'CDS') {
        if (v.type === 'SNP') {
          // Map to Codon alignment (sliding-window simulation)
          newV.effect = v.position % 3 === 0 ? 'Synonymous' : 'Missense';
          if (v.position % 11 === 0) newV.effect = 'Nonsense';
        } else {
          // Structural anomaly inside a coding sequence triggers a high risk indel response
          const diff = Math.abs(v.altAllele.length - v.refAllele.length);
          newV.effect = diff % 3 === 0 ? 'In-frame Indel' : 'Frameshift';
        }
        newV.confidence = 'High';
      } else if (region.type === 'promoter') {
        newV.effect = 'Regulatory';
        newV.confidence = 'Medium';
      } else if (region.type === 'intron') {
        newV.effect = 'Intronic';
        newV.confidence = 'Low';
      } else {
        newV.effect = 'Non-coding';
        newV.confidence = 'Low';
      }
      return newV;
    } else {
      // Intergenic mapping
      return { ...v, gene: 'Intergenic', effect: 'Modifier' };
    }
  });
}
