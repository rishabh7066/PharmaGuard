
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Lock, FileCode, CheckCircle, Server, Cpu } from 'lucide-react';

interface PrivacyVaultProps {
  isVisible: boolean;
  onComplete: () => void;
}

const PrivacyVault: React.FC<PrivacyVaultProps> = ({ isVisible, onComplete }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (isVisible) {
      setStep(0);
      const timers = [
        setTimeout(() => setStep(1), 1000), // Mounting Local Enclave
        setTimeout(() => setStep(2), 2500), // Extracting Alleles
        setTimeout(() => setStep(3), 4000), // Discarding Non-Coding
        setTimeout(() => {
            onComplete(); 
        }, 5000), // Complete
      ];
      return () => timers.forEach(clearTimeout);
    }
  }, [isVisible, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0a0514]/95 backdrop-blur-xl">
      <div className="max-w-md w-full p-8 relative">
        {/* Central Shield Animation */}
        <div className="flex justify-center mb-12 relative">
           <motion.div 
             initial={{ scale: 0.8, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             className="relative z-10"
           >
              <Shield className="w-32 h-32 text-cyan-400 drop-shadow-[0_0_30px_rgba(34,211,238,0.6)]" />
              <motion.div 
                animate={{ opacity: [0, 1, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <Lock className="w-12 h-12 text-white" />
              </motion.div>
           </motion.div>
           
           {/* Orbiting Particles */}
           <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
              className="absolute inset-0 w-full h-full"
           >
              <div className="absolute top-0 left-1/2 w-2 h-2 bg-pink-500 rounded-full blur-[2px] shadow-[0_0_10px_#ec4899]"></div>
           </motion.div>
        </div>

        {/* Status Steps */}
        <div className="space-y-6">
            <StepItem 
              active={step >= 0} 
              completed={step > 0} 
              icon={<Server className="w-5 h-5" />}
              text="Isolating Browser Environment" 
              subtext="Disconnecting external telemetry..."
            />
            <StepItem 
              active={step >= 1} 
              completed={step > 1} 
              icon={<FileCode className="w-5 h-5" />}
              text="Parsing VCF Locally" 
              subtext="Extracting RSIDs (0.001% of genome)..."
            />
            <StepItem 
              active={step >= 2} 
              completed={step > 2} 
              icon={<Cpu className="w-5 h-5" />}
              text="Zero-Knowledge Processing" 
              subtext="Discarding raw non-coding regions..."
            />
            <StepItem 
              active={step >= 3} 
              completed={step > 3} 
              icon={<CheckCircle className="w-5 h-5" />}
              text="Secure Context Established" 
              subtext="Ready for analysis."
            />
        </div>
      </div>
    </div>
  );
};

const StepItem = ({ active, completed, icon, text, subtext }: any) => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: active ? 1 : 0.3, x: 0 }}
      className={`flex items-start space-x-4 ${active ? 'text-white' : 'text-gray-600'}`}
    >
      <div className={`p-2 rounded-full border ${completed ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' : active ? 'bg-purple-500/20 border-purple-500 text-purple-400 animate-pulse' : 'border-white/10'}`}>
        {completed ? <CheckCircle className="w-5 h-5" /> : icon}
      </div>
      <div>
        <h4 className={`text-sm font-bold uppercase tracking-wider ${completed ? 'text-cyan-400' : ''}`}>{text}</h4>
        {active && <p className="text-xs text-gray-400 mt-1 font-mono">{subtext}</p>}
      </div>
    </motion.div>
  );
};

export default PrivacyVault;
