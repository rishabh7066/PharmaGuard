
import React, { useState, useEffect } from 'react';
import { Dna, Download, Copy, RefreshCw, AlertTriangle, LogIn, LogOut, BarChart2, Sparkles, Zap, Shield, ArrowLeft, FileText, MessageCircle, Users, ExternalLink, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import DragDropUpload from './components/DragDropUpload';
import ResultsDashboard from './components/ResultsDashboard';
import RecentHistory from './components/RecentHistory';
import GenomicChat from './components/GenomicChat';
import AuthModal from './components/AuthModal';
import ProfileSettings, { MedicalAvatar } from './components/ProfileSettings';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import ParticleBackground from './components/ParticleBackground';
import PrivacyVault from './components/PrivacyVault';
import WalletConnect from './components/WalletConnect';
import BlockchainToast from './components/BlockchainToast';
import { analyzeVCF } from './services/analysisService';
import { initializeGenomicChat } from './services/geminiService';
import { useAccount } from './components/Web3Provider';
import { 
  logout, 
  subscribeToAuth, 
  subscribeToHistory, 
  saveAnalysisToCloud, 
  migrateLocalHistory,
  clearUserHistory,
  updateUserProfile,
  isSupabaseConfigured,
  User,
  UserProfile
} from './services/supabase';
import { AnalysisResponse, HistoryItem } from './types';

// --- MOCK VIEWS ---

const ResearchView = ({ onBack }: { onBack: () => void }) => {
  const papers = [
    { id: 1, title: "CYP2D6 Polymorphisms in Opioid Metabolism", date: "2023-10-12", author: "Dr. A. Vance", type: "Clinical Trial", summary: "A comprehensive study on the efficacy of Codeine in poor metabolizers, highlighting critical toxicity risks." },
    { id: 2, title: "Next-Gen Sequencing for DPYD Variants", date: "2023-11-05", author: "Dr. S. Chen", type: "Methodology", summary: "Improving detection rates of rare DPYD alleles using nanopore sequencing technologies in clinical settings." },
    { id: 3, title: "Global Pharmacogenomic Frequency Map", date: "2023-12-01", author: "Global PGx Consortium", type: "Review", summary: "An updated atlas of allele frequencies across 50 diverse populations, focusing on underrepresented groups." },
    { id: 4, title: "AI-Driven Drug Repurposing via Gene Expression", date: "2024-01-15", author: "PharmaAI Labs", type: "AI Research", summary: "Utilizing large language models to predict secondary drug efficacy based on transcriptomic profiles." },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.6 }}
      className="max-w-5xl mx-auto"
    >
      <div className="flex items-center space-x-4 mb-8">
         <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onBack} 
            className="p-2 rounded-full bg-[#130b29] border border-white/10 text-zinc-400 hover:text-white shadow-lg"
         >
            <ArrowLeft className="w-6 h-6" />
         </motion.button>
         <div>
            <h1 className="text-3xl font-bold text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]">Research Hub</h1>
            <p className="text-sm text-cyan-400 uppercase tracking-widest font-bold">Latest Clinical Evidence</p>
         </div>
      </div>
      <div className="grid grid-cols-1 gap-6">
        {papers.map((p, i) => (
           <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              whileHover={{ scale: 1.02 }}
              key={p.id} 
              className="p-[2px] bg-gradient-to-br from-pink-500/50 via-purple-500/50 to-cyan-500/50 rounded-xl"
            >
              <div className="bg-[#130b29] p-6 rounded-[10px] h-full relative overflow-hidden group">
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] font-bold text-cyan-400 uppercase px-2 py-1 bg-cyan-900/30 rounded-md border border-cyan-500/30">{p.type}</span>
                    <span className="text-xs text-gray-500 flex items-center"><FileText className="w-3 h-3 mr-1" /> {p.date}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-cyan-400 group-hover:to-pink-500 transition-all">{p.title}</h3>
                  <p className="text-sm text-gray-400 mb-4 leading-relaxed">{p.summary}</p>
                  <div className="flex items-center justify-between border-t border-white/5 pt-4">
                    <div className="flex items-center text-xs text-gray-300 font-mono">
                      <span className="w-2 h-2 rounded-full bg-purple-500 mr-2 animate-pulse"></span>
                      {p.author}
                    </div>
                    <ExternalLink className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
                  </div>
                </div>
              </div>
           </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

const CommunityView = ({ onBack }: { onBack: () => void }) => {
   const threads = [
     { id: 1, title: "Implementing CPIC Guidelines for Warfarin in rural clinics", user: "PharmD_Jane", replies: 34, tag: "Clinical Practice", avatar: "J" },
     { id: 2, title: "Unexpected phenotype results for CYP2C19 *1/*17", user: "GenomicGuru", replies: 12, tag: "Case Study", avatar: "G" },
     { id: 3, title: "Integration with Epic EHR - Best Practices?", user: "IT_Health_Sys", replies: 8, tag: "Tech Integration", avatar: "I" },
     { id: 4, title: "Patient counseling strategies for 'Toxic' metabolizers", user: "NurseJoy", replies: 56, tag: "Patient Care", avatar: "N" },
     { id: 5, title: "New CPIC Update: DPYD dosing recommendations", user: "Research_Lead", replies: 21, tag: "Guidelines", avatar: "R" },
   ];

   return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.6 }}
      className="max-w-5xl mx-auto"
    >
      <div className="flex items-center space-x-4 mb-8">
         <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onBack} 
            className="p-2 rounded-full bg-[#130b29] border border-white/10 text-zinc-400 hover:text-white shadow-lg"
         >
            <ArrowLeft className="w-6 h-6" />
         </motion.button>
         <div>
            <h1 className="text-3xl font-bold text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]">Community Forum</h1>
            <p className="text-sm text-pink-500 uppercase tracking-widest font-bold">Global Pharmacogenomic Network</p>
         </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {threads.map((t, i) => (
           <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              whileHover={{ scale: 1.03 }}
              key={t.id} 
              className="p-[2px] bg-gradient-to-br from-pink-500/40 via-purple-500/40 to-cyan-500/40 rounded-xl"
            >
              <div className="bg-[#130b29] p-6 rounded-[10px] h-full relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity"><Users className="w-16 h-16 text-pink-500" /></div>
                
                <div className="flex items-start justify-between mb-4 relative z-10">
                   <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-sm font-bold text-white shadow-lg ring-2 ring-white/10">{t.avatar}</div>
                      <div>
                         <p className="text-xs text-pink-400 font-bold">{t.user}</p>
                         <p className="text-[10px] text-gray-500">Posted 2h ago</p>
                      </div>
                   </div>
                   <span className="px-2 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-gray-300 font-bold uppercase tracking-wide">{t.tag}</span>
                </div>
                
                <h3 className="text-lg font-bold text-white mb-4 relative z-10 leading-snug group-hover:text-pink-400 transition-colors">{t.title}</h3>
                
                <div className="flex justify-between items-center relative z-10 pt-4 border-t border-white/5">
                   <div className="flex items-center space-x-4 text-xs text-gray-400">
                      <span className="flex items-center hover:text-white"><MessageCircle className="w-3 h-3 mr-1" /> {t.replies} Replies</span>
                      <span className="flex items-center hover:text-white"><Zap className="w-3 h-3 mr-1" /> {t.replies * 3} Views</span>
                   </div>
                   <button className="text-xs font-bold text-pink-500 hover:text-white transition-colors">View Thread</button>
                </div>
              </div>
           </motion.div>
        ))}
      </div>
    </motion.div>
   );
};

