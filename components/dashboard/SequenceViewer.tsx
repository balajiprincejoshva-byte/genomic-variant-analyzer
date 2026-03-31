'use client';

import React, { useMemo } from 'react';
import { useAppStore } from '@/lib/store';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';

export function SequenceViewer() {
  const { session } = useAppStore();

  if (!session || session.variants.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-muted-foreground italic">
        No anomalous sequences detected against local reference mapping.
      </div>
    );
  }

  const { variants, summary } = session;

  // 1. Distribution Chart Data
  const distributionData = [
    { name: 'SNPs', value: summary.snpCount, color: '#10b981' }, // emerald
    { name: 'Insertions', value: summary.insertionsCount, color: '#f59e0b' }, // amber
    { name: 'Deletions', value: summary.deletionsCount, color: '#ef4444' } // red
  ].filter(d => d.value > 0);

  // 2. Genome Track Data
  const scatterData = variants.map(v => ({
    id: v.id,
    position: v.position,
    type: v.type,
    yVal: v.type === 'SNP' ? 1 : v.type === 'Insertion' ? 2 : 0,
    effect: v.effect,
    refAlt: `${v.refAllele}>${v.altAllele}`
  }));

  // 3. Density Heat Strip Data (bucket variants into 50 equal bins)
  const BUCKETS = 50;
  const bucketSize = Math.ceil(summary.sequenceLength / BUCKETS);
  const densityBins = new Array(BUCKETS).fill(0);
  variants.forEach(v => {
    const binIdx = Math.min(Math.floor(v.position / bucketSize), BUCKETS - 1);
    densityBins[binIdx]++;
  });
  
  const maxDensity = Math.max(...densityBins);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 border border-slate-800 p-3 rounded-md shadow-[0_0_20px_rgba(20,184,166,0.15)] z-50">
          <p className="font-bold text-slate-100">{data.type} @ Pos {data.position.toLocaleString()}</p>
          <p className="text-slate-400 text-sm font-mono mt-1">{data.refAlt}</p>
          <p className="text-teal-400 text-xs font-semibold mt-1 px-2 py-0.5 bg-teal-950/50 rounded inline-block uppercase tracking-wider">{data.effect}</p>
        </div>
      );
    }
    return null;
  };

  const getVariantColor = (type: string) => {
    switch (type) {
      case 'SNP': return '#10b981'; // emerald-500
      case 'Insertion': return '#f59e0b'; // amber-500
      case 'Deletion': return '#ef4444'; // red-500
      default: return '#3b82f6';
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full print:text-black">
      
      {/* Top Tier: Distribution & Heat Strip */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Variant Distribution */}
        <div className="col-span-1 border border-slate-800 bg-slate-950/50 rounded-lg p-4 flex flex-col items-center">
           <h3 className="text-sm font-bold text-slate-400 mb-2 w-full uppercase tracking-wider">Mutation Distribution</h3>
           <div className="h-40 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie
                   data={distributionData}
                   cx="50%"
                   cy="50%"
                   innerRadius={40}
                   outerRadius={60}
                   paddingAngle={5}
                   dataKey="value"
                 >
                   {distributionData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={entry.color} />
                   ))}
                 </Pie>
                 <RechartsTooltip contentStyle={{backgroundColor: '#0f172a', borderColor: '#1e293b'}} itemStyle={{color: '#f8fafc'}} />
                 <Legend verticalAlign="bottom" height={20} iconType="circle" wrapperStyle={{fontSize: '12px', color: '#94a3b8'}} />
               </PieChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* Heat Strip */}
        <div className="col-span-2 border border-slate-800 bg-slate-950/50 rounded-lg p-4 flex flex-col">
           <h3 className="text-sm font-bold text-slate-400 mb-4 w-full uppercase tracking-wider">Density Heatmap Track</h3>
           <div className="flex-grow flex items-center w-full px-2">
              <div className="w-full h-12 flex rounded-sm overflow-hidden bg-slate-900 border border-slate-800">
                {densityBins.map((count, idx) => {
                   const intensity = maxDensity === 0 ? 0 : count / maxDensity;
                   // Use a teal-to-rose color scale conceptually, simplified via opacity over a base cyan
                   return (
                     <div 
                       key={idx} 
                       className="h-full flex-1 transition-all duration-300 hover:brightness-150"
                       style={{ 
                         backgroundColor: count > 0 ? `rgba(45, 212, 191, ${Math.max(0.2, intensity)})` : 'transparent',
                         borderRight: '1px solid rgba(255,255,255,0.02)'
                       }}
                       title={`Region ${idx * bucketSize} - ${(idx+1)*bucketSize}bp: ${count} variants`}
                     />
                   )
                })}
              </div>
           </div>
           <div className="flex justify-between text-xs text-slate-500 mt-2 px-2">
             <span>0 bp</span>
             <span>{(summary.sequenceLength / 1000).toFixed(1)}k bp</span>
           </div>
        </div>
      </div>

      {/* Main Genome Track */}
      <div className="w-full border border-slate-800 bg-slate-950/50 rounded-lg p-4">
        <h3 className="text-sm font-bold text-slate-400 mb-2 w-full uppercase tracking-wider">Detailed Marker Track</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.6} vertical={false}/>
              <XAxis 
                type="number" 
                dataKey="position" 
                name="Position" 
                domain={[0, summary.sequenceLength]} 
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickLine={false}
                tickFormatter={(val) => `${(val / 1000).toFixed(1)}k`}
              />
              <YAxis 
                type="number" 
                dataKey="yVal" 
                name="Type" 
                domain={[-0.5, 2.5]}
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 11, fontWeight: 'bold' }}
                tickLine={false}
                tickFormatter={(val) => {
                  if (val === 1) return 'SNP';
                  if (val === 2) return 'INS';
                  if (val === 0) return 'DEL';
                  return '';
                }}
              />
              <RechartsTooltip cursor={{ strokeDasharray: '3 3', stroke: '#334155' }} content={<CustomTooltip />} />
              <Scatter name="Variants" data={scatterData} fill="#8884d8">
                 {scatterData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getVariantColor(entry.type)} />
                 ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
