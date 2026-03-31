'use client';

import React, { useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Download, Printer, AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { VariantTable } from '@/components/dashboard/VariantTable';
import { SequenceViewer } from '@/components/dashboard/SequenceViewer';
import { SummaryCards } from '@/components/dashboard/SummaryCards';
import { AnalysisInsight } from '@/types';

export default function AnalysisPage() {
  const { session, reset } = useAppStore();
  const router = useRouter();

  useEffect(() => {
    if (!session) {
      router.push('/');
    }
  }, [session, router]);

  if (!session) return null;

  const { summary, variants, insights } = session;

  const exportCsv = () => {
    if (variants.length === 0) return;
    const header = ['ID', 'Position', 'Type', 'Ref', 'Alt', 'Gene', 'Effect', 'Confidence'].join(',');
    const rows = variants.map(v => 
      [v.id, v.position, v.type, v.refAllele, v.altAllele, v.gene || '', v.effect || '', v.confidence || ''].join(',')
    );
    const csvContent = "data:text/csv;charset=utf-8," + [header, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const a = document.createElement('a');
    a.setAttribute('href', encodedUri);
    a.setAttribute('download', `variants-${summary.fileName}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const RenderInsight = ({ insight }: { insight: AnalysisInsight }) => {
    const isCritical = insight.type === 'critical';
    const isWarning = insight.type === 'warning';
    
    return (
      <div className={`p-4 rounded-lg border flex items-start space-x-3 mb-3
        ${isCritical ? 'bg-rose-500/10 border-rose-500/30 text-rose-200 print:border-rose-300 print:text-rose-800' : ''}
        ${isWarning ? 'bg-amber-500/10 border-amber-500/30 text-amber-200 print:border-amber-300 print:text-amber-800' : ''}
        ${!isCritical && !isWarning ? 'bg-blue-500/10 border-blue-500/30 text-blue-200 print:border-blue-300 print:text-blue-800' : ''}
      `}>
         {isCritical ? <ShieldAlert className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-500" /> : 
          isWarning ? <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-500" /> : 
          <Info className="w-5 h-5 flex-shrink-0 mt-0.5 text-blue-500" />}
         <div>
            <h4 className="font-bold text-sm mb-1">{insight.title}</h4>
            <p className="text-sm opacity-90">{insight.description}</p>
         </div>
      </div>
    );
  };

  return (
    <main className="min-h-screen bg-slate-950 p-6 md:p-12 text-slate-50 print:bg-white print:text-black">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Web Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-6 border-b border-slate-800 print:hidden">
          <div>
            <Button variant="ghost" className="mb-2 -ml-3 text-slate-400 hover:text-white" onClick={() => { reset(); router.push('/'); }}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              New Analysis
            </Button>
            <h1 className="text-3xl font-extrabold tracking-tight">Analysis Dashboard</h1>
            <p className="text-slate-400 mt-1 text-sm bg-slate-900/50 inline-block px-3 py-1 rounded-full border border-slate-800">
              Session ID: <span className="font-mono text-teal-400 opacity-80">{session.id.split('-')[0]}</span> • Source: <span className="font-mono text-teal-400">{summary.fileName}</span>
            </p>
          </div>
          <div className="flex gap-3">
             <Button variant="outline" className="border-slate-700 bg-slate-900 hover:bg-slate-800" onClick={exportCsv}>
               <Download className="w-4 h-4 mr-2 text-teal-400" />
               Export CSV
             </Button>
             <Button variant="default" onClick={() => window.print()} className="bg-teal-600 hover:bg-teal-500 text-white font-semibold">
               <Printer className="w-4 h-4 mr-2" />
               Print PDF Report
             </Button>
          </div>
        </header>

        {/* Print Only Header (Elite Clinical Style) */}
        <div className="hidden print:block mb-8 pb-4 border-b-2 border-slate-300">
           <h1 className="text-4xl font-extrabold mb-2 tracking-tight uppercase">Variant Analysis Report</h1>
           <div className="grid grid-cols-2 gap-4 text-sm mt-4">
              <div>
                 <p className="font-bold text-slate-500 uppercase tracking-widest text-xs mb-1">Session Data</p>
                 <p>File: <span className="font-bold">{summary.fileName}</span></p>
                 <p>Date: {new Date(session.timestamp).toLocaleString()}</p>
                 <p>Reference Mapping Length: {summary.sequenceLength.toLocaleString()} bp</p>
              </div>
              <div>
                 <p className="font-bold text-slate-500 uppercase tracking-widest text-xs mb-1">Key Metrics</p>
                 <p>Total Anomalies: <span className="font-bold">{summary.totalVariants}</span></p>
                 <p>Point Mutations (SNPs): {summary.snpCount}</p>
                 <p>Structural Indels: {summary.insertionsCount + summary.deletionsCount}</p>
              </div>
           </div>
        </div>

        <SummaryCards />
        
        {/* Insights Engine */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <SequenceViewer />
          </div>
          
          <div className="md:col-span-1 flex flex-col">
            <Card className="flex-grow bg-slate-900 border-slate-800 print:bg-white print:border-slate-300 print:break-inside-avoid">
              <CardHeader className="pb-3 border-b border-slate-800/50 print:border-slate-200">
                <CardTitle className="text-lg flex items-center">
                   <ShieldAlert className="w-5 h-5 mr-2 text-teal-500" /> AI-Assisted Insights
                </CardTitle>
                <CardDescription className="text-xs print:text-black">
                   Auto-generated interpretive breakdown of the detected genomic profile.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4 space-y-2">
                 {insights.map(insight => (
                   <RenderInsight key={insight.id} insight={insight} />
                 ))}
                 
                 <div className="mt-6 pt-4 border-t border-slate-800/50 print:hidden text-xs text-slate-500">
                   This report is intended for research and educational use only. AI interpretations are phenomenological approximations and do not constitute clinical advice.
                 </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="print:break-before-auto mt-8">
          <VariantTable />
        </div>
        
        {/* Methodology & Limitations Panel */}
        <div className="mt-12 bg-slate-900 border border-slate-800 print:hidden text-slate-400 text-sm rounded-lg overflow-hidden">
          <details className="w-full group">
            <summary className="px-6 py-4 cursor-pointer hover:bg-slate-800/50 font-semibold tracking-wide uppercase text-xs text-slate-300 list-none flex justify-between items-center transition-colors">
              Methodology, Scope & Limitations
              <span className="transition group-open:rotate-180">▼</span>
            </summary>
            <div className="px-6 pb-6 pt-2 border-t border-slate-800/50">
              <div className="grid md:grid-cols-2 gap-8 mt-2">
                 <div>
                    <h4 className="font-bold text-teal-400 mb-2">Computational Methods</h4>
                    <ul className="list-disc leading-relaxed pl-5 space-y-1">
                      <li><strong>Alignment</strong>: Utilizes a Lightweight Local Alignment Engine (LLAE) inspired by pairwise comparison strategies utilizing scanning arrays, optimized strictly for low-gap, high-homology alignments. Highly divergent structural mapping is beyond the heuristic envelope.</li>
                      <li><strong>Functional Prediction</strong>: Anomalies are scored against pre-defined, dummy coding coordinates. Output reflects heuristic functional prediction based on positional framing mappings.</li>
                      <li><strong>Interpretation Engine</strong>: Phenotypic consequences (e.g. Synthetic Missense vs Frameshift) are inferred via simplified codon impact models, ignoring real splice-site or regulatory complexity networks.</li>
                    </ul>
                 </div>
                 <div>
                    <h4 className="font-bold text-rose-400 mb-2">Scope Constraints</h4>
                    <ul className="list-disc leading-relaxed pl-5 space-y-1">
                      <li><strong>Not Suitable for Clinical Diagnostics</strong>: Software predictions mapped over synthetic coordinates MUST NOT dictate or inform medical decisions.</li>
                      <li><strong>Local Limitations</strong>: Memory limits browsers to moderate payloads (≤50MB). Does not mimic enterprise-scale iterative BLAST, GATK tools, or Needleman-Wunsch implementations required for full mammalian whole-genome sequencing workflows.</li>
                      <li><strong>Goal</strong>: Solely engineered to demonstrate bioinformatics UX principles, frontend component architectures, and exploratory data reporting.</li>
                    </ul>
                 </div>
              </div>
            </div>
          </details>
        </div>

        <footer className="hidden print:block mt-12 pt-4 border-t border-slate-300 text-xs text-slate-500 italic text-center">
           This diagnostic report represents heuristics generated by the Genomic Variant Analyzer pipeline. It is strictly limited to research and exploratory applications and bears zero clinical credibility.
        </footer>
      </div>
    </main>
  );
}
