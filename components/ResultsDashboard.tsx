
import React, { useState, useEffect } from 'react';
import { AnalysisResponse, RiskLabel } from '../types';
import { 
  ChevronDown, Sparkles, AlertTriangle, CheckCircle, 
  XCircle, HelpCircle, AlertOctagon, Activity, 
  ShieldCheck, Mic, MicOff, QrCode, X, Copy 
} from 'lucide-react';
import QRCode from 'react-qr-code';
import { motion, AnimatePresence } from 'framer-motion';
import DigitalTwinChart from './DigitalTwinChart';
import LifestyleModifiers from './LifestyleModifiers';
import AgenticLiaison from './AgenticLiaison';

interface ResultsDashboardProps {
  results: AnalysisResponse[];
}

const ClinicalNote: React.FC = () => {
  const [isListening, setIsListening] = useState(false);
  const [note, setNote] = useState("");
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
      const speechObj = new (window as any).webkitSpeechRecognition();
      speechObj.continuous = true;
      speechObj.interimResults = true;
      speechObj.lang = 'en-US';

      speechObj.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setNote(prev => prev + (prev ? " " : "") + finalTranscript);
        }
      };

      speechObj.onend = () => setIsListening(false);
      setRecognition(speechObj);
    }
  }, []);

  const toggleListening = () => {
    if (!recognition) return alert("System incompatibility: Voice module requires Chrome.");
    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
      setIsListening(true);
    }
  };

  return (
    <div className="p-[2px] bg-gradient-to-r from-pink-500/30 to-purple-500/30 rounded-2xl mb-8">
      <div className="bg-[#130b29] rounded-[14px] p-6 relative overflow-hidden group">
        <div className="flex justify-between items-center mb-4 relative z-10">
          <h3 className="text-xs font-bold text-purple-400 uppercase tracking-widest flex items-center">
            <Activity className="w-4 h-4 mr-2" />
            Voice Ledger
          </h3>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={toggleListening}
            className={`flex items-center px-4 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider transition-all ${
              isListening 
                ? 'bg-pink-500/20 text-pink-500 border-pink-500/50 shadow-[0_0_15px_rgba(255,59,143,0.4)] animate-pulse' 
                : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10 hover:text-white'
            }`}
          >
            {isListening ? (
              <><MicOff className="w-3 h-3 mr-2" /> Stop Rec</>
            ) : (
              <><Mic className="w-3 h-3 mr-2" /> Dictate</>
            )}
          </motion.button>
        </div>
        <textarea
          className="w-full h-24 p-4 bg-black/50 border border-white/5 rounded-xl focus:ring-1 focus:ring-purple-500 focus:border-transparent outline-none text-sm text-gray-200 resize-none placeholder-gray-600 transition-all font-mono"
          placeholder="Mint clinical observations..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
    </div>
  );
};

interface PatientWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  results: AnalysisResponse[];
}

