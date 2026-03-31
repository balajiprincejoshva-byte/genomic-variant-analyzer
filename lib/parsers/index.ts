import { Variant, MutationType } from '@/types';

export function parseFasta(content: string): { header: string; sequence: string } {
  let header = "";
  let sequenceParts: string[] = [];
  const lines = content.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('>')) {
      if (!header) header = trimmed.substring(1).trim();
    } else {
      sequenceParts.push(trimmed.toUpperCase());
    }
  }
  return {
    header: header || 'Unknown_Sequence',
    sequence: sequenceParts.join('').replace(/[^A-Z]/g, '')
  };
}

export function parseVcf(content: string): Variant[] {
  const lines = content.split('\n');
  const variants: Variant[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const parts = trimmed.split(/\s+/); // handle tabs or spaces
    if (parts.length < 5) continue;

    const [chrom, posStr, idStr, ref, alt] = parts;
    const pos = parseInt(posStr, 10);
    
    // Handle multiple alternate alleles by splitting them
    const alts = alt.split(',');
    
    for (const singleAlt of alts) {
      // Determine type (SNP, Insertion, Deletion)
      let type: MutationType = 'SNP';
      if (ref.length < singleAlt.length) {
        type = 'Insertion';
      } else if (ref.length > singleAlt.length) {
        type = 'Deletion';
      }

      const qual = parts[5];
      let confidence: 'High' | 'Medium' | 'Low' = 'Medium';
      if (qual && qual !== '.') {
         const qualNum = parseFloat(qual);
         if (qualNum > 50) confidence = 'High';
         else if (qualNum < 20) confidence = 'Low';
      }

      variants.push({
        id: idStr !== '.' && idStr && idStr !== '' ? idStr : `${chrom}:${pos}:${ref}>${singleAlt}`,
        position: pos,
        type,
        refAllele: ref,
        altAllele: singleAlt,
        confidence,
      });
    }
  }

  return variants;
}

export function cleanSequence(content: string): string {
  // basic check: only allow A, C, G, T, U, N and whitespace
  // strip formatting
  return content.replace(/[^acgtACGT]/g, '').toUpperCase();
}
