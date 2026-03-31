'use client';

import React, { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, FileText, AlertCircle, Loader2, Link as IconLink } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { runAnalysisPipeline } from '@/lib/pipeline';
import { useRouter } from 'next/navigation';

export function UploadPanel() {
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const { setSession } = useAppStore();
  const router = useRouter();

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase();
      let type: 'fasta' | 'vcf' | 'text' = 'text';
      
      if (ext === 'fasta' || ext === 'fa') type = 'fasta';
      else if (ext === 'vcf') type = 'vcf';
      else if (ext === 'txt') type = 'text';
      else {
        throw new Error('Unsupported file extension. Please upload .fasta, .vcf, or .txt');
      }

      const text = await file.text();
      const sessionObj = await runAnalysisPipeline(file.name, text, type);
      setSession(sessionObj);
      router.push('/analysis');
    } catch (err: any) {
      setError(err.message || 'Error processing file');
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const loadDemo = async (scenario: 'cancer' | 'viral' | 'control') => {
    setLoading(true);
    try {
      const { getDemoSequence, CANCER_VARIANTS, VIRAL_VARIANTS, CONTROL_VARIANTS } = await import('@/data/demo');
      const { generateInsights } = await import('@/lib/interpreter');
      const seq = await getDemoSequence();
      
      let variants = CONTROL_VARIANTS;
      let title = 'Control-Sample-Reference.vcf';
      
      if (scenario === 'cancer') {
         variants = CANCER_VARIANTS;
         title = 'Patient-BRCA-Tumor.vcf';
      } else if (scenario === 'viral') {
         variants = VIRAL_VARIANTS;
         title = 'Viral-Spike-Isolate.vcf';
      }

      const seqLength = 1200;
      
      const summary = {
        fileName: title,
        totalVariants: variants.length,
        snpCount: variants.filter(v => v.type === 'SNP').length,
        insertionsCount: variants.filter(v => v.type === 'Insertion').length,
        deletionsCount: variants.filter(v => v.type === 'Deletion').length,
        sequenceLength: seqLength
      };

      const insights = generateInsights(summary, variants, seqLength);

      const sessionObj = {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        inputType: 'vcf' as const,
        summary,
        insights,
        variants
      };

      setSession(sessionObj);
      router.push('/analysis');
    } catch (err) {
      setError('Failed to load demo data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg border-primary/20 bg-background/50 backdrop-blur">
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">
          Start Analysis
        </CardTitle>
        <CardDescription className="text-lg">
          Upload your sequence data to detect and annotate variants.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div 
          className={`relative flex flex-col items-center justify-center p-12 mt-4 border-2 border-dashed rounded-xl transition-all duration-200 ease-in-out cursor-pointer ${
            dragActive ? 'border-primary bg-primary/10 scale-[1.02]' : 'border-muted-foreground/30 hover:border-primary/50 hover:bg-muted/50'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept=".fasta,.fa,.vcf,.txt"
            onChange={handleChange}
          />
          
          {loading ? (
            <div className="flex flex-col items-center space-y-4">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <p className="text-muted-foreground font-medium">Processing sequence data...</p>
            </div>
          ) : (
            <>
              <div className="p-4 rounded-full bg-primary/10 mb-4">
                <Upload className="w-8 h-8 text-primary" />
              </div>
              <p className="text-lg font-semibold mb-1">Click to upload or drag & drop</p>
              <p className="text-sm text-muted-foreground mb-4">FASTA, VCF, or plain text sequence</p>
              <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                <FileText className="w-4 h-4" />
                <span>Max size: 50MB</span>
              </div>
            </>
          )}
        </div>

        {error && (
          <div className="mt-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start space-x-3 text-destructive">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p className="text-sm">{error}</p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col items-center bg-slate-900/50 border-t border-slate-800 pt-6 pb-6 text-sm">
        <p className="text-slate-400 mb-4 font-semibold uppercase tracking-wider text-xs">Try Preloaded Scenarios</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="outline" className="border-teal-500/30 text-teal-400 hover:bg-teal-950" onClick={() => loadDemo('cancer')} disabled={loading}>
            Synthetic Cancer Sample
          </Button>
          <Button variant="outline" className="border-amber-500/30 text-amber-400 hover:bg-amber-950" onClick={() => loadDemo('viral')} disabled={loading}>
            Viral Divergence Sample
          </Button>
          <Button variant="outline" className="border-blue-500/30 text-blue-400 hover:bg-blue-950" onClick={() => loadDemo('control')} disabled={loading}>
            Control Sample
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