const PatientWalletModal: React.FC<PatientWalletModalProps> = ({ isOpen, onClose, results }) => {
  if (!isOpen) return null;
  const patientId = results[0]?.patient_id || "Unknown";
  const qrValue = `https://pharmaguard.app/patient/${patientId}/summary`;
  const alerts = results.filter(r => ["Toxic", "Ineffective"].includes(r.risk_assessment.risk_label));

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, rotateX: 10 }}
        animate={{ opacity: 1, scale: 1, rotateX: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="relative w-full max-w-md"
      >
        <div className="absolute -inset-1 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 rounded-[26px] blur opacity-50"></div>
        <div className="relative bg-[#130b29] rounded-3xl border border-white/10 overflow-hidden flex flex-col max-h-[90vh]">
          
          <div className="p-5 border-b border-white/5 flex justify-between items-center bg-white/5">
             <div className="flex items-center space-x-2">
               <ShieldCheck className="w-5 h-5 text-pink-500" />
               <h3 className="font-bold text-lg text-white tracking-tight">Digital Health Wallet</h3>
             </div>
             <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors"><X className="w-5 h-5"/></button>
          </div>
          
          <div className="p-6 overflow-y-auto custom-scrollbar">
             <div className="bg-gradient-to-br from-[#2a1b52] to-[#0a0514] border border-white/10 rounded-2xl p-6 shadow-2xl relative overflow-hidden mb-6 group">
               <div className="absolute inset-0 bg-gradient-to-tr from-pink-500/10 via-transparent to-cyan-400/10 opacity-50 pointer-events-none group-hover:opacity-75 transition-opacity"></div>
               
               <div className="flex justify-between items-start mb-6 relative z-10">
                 <div>
                   <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold mb-1">Asset ID</p>
                   <p className="text-xl font-mono font-bold text-white tracking-widest">{patientId}</p>
                 </div>
                 <Activity className="w-6 h-6 text-cyan-400" />
               </div>

               <div className="flex flex-col items-center justify-center bg-white p-3 rounded-xl mb-4 shadow-inner max-w-[160px] mx-auto">
                 <QRCode value={qrValue} size={120} />
               </div>
               
               <p className="text-center text-[10px] text-gray-500 uppercase tracking-widest">Verifiable Clinical Credential</p>
             </div>

             <div className="space-y-4">
               <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center">
                 <AlertOctagon className="w-4 h-4 mr-2 text-rose-500" />
                 Critical Alerts ({alerts.length})
               </h4>
               {alerts.map((drug, idx) => (
                 <div key={idx} className="flex justify-between items-center p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl">
                   <span className="text-sm font-bold text-rose-200">{drug.drug}</span>
                   <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-rose-500/20 text-rose-400 rounded-full">
                     {drug.risk_assessment.risk_label}
                   </span>
                 </div>
               ))}
             </div>
          </div>
          
          <div className="p-4 border-t border-white/5 bg-white/5 flex justify-center">
             <button onClick={() => navigator.clipboard.writeText(qrValue)} className="flex items-center text-xs font-bold text-gray-300 hover:text-white transition-colors">
               <Copy className="w-3 h-3 mr-2" /> Copy Link
             </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const ResultRow: React.FC<{ data: AnalysisResponse, index: number }> = ({ data, index }) => {
  const [expanded, setExpanded] = useState(false);
  const profile = data.pharmacogenomic_profile;
  const risk = data.risk_assessment;

  const getRiskGradient = (label: RiskLabel) => {
    switch (label) {
      case "Safe": return "from-[#00ff9d] to-teal-500";
      case "Adjust Dosage": return "from-amber-400 to-orange-500";
      case "Toxic": return "from-rose-500 to-red-600";
      default: return "from-gray-600 to-gray-700";
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="relative mb-6"
    >
      <motion.div
         animate={{ y: [0, -8, 0] }}
         transition={{ repeat: Infinity, duration: 4, ease: "easeInOut", delay: index * 0.5 }}
         className="p-[2px] bg-gradient-to-br from-pink-500 via-purple-500 to-cyan-500 rounded-xl relative group"
      >
          <div className="bg-[#130b29] rounded-[10px] overflow-hidden h-full relative z-10">
            <div 
              onClick={() => setExpanded(!expanded)}
              className="flex items-center justify-between p-6 cursor-pointer hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center space-x-6">
                <div>
                  <h3 className="text-2xl font-bold text-white tracking-tight drop-shadow-md">{data.drug}</h3>
                  <div className="flex items-center space-x-2 text-xs text-gray-400 mt-1 font-medium uppercase tracking-wide">
                    <span className="text-purple-400">{profile.primary_gene}</span>
                    <span className="text-gray-600">•</span>
                    <span className="bg-white/5 px-2 py-0.5 rounded text-gray-300 border border-white/5 font-mono">{profile.diplotype}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className={`flex items-center space-x-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider text-white shadow-lg bg-gradient-to-r ${getRiskGradient(risk.risk_label)}`}>
                  <span>{risk.risk_label}</span>
                </div>
                <div className={`p-2 rounded-full bg-white/5 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}>
                  <ChevronDown className="text-gray-400 w-5 h-5"/>
                </div>
              </div>
            </div>

            <AnimatePresence>
              {expanded && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }} 
                  animate={{ height: 'auto', opacity: 1 }} 
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-8 bg-black/40 border-t border-white/5 relative">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                      {/* Left Column: Data & Twin */}
                      <div className="space-y-6">
                         
                         {/* Protocol Card */}
                        <div className="bg-white/5 p-6 rounded-xl border border-white/5">
                            <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Protocol</h4>
                            <div className={`pl-4 border-l-4 ${risk.risk_label === 'Safe' ? 'border-[#00ff9d]' : 'border-pink-500'} text-sm text-gray-200 leading-relaxed font-light`}>
                              {profile.clinical_recommendation}
                            </div>
                        </div>

                        {/* Digital Twin Simulation */}
                        {data.pk_data && <DigitalTwinChart data={data.pk_data} drugName={data.drug} />}
                        
                        <div className="flex space-x-4">
                            <div className="bg-white/5 p-4 rounded-xl border border-white/5 flex-1">
                              <span className="block text-[10px] text-gray-500 uppercase font-bold mb-1">Phenotype</span>
                              <span className="text-lg font-bold text-purple-400">{profile.phenotype}</span>
                            </div>
                            <div className="bg-white/5 p-4 rounded-xl border border-white/5 flex-1">
                              <span className="block text-[10px] text-gray-500 uppercase font-bold mb-1">Variant</span>
                              <span className={`text-sm font-mono ${profile.detected_variants.length > 0 ? 'text-white' : 'text-gray-500 italic'}`}>
                                {profile.detected_variants.length > 0 
                                  ? profile.detected_variants.map(v => v.rsid).join(", ") 
                                  : "WILD TYPE"}
                              </span>
                            </div>
                        </div>
                      </div>

                      {/* Right Column: AI & Research */}
                      <div className="space-y-6 flex flex-col">
                        <div className="flex-grow">
                            <h4 className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest mb-3 flex items-center">
                            <Sparkles className="w-3 h-3 mr-1" /> AI Mechanism Synthesis
                            </h4>
                            <div className="p-6 bg-gradient-to-br from-cyan-400/5 to-transparent border border-cyan-400/20 rounded-xl flex flex-col justify-between h-auto min-h-[160px]">
                            <p className="text-sm text-gray-300 leading-relaxed font-sans">
                                {profile.llm_generated_explanation.summary}
                            </p>
                            <div className="mt-4 flex justify-end items-center border-t border-white/5 pt-3">
                                <div className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse mr-2"></div>
                                <span className="text-[10px] text-cyan-400/80 uppercase font-bold tracking-wider">Gemini 3 Pro • Conf: {risk.confidence_score}</span>
                            </div>
                            </div>
                        </div>
                        
                        {/* Lifestyle Modifiers */}
                        {data.lifestyle_modifiers && <LifestyleModifiers modifiers={data.lifestyle_modifiers} />}
                        
                        {/* Research Liaison */}
                        <AgenticLiaison drug={data.drug} gene={profile.primary_gene} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
      </motion.div>
    </motion.div>
  );
};

const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ results }) => {
  const [showQrModal, setShowQrModal] = useState(false);
  
  const toxicCount = results.filter(r => r.risk_assessment.risk_label === "Toxic").length;
  const ineffectiveCount = results.filter(r => r.risk_assessment.risk_label === "Ineffective").length;
  const cautionCount = results.filter(r => r.risk_assessment.risk_label === "Adjust Dosage").length;
  const safeCount = results.filter(r => r.risk_assessment.risk_label === "Safe").length;

  return (
    <div className="space-y-8">
      <PatientWalletModal 
        isOpen={showQrModal} 
        onClose={() => setShowQrModal(false)} 
        results={results} 
      />

      {/* Safety Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <motion.div whileHover={{ scale: 1.05 }} className="p-[2px] bg-gradient-to-br from-rose-500 to-red-600 rounded-2xl">
              <div className="bg-[#130b29] h-full rounded-[14px] p-5 flex flex-col justify-between items-start">
                  <span className="text-[10px] font-bold text-rose-500 uppercase tracking-wider">Toxic</span>
                  <span className="text-4xl font-bold text-white drop-shadow-md">{toxicCount}</span>
              </div>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} className="p-[2px] bg-gradient-to-br from-gray-700 to-gray-800 rounded-2xl">
              <div className="bg-[#130b29] h-full rounded-[14px] p-5 flex flex-col justify-between items-start">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Ineffective</span>
                  <span className="text-4xl font-bold text-white drop-shadow-md">{ineffectiveCount}</span>
              </div>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} className="p-[2px] bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl">
              <div className="bg-[#130b29] h-full rounded-[14px] p-5 flex flex-col justify-between items-start">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Adjust</span>
                  <span className="text-4xl font-bold text-white drop-shadow-md">{cautionCount}</span>
              </div>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} className="p-[2px] bg-gradient-to-br from-[#00ff9d] to-teal-500 rounded-2xl">
              <div className="bg-[#130b29] h-full rounded-[14px] p-5 flex flex-col justify-between items-start">
                  <span className="text-[10px] font-bold text-[#00ff9d] uppercase tracking-wider">Safe</span>
                  <span className="text-4xl font-bold text-white drop-shadow-md">{safeCount}</span>
              </div>
          </motion.div>
      </div>

      <ClinicalNote />

      {results.length > 0 && (
        <div className="flex flex-col sm:flex-row justify-between items-center pb-2 border-b border-white/10 gap-4">
          <h3 className="text-xl font-bold text-white flex items-center tracking-tight drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
             <Sparkles className="w-5 h-5 mr-2 text-pink-500" />
             Live Data Feed
          </h3>
          <div className="flex space-x-3">
             <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowQrModal(true)}
              className="flex items-center text-xs font-bold text-white bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2.5 rounded-full uppercase tracking-wide transition-all shadow-[0_0_20px_rgba(34,211,238,0.5)]"
            >
              <QrCode className="w-3 h-3 mr-2" />
              Mint Wallet Card
            </motion.button>
          </div>
        </div>
      )}
      
      <div className="space-y-6">
        {results.map((res, idx) => (
          <ResultRow key={`${res.patient_id}-${idx}`} data={res} index={idx} />
        ))}
      </div>
    </div>
  );
};

export default ResultsDashboard;
