# Genomic Variant Analyzer 🧬

**A High-Performance, Client-Side Bioinformatics Pipeline for Genomic Divergence Mapping**

![Genomic Variant Analyzer Demo](./demo.gif) *(Add your Demo GIF here)*

The Genomic Variant Analyzer is a biotech-grade web platform engineered to process raw sequence data, map anomalous divergence against a reference genome, and generate sophisticated, research-oriented interpretation reports.

It is built entirely as a zero-latency, client-side application to ensure strict data privacy when handling synthetic or mock FASTA/VCF file types.

---

## ⚡ Key Features

- **Lightweight Local Alignment Engine (LLAE)**: A highly-optimized sliding-window heuristic algorithm that rapidly correlates query sequences against a dummy reference genome without requiring backend cluster compute.
- **Rule-Based Annotation Matrix**: Maps structural deviations (SNPs, Insertions, Deletions) against parameterized positional markers, evaluating confidence and phenotypic impact (e.g., Synthetic Missense vs Frameshift).
- **AI-Assisted Insight Interpolation**: Semantically translates raw arrays of statistical data into academic interpretations (Mutation Density Load, Divergent Node Analysis).
- **Genomic Discrepancy Matrix (Comparison Mode)**: An isolated dual-upload engine capable of computing identical intersects and independent divergence factors between Sample A and Sample B.
- **Elite Diagnostic Reporting**: A print-optimized rendering subsystem (`window.print()`) that structures results into black-and-white, research-ready documentation exports.

---

## 🧮 Architecture Overview

```mermaid
graph TD;
    A[Upload Boundary <br/> FASTA / VCF] --> B{Parser Orchestrator};
    B --> C[LLAE Alignment Engine];
    B --> D[Direct VCF Extraction];
    C --> E[Heuristic Annotation Engine];
    D --> E;
    E --> F[Analysis Session Context];
    F --> G[Recharts Visualization Engine];
    F --> H[AI Insight Engine];
    F --> I[Persistence <br/> LocalStorage];
```

---

## 🧪 Included Synthetic Scenarios

For rapid platform evaluation, the system defaults with three pre-calculated pipelines designed to test visual density mappings:
1. **Patient BRCA Tumor (Synthetic Cancer Variant)**: Demonstrates heavy structural degradation, extreme mutation load, and numerous critical frameshifting endpoints.
2. **Spike Divergence (Viral Isolate)**: Demonstrates steady mutational drift exclusively constrained to non-structural Single Nucleotide Polymorphisms (SNPs).
3. **Control Strain**: A nearly homologous mapping designed to show baseline variance artifacts.

---

## 💻 Technical Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript (Strict Schema Typing)
- **State Management**: Zustand (Integrated local caching)
- **Visualization**: Recharts & Custom DOM Interpolation Arrays
- **Styling**: Tailwind CSS v4 (Custom `oklch` Deep Navy & Scientific Neon tokens)
- **UI Architecture**: shadcn/ui + Radix Primitives

---

## ⚠️ Methodology Scope & Limitations

This software is strictly designed for **educational, exploratory, and portfolio demonstration purposes**. It is *not* parameterized for medical analysis.
- **Diagnostics**: Predictions mapped over synthetic coordinates MUST NOT dictate or inform clinical decisions.
- **Algorithmic Complexity**: The LLAE is designed for frontend demonstration. It does not mimic Enterprise-scale Burrows-Wheeler Transform (BWT) indexing or Needleman-Wunsch implementations required for Whole Genome Sequencing workloads.
- **Scale**: Due to browser memory limits, sequence payloads should remain under 50MB.

---

## 🚀 Future Scope Implementation Maps

1. **WebWorker Offloading**: Isolating the `LLAE` to dedicated WebWorkers to calculate highly divergent multi-megabase payloads without blocking the UI thread.
2. **IGV.js Integration**: Upgrading the simple density heatmap to an embedded Integrative Genomics Viewer for real `.bam`/`.fasta` rendering.
3. **ClinVar API Layer**: Hooking the `Annotation Engine` to query real clinical databases for dynamically matched SNP confidence data.
