'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Split, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ComparePanel } from '@/components/compare/ComparePanel';
import { compareSamples, ComparisonResult } from '@/lib/comparison-engine';
import { Variant } from '@/types';
import { runAnalysisPipeline } from '@/lib/pipeline';
import { CANCER_VARIANTS, VIRAL_VARIANTS } from '@/data/demo';

export default function ComparePage() {
  const router = useRouter();
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [stateRef, setStateRef] = useState<{nameA: string, nameB: string}>({nameA: 'Sample A', nameB: 'Sample B'});

  useEffect(() => {
    const handleLocalCache = async () => {
      const demoFlag = localStorage.getItem('demo_compare');
      if (demoFlag) {
        setLoading(true);
        // Clean flags
        localStorage.removeItem('demo_compare');
        setStateRef({nameA: 'Patient BRCA Tumor (Synthetic)', nameB: 'Spike Viral Divergence (Synthetic)'});
        
        // Execute math explicitly on the mock datasets
        const engineResult = compareSamples(CANCER_VARIANTS, VIRAL_VARIANTS);
        setResult(engineResult);
        setLoading(false);
      }
    };
    handleLocalCache();
  }, []);

  if (!result) {
    return (
      <main className="min-h-screen bg-slate-950 p-6 md:p-12 text-slate-50 flex flex-col items-center">
        <header className="w-full max-w-5xl flex justify-start mb-8">
           <Button variant="ghost" className="text-slate-400 hover:text-white -ml-4" onClick={() => router.push('/')}>
             <ArrowLeft className="w-4 h-4 mr-2" />
             Back to Main Menu
           </Button>
        </header>

        {loading ? (
           <div className="flex-1 flex flex-col items-center justify-center space-y-4">
             <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin shadow-[0_0_20px_rgba(20,184,166,0.3)]"></div>
             <p className="text-xl font-mono text-teal-400 animate-pulse tracking-widest">EXECUTING PAIRWISE CORRELATION...</p>
           </div>
        ) : (
           <ComparePanel />
        )}
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 md:p-12 text-slate-50">
      <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
        
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-6 border-b border-slate-800">
          <div>
            <Button variant="ghost" className="mb-2 -ml-3 text-slate-400 hover:text-white" onClick={() => setResult(null)}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Reset Comparison
            </Button>
            <h1 className="text-3xl font-extrabold tracking-tight flex items-center">
              <Split className="mr-3 text-teal-500" /> Genomic Discrepancy Matrix
            </h1>
            <p className="text-slate-400 mt-1 text-sm bg-slate-900/50 inline-block px-3 py-1 rounded-full border border-slate-800">
               Cross-referencing: <span className="font-mono text-teal-400">{stateRef.nameA}</span> vs <span className="font-mono text-violet-400">{stateRef.nameB}</span>
            </p>
          </div>
        </header>

        {/* Top Tier: Divergence Score */}
        <div className="grid md:grid-cols-3 gap-6">
           <Card className="bg-slate-900 border-slate-800 shadow-[0_0_20px_rgba(20,184,166,0.05)] border-l-4 border-l-teal-500">
              <CardHeader className="pb-2">
                 <CardTitle className="text-xs tracking-widest text-slate-400 uppercase font-bold">Total Overlap</CardTitle>
              </CardHeader>
              <CardContent>
                 <div className="text-4xl font-extrabold text-slate-100">{result.shared.length}</div>
                 <p className="text-xs text-teal-500 mt-1 flex items-center"><CheckCircle2 className="w-3 h-3 mr-1"/> Strictly shared identical variants</p>
              </CardContent>
           </Card>

           <Card className="bg-slate-900 border-slate-800 border-l-4 border-l-violet-500 group transition-all hover:bg-slate-800/80">
              <CardHeader className="pb-2">
                 <CardTitle className="text-xs tracking-widest text-slate-400 uppercase font-bold">Disjoint Nodes</CardTitle>
              </CardHeader>
              <CardContent>
                 <div className="text-4xl font-extrabold text-slate-100">{result.uniqueA.length + result.uniqueB.length}</div>
                 <p className="text-xs text-violet-400 mt-1">Unique single-strain traits</p>
              </CardContent>
           </Card>

           {/* Killer Metric */}
           <Card className="bg-slate-900 border-slate-800 border-l-4 border-l-rose-500 transform transition-transform hover:scale-105">
              <CardHeader className="pb-2">
                 <CardTitle className="text-xs tracking-widest text-slate-400 uppercase font-bold text-rose-500">Calculated Divergence</CardTitle>
              </CardHeader>
              <CardContent>
                 <div className="text-4xl font-extrabold text-rose-500">{result.divergenceScore.toFixed(2)}%</div>
                 <p className="text-xs text-rose-400/80 mt-1 flex items-center"><AlertCircle className="w-3 h-3 mr-1"/> Dissimilarity percentage across datasets</p>
              </CardContent>
           </Card>
        </div>

        {/* Split UI Lists */}
        <div className="grid md:grid-cols-2 gap-8">
           <div className="border border-slate-800 rounded-lg p-6 bg-slate-900/50 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/10 rounded-bl-[100px] pointer-events-none" />
             <h3 className="font-bold text-teal-400 text-lg border-b border-teal-500/20 pb-2 mb-4">Unique to Sample A</h3>
             <ul className="space-y-2 text-sm font-mono text-slate-300">
                {result.uniqueA.slice(0,10).map(v => (
                  <li key={v.id} className="p-2 bg-slate-950/50 rounded flex justify-between border-l-2 border-teal-500 line-clamp-1">
                     <span>Pos {v.position}</span> <span>{v.refAllele}→{v.altAllele}</span>
                  </li>
                ))}
                {result.uniqueA.length === 0 && <span className="italic opacity-50 text-sans">Complete Homology (No unique elements)</span>}
             </ul>
           </div>

           <div className="border border-slate-800 rounded-lg p-6 bg-slate-900/50 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/10 rounded-bl-[100px] pointer-events-none" />
             <h3 className="font-bold text-violet-400 text-lg border-b border-violet-500/20 pb-2 mb-4">Unique to Sample B</h3>
             <ul className="space-y-2 text-sm font-mono text-slate-300">
                {result.uniqueB.slice(0,10).map(v => (
                  <li key={v.id} className="p-2 bg-slate-950/50 rounded flex justify-between border-l-2 border-violet-500 line-clamp-1">
                     <span>Pos {v.position}</span> <span>{v.refAllele}→{v.altAllele}</span>
                  </li>
                ))}
                {result.uniqueB.length === 0 && <span className="italic opacity-50 text-sans">Complete Homology (No unique elements)</span>}
             </ul>
           </div>
        </div>

      </div>
    </main>
  );
}
