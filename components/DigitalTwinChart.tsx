
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { PKPoint } from '../types';
import { motion } from 'framer-motion';

interface DigitalTwinChartProps {
  data: PKPoint[];
  drugName: string;
}

const DigitalTwinChart: React.FC<DigitalTwinChartProps> = ({ data, drugName }) => {
  const toxicThreshold = data[0].toxic_threshold;
  
  return (
    <div className="w-full h-[300px] bg-black/20 rounded-xl border border-white/5 p-4 relative overflow-hidden">
        {/* Glowing Background Effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-full bg-purple-500/5 blur-3xl pointer-events-none"></div>

        <div className="flex justify-between items-center mb-4">
             <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                Digital Twin • Pharmacokinetic Simulation (24h)
             </h4>
             <div className="flex space-x-4">
                <div className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-cyan-400 mr-2"></div>
                    <span className="text-[10px] text-gray-400 uppercase">Population Mean</span>
                </div>
                <div className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-pink-500 mr-2 shadow-[0_0_5px_#ec4899]"></div>
                    <span className="text-[10px] text-pink-400 uppercase font-bold">Patient Phenotype</span>
                </div>
             </div>
        </div>

        <ResponsiveContainer width="100%" height="85%">
          <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorNormal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorPatient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ec4899" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="hour" stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} />
            <YAxis stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} />
            <Tooltip 
                contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', color: '#e4e4e7', borderRadius: '8px', fontSize: '12px' }}
                itemStyle={{ padding: 0 }}
            />
            
            {/* Safe Zone / Toxic Threshold Line */}
            <ReferenceLine y={toxicThreshold} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'top', value: 'TOXICITY THRESHOLD', fill: '#ef4444', fontSize: 10 }} />

            <Area 
                type="monotone" 
                dataKey="concentration_normal" 
                stroke="#22d3ee" 
                fillOpacity={1} 
                fill="url(#colorNormal)" 
                strokeWidth={2}
            />
            <Area 
                type="monotone" 
                dataKey="concentration_patient" 
                stroke="#ec4899" 
                fillOpacity={1} 
                fill="url(#colorPatient)" 
                strokeWidth={3}
                animationDuration={2000}
            />
          </AreaChart>
        </ResponsiveContainer>
    </div>
  );
};

export default DigitalTwinChart;