// --- MAIN APP COMPONENT ---

const App: React.FC = () => {
  // Use Custom Hook for Real-time Web3 State
  const { isConnected, connect } = useAccount();

  const [isProcessing, setIsProcessing] = useState(false);
  const [showPrivacyVault, setShowPrivacyVault] = useState(false);
  const [pendingResults, setPendingResults] = useState<AnalysisResponse[] | null>(null);
  const [results, setResults] = useState<AnalysisResponse[] | null>(null);
  const [latestTxHash, setLatestTxHash] = useState<string | null>(null);

  const [drugInput, setDrugInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  
  const [user, setUser] = useState<User | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [hasBackend, setHasBackend] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  const [view, setView] = useState<'dashboard' | 'profile' | 'analytics' | 'research' | 'community'>('dashboard');
  
  const [guestProfile, setGuestProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('pharmaguard_guest_profile');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const currentProfile: UserProfile = user?.user_metadata ? { ...user.user_metadata } : guestProfile;

  useEffect(() => {
    setHasBackend(isSupabaseConfigured());
    const unsubscribeAuth = subscribeToAuth((currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (user && hasBackend) {
      const localString = localStorage.getItem('pharmaguard_history');
      if (localString) {
        try {
          const localItems = JSON.parse(localString);
          if (localItems.length > 0) {
             migrateLocalHistory(user.id, localItems).then(() => {
                localStorage.removeItem('pharmaguard_history');
             });
          }
        } catch (e) { console.error("Migration parse error", e); }
      }

      const unsubscribeHistory = subscribeToHistory(user.id, (cloudItems) => {
        setHistory(cloudItems);
      });
      return () => unsubscribeHistory();
    } else {
      try {
        const saved = localStorage.getItem('pharmaguard_history');
        if (saved) {
          setHistory(JSON.parse(saved));
        }
      } catch (e) { console.error("Failed to load local history", e); }
    }
  }, [user, hasBackend]);

  const saveToHistory = async (newResults: AnalysisResponse[]) => {
    if (!newResults || newResults.length === 0) return;

    if (user && hasBackend) {
      try {
        await saveAnalysisToCloud(user.id, newResults);
      } catch (err) { console.error("Failed to save to cloud", err); }
    } else {
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        patientId: newResults[0].patient_id,
        date: new Date().toISOString(),
        timestamp: Date.now(),
        drugCount: newResults.length,
        results: newResults
      };
      const updatedHistory = [newItem, ...history].slice(0, 5); 
      setHistory(updatedHistory);
      localStorage.setItem('pharmaguard_history', JSON.stringify(updatedHistory));
    }
  };

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    setWarnings([]);
    try {
      const analysisResults = await analyzeVCF(file, drugInput);
      
      if (analysisResults.length > 0) {
        const allWarnings = analysisResults.flatMap(r => r.pharmacogenomic_profile.quality_metrics.parsing_warnings || []);
        const uniqueWarnings = Array.from(new Set(allWarnings));
        setWarnings(uniqueWarnings);
        
        initializeGenomicChat(analysisResults);
        await saveToHistory(analysisResults);
      }

      setPendingResults(analysisResults);
      setShowPrivacyVault(true);

    } catch (error: any) {
      console.error("Analysis failed", error);
      setError(error.message || "Failed to process VCF file.");
      setIsProcessing(false);
    }
  };

  const onPrivacyVaultComplete = () => {
    setShowPrivacyVault(false);
    setIsProcessing(false);
    if (pendingResults && pendingResults.length > 0) {
        setResults(pendingResults);
        if (pendingResults[0].transaction_hash) {
           setLatestTxHash(pendingResults[0].transaction_hash);
        }
    }
  };

  const loadFromHistory = (item: HistoryItem) => {
    setResults(item.results);
    const allWarnings = item.results.flatMap(r => r.pharmacogenomic_profile.quality_metrics.parsing_warnings || []);
    setWarnings(Array.from(new Set(allWarnings)));
    initializeGenomicChat(item.results);
    setView('dashboard');
  };

  const clearHistory = async () => {
    if (user && hasBackend) {
      const confirm = window.confirm("Delete history from cloud?");
      if (confirm) {
        try {
          await clearUserHistory(user.id);
        } catch (e) { alert("Failed to clear history."); }
      }
    } else {
      setHistory([]);
      localStorage.removeItem('pharmaguard_history');
    }
  };

  const handleDownload = () => {
    if (!results) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(results, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `analysis_${new Date().toISOString()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleCopy = () => {
    if (!results) return;
    navigator.clipboard.writeText(JSON.stringify(results, null, 2));
    alert("JSON copied to clipboard!");
  };

  const resetAnalysis = () => {
    setResults(null);
    setPendingResults(null);
    setWarnings([]);
    setError(null);
    setView('dashboard');
  };

  const handleUpdateProfile = async (newProfile: UserProfile) => {
    if (user && hasBackend) {
      await updateUserProfile(newProfile);
      const updatedUser = { ...user, user_metadata: { ...user.user_metadata, ...newProfile } };
      setUser(updatedUser);
    } else {
      const merged = { ...guestProfile, ...newProfile };
      setGuestProfile(merged);
      localStorage.setItem('pharmaguard_guest_profile', JSON.stringify(merged));
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0a0514] text-white selection:bg-pink-500/30 selection:text-white overflow-x-hidden font-sans">
      
      <ParticleBackground />

      <PrivacyVault 
        isVisible={showPrivacyVault} 
        onComplete={onPrivacyVaultComplete} 
      />

      {latestTxHash && (
        <BlockchainToast 
          hash={latestTxHash} 
          onClose={() => setLatestTxHash(null)} 
        />
      )}
      
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />

      {/* Futuristic Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-[#0a0514]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            
            {/* Logo */}
            <motion.div 
               whileHover={{ scale: 1.05 }}
               className="flex items-center space-x-3 cursor-pointer" 
               onClick={resetAnalysis}
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center shadow-[0_0_15px_rgba(236,72,153,0.5)]">
                 <Dna className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">Pharma<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-pink-500">Guard</span></span>
            </motion.div>
            
            {/* Nav Links - Center */}
            <div className="hidden md:flex items-center space-x-8">
               <button onClick={() => setView('research')} className={`text-sm font-medium transition-colors ${view === 'research' ? 'text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]' : 'text-gray-300 hover:text-white'}`}>Research</button>
               <button onClick={() => setView('community')} className={`text-sm font-medium transition-colors ${view === 'community' ? 'text-pink-500 drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]' : 'text-gray-300 hover:text-white'}`}>Community</button>
            </div>

            <div className="flex items-center space-x-4">
              {/* Badge */}
              <div className="hidden lg:flex items-center space-x-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 shadow-[0_0_10px_rgba(0,0,0,0.5)]">
                 <Sparkles className="w-3 h-3 text-cyan-400" />
                 <span className="text-[10px] font-bold text-gray-300 uppercase tracking-wide">✨ Precision Medicine</span>
              </div>

              {/* WALLET CONNECT BUTTON COMPONENT */}
              <WalletConnect />
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <motion.main 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 w-full relative z-10"
      >
        
        {/* WALLET LOCK / GATEKEEPER LOGIC */}
        {/* If NOT connected AND NOT on public pages (research/community), show lock screen */}
        <AnimatePresence>
          {!isConnected && view !== 'research' && view !== 'community' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-[#0a0514]/80 backdrop-blur-xl flex flex-col items-center justify-center text-center p-6 h-screen w-full fixed left-0 top-0"
            >
                <motion.div 
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  className="max-w-lg relative"
                >
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-pink-500/20 rounded-full blur-[100px] pointer-events-none"></div>
                  
                  <Shield className="w-24 h-24 text-pink-500 mx-auto mb-6 drop-shadow-[0_0_20px_rgba(236,72,153,0.5)] relative z-10" />
                  <h2 className="text-4xl font-bold text-white mb-4 relative z-10">Secure Medical Terminal</h2>
                  
                  <div className="flex items-center justify-center space-x-2 text-rose-400 mb-6 bg-rose-500/10 border border-rose-500/20 py-2 px-4 rounded-full w-fit mx-auto">
                      <Lock className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-widest">Genomic Identity Required</span>
                  </div>

                  <p className="text-gray-400 mb-10 text-lg relative z-10">
                      Access to VCF parsing and risk analysis is restricted to verified Web3 identities. Please connect your wallet to decrypt the dashboard.
                  </p>
                  
                  <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={connect}
                      className="px-10 py-4 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full text-white font-bold text-lg shadow-[0_0_30px_rgba(236,72,153,0.4)] flex items-center mx-auto relative z-10 hover:shadow-[0_0_50px_rgba(236,72,153,0.6)] transition-shadow"
                  >
                      <Zap className="w-5 h-5 mr-3 fill-current" />
                      Authorize Session
                  </motion.button>
                </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {view === 'profile' ? (
          <ProfileSettings 
            user={user} 
            profile={currentProfile}
            onUpdateProfile={handleUpdateProfile}
            onBack={() => setView('dashboard')}
          />
        ) : view === 'analytics' ? (
          <AnalyticsDashboard onBack={() => setView('dashboard')} />
        ) : view === 'research' ? (
          <ResearchView onBack={() => setView('dashboard')} />
        ) : view === 'community' ? (
          <CommunityView onBack={() => setView('dashboard')} />
        ) : (
          /* Dashboard View Logic */
          <AnimatePresence mode="wait">
            {!results ? (
              <motion.div 
                key="input-view"
                exit={{ opacity: 0, y: -20, transition: { duration: 0.4 } }}
                className="max-w-6xl mx-auto"
              >
                {/* Hero Section */}
                <div className="text-center mb-16 relative">
                  {/* Floating Orbs */}
                  <motion.div animate={{ y: [0, -20, 0] }} transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }} className="absolute -top-10 left-10 w-24 h-24 bg-pink-500/20 rounded-full blur-3xl"></motion.div>
                  <motion.div animate={{ y: [0, 20, 0] }} transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }} className="absolute bottom-0 right-10 w-32 h-32 bg-cyan-400/20 rounded-full blur-3xl"></motion.div>

                  <motion.h1 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.8 }}
                    className="text-6xl md:text-7xl font-extrabold text-white mb-6 tracking-tight drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]"
                  >
                    Future of <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-pink-500">Genomic Care</span>
                  </motion.h1>
                  
                  <motion.p 
                     initial={{ opacity: 0, y: 20 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ delay: 0.4, duration: 0.8 }}
                     className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed"
                  >
                    Discover, analyze, and predict adverse drug reactions in the most advanced pharmacogenomics platform built for the metaverse era.
                  </motion.p>
                  
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6 }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-6"
                  >
                    <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-8 py-4 bg-gradient-to-r from-[#ff3b8f] to-[#9b3bff] rounded-full text-white font-bold text-lg shadow-[0_0_20px_rgba(255,59,143,0.5)] flex items-center transition-all"
                    >
                      <Zap className="w-5 h-5 mr-2 fill-current" />
                      Upload VCF
                    </motion.button>
                  </motion.div>
                </div>

                {/* Stats Banner */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20 border-y border-white/5 py-8 bg-white/5 backdrop-blur-sm">
                   <div className="text-center">
                      <div className="text-3xl font-bold text-cyan-400 mb-1 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]">240k+</div>
                      <div className="text-sm text-gray-400 uppercase tracking-widest font-bold">Variants Analyzed</div>
                   </div>
                   <div className="text-center border-l border-white/5">
                      <div className="text-3xl font-bold text-purple-400 mb-1 drop-shadow-[0_0_10px_rgba(192,132,252,0.5)]">100k+</div>
                      <div className="text-sm text-gray-400 uppercase tracking-widest font-bold">Drug Interactions</div>
                   </div>
                   <div className="text-center border-l border-white/5">
                      <div className="text-3xl font-bold text-pink-500 mb-1 drop-shadow-[0_0_10px_rgba(236,72,153,0.5)]">50k+</div>
                      <div className="text-sm text-gray-400 uppercase tracking-widest font-bold">Lives Saved</div>
                   </div>
                </div>

                {/* Main Content Area */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="md:col-span-2 space-y-8">
                     <h2 className="text-3xl font-bold text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.6)] mb-8 flex items-center">
                        <Sparkles className="w-6 h-6 mr-3 text-cyan-400" />
                        Patient Risk Profiles
                     </h2>
                    
                    {/* The NFT-style Upload Card */}
                    <motion.div 
                      whileHover={{ scale: 1.01 }}
                      className="p-[2px] bg-gradient-to-br from-pink-500 via-purple-500 to-cyan-500 rounded-xl shadow-[0_0_30px_rgba(155,59,255,0.2)]"
                    >
                      <div className="bg-[#130b29] rounded-[10px] p-8 h-full">
                        {/* Drug Input */}
                        <div className="mb-6">
                          <label className="block text-xs font-bold text-pink-500 mb-3 uppercase tracking-widest flex items-center">
                            Target Compounds
                          </label>
                          <div className="relative group">
                            <input 
                              type="text" 
                              className="w-full bg-black/50 border border-white/10 rounded-full px-6 py-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all shadow-inner hover:bg-black/80"
                              placeholder="e.g. WARFARIN, CODEINE, CLOPIDOGREL"
                              value={drugInput}
                              onChange={(e) => setDrugInput(e.target.value)}
                            />
                          </div>
                        </div>

                        {/* Upload */}
                        <DragDropUpload onFileUpload={handleFileUpload} isProcessing={isProcessing} />
                        
                        {error && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-4 p-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl text-sm flex items-center font-bold"
                          >
                            <AlertTriangle className="w-5 h-5 mr-3" />
                            <span className="mr-2">Error:</span> {error}
                          </motion.div>
                        )}
                      </div>
                    </motion.div>
                  </div>

                  {/* Sidebar: Recent History */}
                  <div className="md:col-span-1">
                     <h2 className="text-xl font-bold text-white mb-6 flex items-center drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                        Recent Activity
                     </h2>
                    <RecentHistory 
                      history={history} 
                      onSelect={loadFromHistory} 
                      onClear={clearHistory} 
                    />
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="results-view"
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                  <div>
                    <h2 className="text-4xl font-bold text-white flex items-center drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]">
                      Analysis Complete 
                    </h2>
                    <p className="text-gray-400 text-sm mt-2 font-bold uppercase tracking-wide">ID: {results[0].patient_id} • {results.length} Compounds</p>
                  </div>
                  
                  <div className="flex space-x-3">
                    <motion.button whileHover={{ scale: 1.05 }} onClick={handleCopy} className="flex items-center px-5 py-2.5 bg-[#130b29] border border-white/10 rounded-full text-sm font-bold hover:bg-white/10 text-gray-300 transition-all">
                      <Copy className="w-4 h-4 mr-2" /> JSON
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.05 }} onClick={handleDownload} className="flex items-center px-5 py-2.5 bg-[#130b29] border border-white/10 rounded-full text-sm font-bold hover:bg-white/10 text-gray-300 transition-all">
                      <Download className="w-4 h-4 mr-2" /> Save Asset
                    </motion.button>
                    <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={resetAnalysis} 
                      className="flex items-center px-6 py-2.5 bg-gradient-to-r from-[#ff3b8f] to-[#9b3bff] text-white rounded-full text-sm font-bold shadow-[0_0_20px_rgba(255,59,143,0.5)] transition-all"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" /> New Scan
                    </motion.button>
                  </div>
                </div>

                {/* Global Warnings Banner */}
                {warnings.length > 0 && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="mb-8 p-[2px] bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl"
                  >
                    <div className="bg-[#130b29] p-4 rounded-[10px] flex items-start">
                      <div className="flex-shrink-0">
                        <AlertTriangle className="h-5 w-5 text-amber-400 animate-pulse" aria-hidden="true" />
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wide">
                          Data Integrity Alert
                        </h3>
                        <div className="mt-1 text-sm text-amber-200/80">
                          <ul className="list-disc pl-5 space-y-1">
                            {warnings.map((w, i) => (
                              <li key={i}>{w}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                <ResultsDashboard results={results} />
                
                <GenomicChat />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </motion.main>
    </div>
  );
};

export default App;
