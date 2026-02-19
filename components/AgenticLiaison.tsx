
import React, { useEffect, useState } from 'react';
import { Microscope, ExternalLink, Loader2, Beaker } from 'lucide-react';
import { findClinicalTrials } from '../services/geminiService';
import { ClinicalTrial } from '../types';
import { motion } from 'framer-motion';

interface AgenticLiaisonProps {
  drug: string;
  gene: string;
}

const AgenticLiaison: React.FC<AgenticLiaisonProps> = ({ drug, gene }) => {
  const [trials, setTrials] = useState<ClinicalTrial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    findClinicalTrials(drug, gene).then(data => {
        if (mounted) {
            setTrials(data);
            setLoading(false);
        }
    });
    return () => { mounted = false; };
  }, [drug, gene]);

  return (
    <div className="mt-6 border-t border-white/5 pt-6">
        <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-widest mb-4 flex items-center">
            <Microscope className="w-4 h-4 mr-2" />
            Agentic Research Liaison
        </h4>
        
        {loading ? (
            <div className="flex items-center space-x-3 text-gray-500 text-sm p-4 bg-white/5 rounded-xl">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Scanning ClinicalTrials.gov bridge...</span>
            </div>
        ) : (
            <div className="grid grid-cols-1 gap-3">
                {trials.length > 0 ? trials.map((t, idx) => (
                    <motion.a 
                        key={idx}
                        href={`https://clinicaltrials.gov/search?term=${t.id}`}
                        target="_blank"
                        whileHover={{ scale: 1.02 }}
                        className="block p-4 bg-gradient-to-r from-cyan-900/20 to-transparent border border-cyan-500/20 rounded-xl hover:border-cyan-500/50 transition-colors group"
                    >
                        <div className="flex justify-between items-start">
                            <div>
                                <h5 className="text-sm font-bold text-white mb-1 group-hover:text-cyan-400 transition-colors">{t.title}</h5>
                                <div className="flex space-x-2 mt-2">
                                    <span className="text-[10px] font-bold bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded uppercase">{t.phase}</span>
                                    <span className="text-[10px] font-bold bg-white/10 text-gray-300 px-2 py-0.5 rounded uppercase">{t.status}</span>
                                </div>
                            </div>
                            <ExternalLink className="w-4 h-4 text-cyan-500 opacity-50 group-hover:opacity-100" />
                        </div>
                    </motion.a>
                )) : (
                   <div className="p-4 bg-white/5 rounded-xl text-sm text-gray-400 flex items-center">
                      <Beaker className="w-4 h-4 mr-2 opacity-50" /> No active recruiting trials found for this specific pairing.
                   </div>
                )}
            </div>
        )}
    </div>
  );
};

export default AgenticLiaison;
