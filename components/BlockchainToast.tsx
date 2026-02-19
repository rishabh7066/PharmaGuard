
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Database, Link } from 'lucide-react';

interface BlockchainToastProps {
  hash: string;
  onClose: () => void;
}

const BlockchainToast: React.FC<BlockchainToastProps> = ({ hash, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 8000); // Auto dismiss
    return () => clearTimeout(timer);
  }, [onClose]);

  if (!hash) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 50, y: 0 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, x: 50 }}
      className="fixed bottom-6 right-6 z-[120] max-w-sm w-full"
    >
      <div className="relative overflow-hidden bg-[#0f1115] border border-cyan-500/30 rounded-xl shadow-[0_0_30px_rgba(6,182,212,0.15)] p-4">
        {/* Animated Scan Line */}
        <motion.div 
           initial={{ top: '-100%' }}
           animate={{ top: '200%' }}
           transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
           className="absolute left-0 w-full h-8 bg-gradient-to-b from-transparent via-cyan-500/10 to-transparent pointer-events-none"
        />

        <div className="flex items-start space-x-4 relative z-10">
          <div className="p-3 bg-cyan-900/20 rounded-lg border border-cyan-500/20 flex-shrink-0">
             <ShieldCheck className="w-6 h-6 text-cyan-400" />
          </div>
          
          <div className="flex-1">
             <h4 className="text-sm font-bold text-white mb-1 flex items-center">
               Audit Log Finalized
               <span className="ml-2 flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
               </span>
             </h4>
             <p className="text-xs text-cyan-200/70 mb-2">Immutable record minted to Pharmacogenomic Ledger.</p>
             
             <div className="bg-black/40 rounded p-2 border border-white/5 flex items-center justify-between group cursor-pointer hover:border-cyan-500/30 transition-colors">
                <div className="flex items-center space-x-2 overflow-hidden">
                   <Link className="w-3 h-3 text-cyan-500" />
                   <span className="text-[10px] font-mono text-cyan-400 truncate">{hash}</span>
                </div>
             </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default BlockchainToast;
