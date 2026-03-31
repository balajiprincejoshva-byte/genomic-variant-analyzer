'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, Loader2, GitMerge } from 'lucide-react';
import { runAnalysisPipeline } from '@/lib/pipeline';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/store';

export function ComparePanel() {
  const [loading, setLoading] = useState(false);
  const [fileA, setFileA] = useState<{name: string, text: string, type: 'fasta'|'vcf'|'text'} | null>(null);
  const [fileB, setFileB] = useState<{name: string, text: string, type: 'fasta'|'vcf'|'text'} | null>(null);
  const { setSession } = useAppStore(); // we will hack the session for comparison logic locally on the compare page, or store both. Actually, better pass via state or keep in local component state.
  const router = useRouter();

  const handleFileUpload = async (file: File, target: 'A' | 'B') => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    let type: 'fasta' | 'vcf' | 'text' = 'text';
    
    if (ext === 'fasta' || ext === 'fa') type = 'fasta';
    else if (ext === 'vcf') type = 'vcf';
    else if (ext === 'txt') type = 'text';

    const text = await file.text();
    if (target === 'A') setFileA({ name: file.name, text, type });
    else setFileB({ name: file.name, text, type });
  };

  const runCompare = () => {
    if (!fileA || !fileB) return;
    
    // Using localStorage as a dirty fast bus for the comparison data payload
    localStorage.setItem('compare_A_name', fileA.name);
    localStorage.setItem('compare_A_text', fileA.text);
    localStorage.setItem('compare_A_type', fileA.type);
    
    localStorage.setItem('compare_B_name', fileB.name);
    localStorage.setItem('compare_B_text', fileB.text);
    localStorage.setItem('compare_B_type', fileB.type);
    
    // Router push will re-trigger the page to read localStorage
    window.location.reload(); // Quick hack to trigger the compare page's useEffect
  };

  const loadCompareDemo = async () => {
    setLoading(true);
    const { getDemoSequence, CANCER_VARIANTS, VIRAL_VARIANTS } = await import('@/data/demo');
    
    // We can simulate parsing by storing mock VCFs or just handling it in the dashboard.
    // For demo, we'll store special keys.
    localStorage.setItem('demo_compare', 'true');
    window.location.reload();
  };

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-lg border-teal-500/20 bg-slate-900/50 backdrop-blur">
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-3xl font-bold text-slate-100 flex justify-center items-center gap-3">
          <GitMerge className="text-teal-400" /> Cross-Sample Comparison
        </CardTitle>
        <CardDescription className="text-lg text-slate-400">
          Upload two disparate datasets to generate a divergence score and overlap analysis.
        </CardDescription>
      </CardHeader>
      <CardContent className="mt-6 flex flex-col md:flex-row gap-6">
        {/* Sample A Dropzone */}
        <div className="flex-1 border-2 border-dashed border-slate-700 bg-slate-950/50 rounded-xl p-8 text-center relative hover:border-teal-500/50 transition-all cursor-pointer">
          <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => e.target.files && handleFileUpload(e.target.files[0], 'A')} />
          {fileA ? (
             <div className="text-teal-400 font-bold">{fileA.name} Ready</div>
          ) : (
             <>
               <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
               <p className="text-slate-300 font-semibold">Upload Sample A</p>
             </>
          )}
        </div>

        {/* Sample B Dropzone */}
        <div className="flex-1 border-2 border-dashed border-slate-700 bg-slate-950/50 rounded-xl p-8 text-center relative hover:border-violet-500/50 transition-all cursor-pointer">
          <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => e.target.files && handleFileUpload(e.target.files[0], 'B')} />
          {fileB ? (
             <div className="text-violet-400 font-bold">{fileB.name} Ready</div>
          ) : (
             <>
               <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
               <p className="text-slate-300 font-semibold">Upload Sample B</p>
             </>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-center bg-slate-950 border-t border-slate-800 pt-6">
        <Button 
           size="lg" 
           disabled={!fileA || !fileB || loading}
           onClick={runCompare}
           className="w-full md:w-auto px-12 bg-teal-600 hover:bg-teal-500 text-white font-bold tracking-widest uppercase transition-all shadow-[0_0_15px_rgba(13,148,136,0.3)] disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin w-5 h-5 mr-2" /> : <GitMerge className="w-5 h-5 mr-2" />}
          Execute Divergence Mapping
        </Button>

        <p className="mt-6 text-slate-500 text-xs text-center border-t border-slate-800 pt-4 w-full">
           Or instantly preview functionality testing: <br/> 
           <Button variant="link" className="text-teal-500" onClick={loadCompareDemo}>Compare Synthetic Cancer vs Viral Strain</Button>
        </p>
      </CardFooter>
    </Card>
  );
}
