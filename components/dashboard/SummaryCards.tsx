'use client';

import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Type, ListMinus, ListPlus } from 'lucide-react';

export function SummaryCards() {
  const { session } = useAppStore();
  
  if (!session) return null;
  const { summary } = session;

  const density = summary.totalVariants / (summary.sequenceLength / 1000);
  let densityTag = 'Stable';
  let densityColor = 'text-blue-500';
  
  if (density > 50) {
    densityTag = 'Extreme Load';
    densityColor = 'text-rose-500';
  } else if (density > 10) {
    densityTag = 'High Load';
    densityColor = 'text-amber-500';
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 print:text-black">
      {/* THE KILLER METRIC */}
      <Card className="bg-slate-900 border-slate-800 print:bg-white print:border-slate-300 transform transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(45,212,191,0.15)] hover:border-teal-500/50">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-bold text-slate-400 uppercase tracking-wider">Mutation Load</CardTitle>
          <Activity className={`h-4 w-4 ${densityColor}`} />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{density.toFixed(1)}</div>
          <p className={`text-xs mt-1 font-semibold ${densityColor}`}>{densityTag} <span className="text-muted-foreground font-normal ml-1">(var/kb)</span></p>
        </CardContent>
      </Card>

      <Card className="bg-slate-900 border-slate-800 print:bg-white print:border-slate-300">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-slate-400">Total Variants</CardTitle>
          <ListPlus className="h-4 w-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{summary.totalVariants}</div>
          <p className="text-xs text-muted-foreground mt-1 text-blue-400">Total detected changes</p>
        </CardContent>
      </Card>
      
      <Card className="bg-slate-900 border-slate-800 print:bg-white print:border-slate-300">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-slate-400">SNPs</CardTitle>
          <Type className="h-4 w-4 text-emerald-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{summary.snpCount}</div>
          <p className="text-xs text-muted-foreground mt-1 text-emerald-500 font-medium">Single Nucleotide Points</p>
        </CardContent>
      </Card>

      <Card className="bg-slate-900 border-slate-800 print:bg-white print:border-slate-300">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-slate-400">Insertions</CardTitle>
          <Type className="h-4 w-4 text-amber-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{summary.insertionsCount}</div>
          <p className="text-xs text-muted-foreground mt-1 text-amber-500 font-medium">Added base pairs</p>
        </CardContent>
      </Card>

      <Card className="bg-slate-900 border-slate-800 print:bg-white print:border-slate-300">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-slate-400">Deletions</CardTitle>
          <ListMinus className="h-4 w-4 text-red-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{summary.deletionsCount}</div>
          <p className="text-xs text-muted-foreground mt-1 text-red-500 font-medium">Removed base pairs</p>
        </CardContent>
      </Card>
    </div>
  );
}
