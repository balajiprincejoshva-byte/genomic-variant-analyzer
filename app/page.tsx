'use client';

import { UploadPanel } from '@/components/upload/UploadPanel';
import { Network, Database, Zap, Cpu, ArrowRight, Activity, ShieldAlert, Split, FileSearch, ChartColumn, Dna } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 flex flex-col pt-12">
      <div className="container mx-auto px-4 text-center max-w-5xl flex-grow">
        
        <header className="mb-12">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-blue-900/30 rounded-full rings-4 ring-blue-500/10">
              <Dna className="w-16 h-16 text-blue-400" />
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-indigo-400 to-teal-400 bg-clip-text text-transparent mb-6">
            Genomic Variant Analyzer
          </h1>
          <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
            Upload FASTA/VCF files, map anomalies against reference genomic coordinates, and automatically interpret phenotypic disruptions via structural heuristic prediction.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" className="w-full sm:w-auto text-lg px-8 bg-teal-600 hover:bg-teal-500 rounded-full font-semibold tracking-wide" onClick={() => document.getElementById('upload-section')?.scrollIntoView({ behavior: 'smooth' })}>
              Start Single Session Analysis
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg px-8 border-teal-500/50 text-teal-400 hover:bg-teal-950 rounded-full font-semibold tracking-wide" onClick={() => window.location.href = '/compare'}>
              <Split className="w-5 h-5 mr-2" /> Launch Comparison Matrix
            </Button>
          </div>

          <p className="mt-8 text-sm text-slate-500 max-w-xl mx-auto italic flex items-center justify-center">
            <ShieldAlert className="w-4 h-4 mr-2" />
            Not intended for clinical diagnostics. Predictions mapped strictly for research and exploratory education.
          </p>
        </header>

        <section className="mb-12" id="upload-section">
          <UploadPanel />
        </section>

        <section className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-16 text-left">
          <div className="p-6 bg-slate-900 rounded-xl border border-slate-800">
            <FileSearch className="w-10 h-10 text-teal-400 mb-4" />
            <h3 className="text-xl font-bold mb-2">Multi-Format Parsing</h3>
            <p className="text-slate-400 text-sm">
              Upload FASTA sequences, VCF files, or plain text strings. We instantly normalize and interpret your files.
            </p>
          </div>
          <div className="p-6 bg-slate-900 rounded-xl border border-slate-800">
            <ChartColumn className="w-10 h-10 text-indigo-400 mb-4" />
            <h3 className="text-xl font-bold mb-2">Deep Visualization</h3>
            <p className="text-slate-400 text-sm">
              View rich distributions of SNPs, indels, and structural variants mapped over a genome reference track.
            </p>
          </div>
          <div className="p-6 bg-slate-900 rounded-xl border border-slate-800 backdrop-blur-sm bg-slate-900/60 shadow-lg shadow-teal-900/10">
            <ShieldAlert className="w-10 h-10 text-rose-400 mb-4" />
            <h3 className="text-xl font-bold mb-2">Rule-Based Predictor</h3>
            <p className="text-slate-400 text-sm">
              Classify biological impact (Missense, Synonymous, Frameshift) using our high-confidence annotation engine.
            </p>
          </div>
        </section>
      </div>

      <footer className="mt-auto py-8 text-center text-slate-500 text-sm border-t border-slate-800/50 bg-slate-900/50">
        <p className="mb-2 max-w-lg mx-auto px-4">
          <strong>Disclaimer:</strong> This application is a research and educational utility. It is not intended for clinical, medical, or diagnostic usage. 
        </p>
        <p>Built for the Biotech Portfolio • Next.js + Tailwind + shadcn</p>
      </footer>
    </main>
  );
}
