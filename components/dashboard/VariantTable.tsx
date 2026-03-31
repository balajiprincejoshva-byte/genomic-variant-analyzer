'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search } from 'lucide-react';

export function VariantTable() {
  const { session } = useAppStore();
  const [filter, setFilter] = useState('');

  if (!session || session.variants.length === 0) return null;

  const { variants } = session;

  const filteredVariants = variants.filter(v => 
    v.id.toLowerCase().includes(filter.toLowerCase()) || 
    v.gene?.toLowerCase().includes(filter.toLowerCase()) ||
    v.effect?.toLowerCase().includes(filter.toLowerCase()) ||
    v.type.toLowerCase().includes(filter.toLowerCase())
  );

  const getConfidenceColor = (conf?: string) => {
    switch(conf) {
      case 'High': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'Medium': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'Low': return 'bg-red-500/10 text-red-500 border-red-500/20';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };

  return (
    <Card className="bg-slate-900 border-border print:break-inside-auto print:bg-white print:border-slate-300">
      <CardHeader className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0 print:hidden">
        <CardTitle>Variant Catalog</CardTitle>
        <div className="relative w-full md:w-64">
           <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
           <Input 
             placeholder="Search variants, genes, effects..." 
             className="pl-8 bg-slate-950/50 border-slate-800"
             value={filter}
             onChange={(e) => setFilter(e.target.value)}
           />
        </div>
      </CardHeader>
      
      {/* Print Only Header */}
      <div className="hidden print:block p-6 pb-2">
         <h2 className="text-2xl font-bold">Variant Catalog</h2>
         <p className="text-sm">Tabular list of all detected anomalies against the reference sequence.</p>
      </div>

      <CardContent>
        <div className="rounded-md border border-slate-800 print:border-slate-300 overflow-hidden">
          <Table className="print:text-black">
            <TableHeader className="bg-slate-950/50 print:bg-slate-100">
              <TableRow className="border-slate-800 print:border-slate-300">
                <TableHead className="w-[100px]">ID</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Position</TableHead>
                <TableHead>Change</TableHead>
                <TableHead>Gene Context</TableHead>
                <TableHead>Effect</TableHead>
                <TableHead>Confidence</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredVariants.slice(0, 100).map((variant) => (
                <TableRow key={variant.id} className="border-slate-800 print:border-slate-300 hover:bg-slate-800/50">
                  <TableCell className="font-mono text-xs">{variant.id}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`
                      ${variant.type === 'SNP' ? 'text-emerald-400 border-emerald-400/30' : ''}
                      ${variant.type === 'Insertion' ? 'text-amber-400 border-amber-400/30' : ''}
                      ${variant.type === 'Deletion' ? 'text-red-400 border-red-400/30' : ''}
                      print:border-none print:text-black
                    `}>
                      {variant.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono">{variant.position.toLocaleString()}</TableCell>
                  <TableCell className="font-bold text-slate-300 print:text-black">
                    {variant.type === 'Deletion' ? (
                       <span className="line-through text-red-400 print:text-red-600">{variant.refAllele}</span>
                    ) : variant.type === 'Insertion' ? (
                    <span className="text-amber-400 print:text-amber-700">+{variant.altAllele}</span>
                  ) : (
                    <span>{variant.refAllele} <span className="text-muted-foreground mx-1">→</span> <span className="text-emerald-400 print:text-emerald-700">{variant.altAllele}</span></span>
                  )}
                  </TableCell>
                  <TableCell>{variant.gene || '-'}</TableCell>
                  <TableCell>{variant.effect || '-'}</TableCell>
                  <TableCell>
                     <Badge variant="outline" className={`${getConfidenceColor(variant.confidence)} print:border-none print:bg-transparent`}>
                       {variant.confidence || 'Medium'}
                     </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {filteredVariants.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        
        {filteredVariants.length > 100 && (
          <p className="text-xs text-muted-foreground mt-4 italic print:hidden">
            Showing first 100 items of {filteredVariants.length}. Please use the CSV export for the full datasets.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
