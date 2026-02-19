
import React, { useState } from 'react';
import { LifestyleModifier } from '../types';
import { Cigarette, Coffee, Apple, Info } from 'lucide-react';
import { motion } from 'framer-motion';

interface LifestyleModifiersProps {
  modifiers: LifestyleModifier[];
}

const LifestyleModifiers: React.FC<LifestyleModifiersProps> = ({ modifiers }) => {
  const [items, setItems] = useState(modifiers);

  const toggleModifier = (id: string) => {
    setItems(prev => prev.map(m => m.id === id ? { ...m, active: !m.active } : m));
  };

  const getIcon = (id: string) => {
      switch(id) {
          case 'smoke': return <Cigarette className="w-4 h-4" />;
          case 'caffeine': return <Coffee className="w-4 h-4" />;
          case 'grapefruit': return <Apple className="w-4 h-4" />;
          default: return <Info className="w-4 h-4" />;
      }
  };

  return (
    <div className="bg-white/5 rounded-xl p-4 border border-white/5">
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
            Environmental Omics
        </h4>
        <div className="space-y-3">
            {items.map(m => (
                <div 
                    key={m.id}
                    onClick={() => toggleModifier(m.id)}
                    className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all border ${
                        m.active 
                        ? 'bg-purple-500/20 border-purple-500/50' 
                        : 'bg-black/20 border-white/5 hover:bg-white/5'
                    }`}
                >
                    <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-full ${m.active ? 'text-purple-300' : 'text-gray-500'}`}>
                            {getIcon(m.id)}
                        </div>
                        <span className={`text-sm font-medium ${m.active ? 'text-white' : 'text-gray-400'}`}>{m.name}</span>
                    </div>
                    
                    <div className={`w-4 h-4 rounded border flex items-center justify-center ${m.active ? 'bg-purple-500 border-purple-500' : 'border-gray-600'}`}>
                        {m.active && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-2 h-2 bg-white rounded-sm" />}
                    </div>
                </div>
            ))}
        </div>
        <p className="text-[10px] text-gray-500 mt-4 italic text-center">
            * Selecting factors dynamically adjusts the AI risk simulation model.
        </p>
    </div>
  );
};

export default LifestyleModifiers;
