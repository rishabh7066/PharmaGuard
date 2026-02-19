import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { ArrowLeft, Users, Activity, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

interface AnalyticsDashboardProps {
  onBack: () => void;
}

const PHENOTYPE_DATA = [
  { name: 'Normal (NM)', value: 45, color: '#14b8a6' }, // Teal 500
  { name: 'Intermediate (IM)', value: 25, color: '#f59e0b' }, // Amber 500
  { name: 'Poor (PM)', value: 15, color: '#f43f5e' }, // Rose 500
  { name: 'Rapid (RM)', value: 10, color: '#a855f7' }, // Purple 500
  { name: 'Ultra-Rapid (URM)', value: 5, color: '#d946ef' }, // Fuchsia 500
];

const RISK_DATA = [
  { name: 'Codeine', safe: 65, toxic: 35 },
  { name: 'Warfarin', safe: 40, toxic: 60 },
  { name: 'Clopidogrel', safe: 55, toxic: 45 },
  { name: 'Simvastatin', safe: 80, toxic: 20 },
  { name: 'Fluorouracil', safe: 90, toxic: 10 },
];

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ onBack }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="max-w-7xl mx-auto space-y-8"
    >
      
      {/* Header */}
      <div className="flex items-center space-x-4">
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onBack}
          className="p-2 rounded-full bg-[#130b29] border border-white/10 text-zinc-400 hover:text-white shadow-lg"
        >
          <ArrowLeft className="w-6 h-6" />
        </motion.button>
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]">Population Health Analytics</h1>
          <p className="text-sm text-cyan-400 font-bold uppercase tracking-widest">Aggregate Genomic Trends</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Phenotype Distribution */}
        <div className="p-[2px] bg-gradient-to-br from-pink-500/30 to-purple-500/30 rounded-3xl">
          <div className="bg-[#130b29] p-6 rounded-[22px] h-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-zinc-200 flex items-center">
                <Users className="w-5 h-5 mr-2 text-purple-400"/>
                Phenotype Distribution
              </h3>
              <span className="text-[10px] font-bold text-zinc-500 border border-white/10 px-2 py-1 rounded-full bg-black/20">T-30 DAYS</span>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={PHENOTYPE_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {PHENOTYPE_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                     contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', color: '#e4e4e7', borderRadius: '8px' }}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* High Risk Drugs */}
        <div className="p-[2px] bg-gradient-to-br from-rose-500/30 to-orange-500/30 rounded-3xl">
          <div className="bg-[#130b29] p-6 rounded-[22px] h-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-zinc-200 flex items-center">
                <Activity className="w-5 h-5 mr-2 text-rose-500"/>
                Toxicity Metrics
              </h3>
              <span className="text-[10px] font-bold text-zinc-500 border border-white/10 px-2 py-1 rounded-full bg-black/20">BY COMPOUND</span>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={RISK_DATA}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={80} tick={{fontSize: 10, fill: '#a1a1aa'}} />
                  <Tooltip 
                     cursor={{fill: 'rgba(255,255,255,0.05)'}}
                     contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', color: '#e4e4e7', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Bar dataKey="safe" stackId="a" fill="#14b8a6" name="Safe" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="toxic" stackId="a" fill="#f43f5e" name="Toxic" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-6">
           <motion.div whileHover={{ scale: 1.05 }} className="bg-gradient-to-br from-pink-900/10 to-transparent p-6 rounded-2xl border border-pink-500/20 flex flex-col items-center text-center shadow-[0_0_20px_rgba(236,72,153,0.1)] backdrop-blur-sm">
              <span className="text-4xl font-extrabold text-pink-400 mb-2 drop-shadow-md">1,240</span>
              <span className="text-xs font-bold text-pink-600 uppercase tracking-widest">Subjects Scanned</span>
           </motion.div>
           <motion.div whileHover={{ scale: 1.05 }} className="bg-gradient-to-br from-teal-900/10 to-transparent p-6 rounded-2xl border border-teal-500/20 flex flex-col items-center text-center shadow-[0_0_20px_rgba(45,212,191,0.1)] backdrop-blur-sm">
              <span className="text-4xl font-extrabold text-teal-400 mb-2 drop-shadow-md">85%</span>
              <span className="text-xs font-bold text-teal-600 uppercase tracking-widest">Protocol Compliance</span>
           </motion.div>
           <motion.div whileHover={{ scale: 1.05 }} className="bg-gradient-to-br from-purple-900/10 to-transparent p-6 rounded-2xl border border-purple-500/20 flex flex-col items-center text-center shadow-[0_0_20px_rgba(168,85,247,0.1)] backdrop-blur-sm">
              <span className="text-4xl font-extrabold text-purple-400 mb-2 drop-shadow-md">342</span>
              <span className="text-xs font-bold text-purple-600 uppercase tracking-widest">Adverse Events Stopped</span>
           </motion.div>
        </div>

      </div>
    </motion.div>
  );
};

export default AnalyticsDashboard;