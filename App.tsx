
import React, { useState, useEffect, useRef } from 'react';
import { Dna, Download, Copy, RefreshCw, AlertTriangle, LogIn, LogOut, BarChart2, Sparkles, Zap, Shield, ArrowLeft, FileText, MessageCircle, Users, ExternalLink, Lock, User as UserIcon, Sun, Moon, Settings, Twitter, Github, Linkedin, Mail, Phone, MapPin, Heart, ChevronRight } from 'lucide-react';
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
import { analyzeVCF } from './services/analysisService';
import { initializeGenomicChat } from './services/geminiService';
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

// --- SOLUTIONS VIEW ---
const SolutionsView = ({ onBack, darkMode }: { onBack: () => void; darkMode: boolean }) => {
  const problems = [
    {
      id: 1,
      icon: '💊',
      color: 'from-rose-500 to-pink-600',
      glow: 'rgba(244,63,94,0.3)',
      title: 'Adverse Drug Reactions (ADRs)',
      problem: 'Over 2 million hospitalizations yearly are caused by ADRs — many preventable with genetic testing.',
      solution: 'PharmaGuard analyzes your VCF genome file to predict high-risk drug interactions before they happen, flagging dangerous compounds for your unique genetic profile.',
      stat: '2M+ hospitalizations/yr',
    },
    {
      id: 2,
      icon: '🧬',
      color: 'from-violet-500 to-purple-600',
      glow: 'rgba(139,92,246,0.3)',
      title: 'One-Size-Fits-All Medicine',
      problem: 'Standard drug dosing ignores genetic variation — what works for 70% of patients may harm or have no effect on others.',
      solution: 'Our AI maps your CYP450 enzyme variants (CYP2D6, CYP2C19, CYP2C9, etc.) to give personalized metabolizer status for each drug, enabling true precision dosing.',
      stat: '~30% of patients are poor metabolizers',
    },
    {
      id: 3,
      icon: '⏱️',
      color: 'from-cyan-500 to-teal-600',
      glow: 'rgba(6,182,212,0.3)',
      title: 'Slow Clinical Genomic Analysis',
      problem: 'Traditional pharmacogenomic lab reports take days to weeks, costing thousands of dollars and delaying treatment.',
      solution: 'PharmaGuard processes Variant Call Format (VCF) files in seconds using our intelligent parsing engine — no lab, no wait, no cost barrier.',
      stat: 'Results in < 10 seconds',
    },
    {
      id: 4,
      icon: '🔒',
      color: 'from-amber-500 to-orange-600',
      glow: 'rgba(245,158,11,0.3)',
      title: 'Patient Data Privacy',
      problem: 'Genomic data is among the most sensitive personal information. Many platforms store it unencrypted or sell it to third parties.',
      solution: 'PharmaGuard features a Privacy Vault — all genomic data stays on your device. We never transmit raw genomic data to our servers. Your DNA, your control.',
      stat: '100% local genomic processing',
    },
    {
      id: 5,
      icon: '🌍',
      color: 'from-emerald-500 to-green-600',
      glow: 'rgba(16,185,129,0.3)',
      title: 'Global Health Inequality',
      problem: 'Precision medicine tools are largely limited to wealthy nations and well-resourced hospitals, leaving billions without access.',
      solution: 'PharmaGuard is free to use and accessible from any browser — democratizing pharmacogenomics for clinicians and patients worldwide, regardless of resources.',
      stat: 'Free, browser-based, no hardware needed',
    },
    {
      id: 6,
      icon: '🤖',
      color: 'from-blue-500 to-indigo-600',
      glow: 'rgba(59,130,246,0.3)',
      title: 'Lack of AI-Assisted Interpretation',
      problem: 'Even when genetic results are available, translating complex variants into clinical decisions is challenging without expert knowledge.',
      solution: 'Our integrated Genomic Chat AI (powered by Google Gemini) explains every result in plain language, answers clinical questions, and provides evidence-based treatment considerations.',
      stat: 'AI explanations in 50+ languages',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="max-w-6xl mx-auto"
    >
      {/* Header */}
      <div className="flex items-center space-x-4 mb-4">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onBack}
          className={`p-2 rounded-full border transition-colors ${darkMode ? 'bg-[#130b29] border-white/10 text-zinc-400 hover:text-white' : 'bg-white border-gray-200 text-gray-400 hover:text-gray-900 shadow-sm'
            }`}
        >
          <ArrowLeft className="w-6 h-6" />
        </motion.button>
        <div>
          <h1 className={`text-3xl font-bold ${darkMode ? 'text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.6)]' : 'text-gray-900'}`}>Our Solutions</h1>
          <p className={`text-sm uppercase tracking-widest font-bold ${darkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>Problems We Solve</p>
        </div>
      </div>

      {/* Hero Banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, duration: 0.6 }}
        className={`mb-12 p-8 rounded-2xl relative overflow-hidden ${darkMode ? 'bg-gradient-to-r from-[#130b29] to-[#1a1040] border border-white/10' : 'bg-gradient-to-r from-violet-50 to-fuchsia-50 border border-violet-100'
          }`}
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-violet-500/10 to-pink-500/10 rounded-full blur-3xl" />
        <div className="relative z-10 max-w-3xl">
          <span className={`inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-4 ${darkMode ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
            }`}>🎯 Mission Statement</span>
          <h2 className={`text-2xl md:text-3xl font-extrabold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Making Precision Medicine <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-fuchsia-500">Accessible to All</span>
          </h2>
          <p className={`text-base leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            Pharmacogenomics has the power to eliminate preventable drug harm, yet most of the world has no access to it. PharmaGuard bridges the gap — using AI and instant genomic analysis to bring the right drug, at the right dose, to every patient, everywhere.
          </p>
        </div>
      </motion.div>

      {/* Problem Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {problems.map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.08, duration: 0.5 }}
            whileHover={{ scale: 1.02, y: -4 }}
            className={`p-[2px] rounded-2xl bg-gradient-to-br ${p.color}`}
            style={{ boxShadow: `0 0 30px ${p.glow}` }}
          >
            <div className={`h-full rounded-[14px] p-6 ${darkMode ? 'bg-[#0f0820]' : 'bg-white'}`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <span className="text-3xl">{p.icon}</span>
                  <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{p.title}</h3>
                </div>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full bg-gradient-to-r ${p.color} text-white whitespace-nowrap ml-2`}>
                  {p.stat}
                </span>
              </div>

              <div className={`mb-3 p-3 rounded-xl ${darkMode ? 'bg-rose-500/10 border border-rose-500/20' : 'bg-rose-50 border border-rose-100'}`}>
                <p className={`text-xs font-bold uppercase tracking-wide mb-1 ${darkMode ? 'text-rose-400' : 'text-rose-500'}`}>⚠ The Problem</p>
                <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{p.problem}</p>
              </div>

              <div className={`p-3 rounded-xl ${darkMode ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-emerald-50 border border-emerald-100'}`}>
                <p className={`text-xs font-bold uppercase tracking-wide mb-1 ${darkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>✓ Our Solution</p>
                <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{p.solution}</p>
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
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try { return localStorage.getItem('pharmaguard_theme') !== 'light'; } catch { return true; }
  });
  const [showSettings, setShowSettings] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('pharmaguard_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setShowSettings(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [isProcessing, setIsProcessing] = useState(false);
  const [showPrivacyVault, setShowPrivacyVault] = useState(false);
  const [pendingResults, setPendingResults] = useState<AnalysisResponse[] | null>(null);
  const [results, setResults] = useState<AnalysisResponse[] | null>(null);

  const [drugInput, setDrugInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  const [user, setUser] = useState<User | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [hasBackend, setHasBackend] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const [view, setView] = useState<'dashboard' | 'profile' | 'analytics' | 'research' | 'community' | 'solutions'>('dashboard');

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
      if (currentUser) {
        setShowAuthModal(false);
      }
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
    <div className={`relative min-h-screen ${darkMode ? 'bg-[#0a0514] text-white' : 'bg-gray-50 text-gray-900'} selection:bg-pink-500/30 overflow-x-hidden font-sans transition-colors duration-300`}>

      <ParticleBackground />

      <PrivacyVault
        isVisible={showPrivacyVault}
        onComplete={onPrivacyVaultComplete}
      />

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />

      {/* Futuristic Navbar */}
      <nav className={`fixed top-0 w-full z-50 border-b ${darkMode ? 'border-white/5 bg-[#0a0514]/80' : 'border-gray-200 bg-white/90'} backdrop-blur-md transition-colors duration-300`}>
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
              <span className={`text-xl font-bold tracking-tight ${darkMode ? 'text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]' : 'text-indigo-900'}`}>Pharma<span className={`text-transparent bg-clip-text bg-gradient-to-r ${darkMode ? 'from-cyan-400 to-pink-500' : 'from-violet-600 to-fuchsia-500'}`}>Guard</span></span>
            </motion.div>

            {/* Nav Links - Center */}
            <div className="hidden md:flex items-center space-x-8">
              <button onClick={() => setView('research')} className={`text-sm font-medium transition-colors ${view === 'research' ? (darkMode ? 'text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]' : 'text-violet-600 font-bold') : (darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900')}`}>Research</button>
              <button onClick={() => setView('community')} className={`text-sm font-medium transition-colors ${view === 'community' ? (darkMode ? 'text-pink-500 drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]' : 'text-fuchsia-600 font-bold') : (darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900')}`}>Community</button>
              <button
                onClick={() => setView('solutions')}
                className={`text-sm font-medium transition-colors relative ${view === 'solutions'
                    ? (darkMode ? 'text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'text-emerald-600 font-bold')
                    : (darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900')
                  }`}
              >
                Solutions
                <span className={`absolute -top-1.5 -right-4 text-[9px] font-black px-1 rounded-full ${darkMode ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600'}`}>NEW</span>
              </button>
            </div>

            <div className="flex items-center space-x-3">
              {/* Badge */}
              <div className={`hidden lg:flex items-center space-x-2 px-3 py-1 rounded-full border shadow-sm ${darkMode ? 'bg-white/5 border-white/10' : 'bg-gray-100 border-gray-200'}`}>
                <Sparkles className="w-3 h-3 text-cyan-500" />
                <span className={`text-[10px] font-bold uppercase tracking-wide ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>✨ Precision Medicine</span>
              </div>

              {/* Settings Button */}
              <div className="relative" ref={settingsRef}>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 30 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowSettings(v => !v)}
                  className={`p-2 rounded-full transition-colors ${darkMode ? 'text-gray-400 hover:text-white hover:bg-white/10' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'}`}
                  title="Settings"
                >
                  <Settings className="w-5 h-5" />
                </motion.button>

                <AnimatePresence>
                  {showSettings && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: -10 }}
                      transition={{ duration: 0.15 }}
                      className={`absolute right-0 top-12 w-64 rounded-2xl shadow-2xl border z-50 overflow-hidden ${darkMode ? 'bg-[#160d30] border-white/10' : 'bg-white border-gray-200'}`}
                    >
                      <div className={`px-4 py-3 border-b ${darkMode ? 'border-white/5' : 'border-gray-100'}`}>
                        <p className={`text-xs font-bold uppercase tracking-widest ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Settings</p>
                      </div>
                      <div className="p-4 space-y-4">
                        {/* Dark / Light Toggle */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            {darkMode ? <Moon className="w-4 h-4 text-purple-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                            <span className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{darkMode ? 'Dark Mode' : 'Light Mode'}</span>
                          </div>
                          <button
                            onClick={() => setDarkMode(d => !d)}
                            className={`relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none ${darkMode ? 'bg-gradient-to-r from-pink-500 to-purple-600' : 'bg-gray-200'}`}
                          >
                            <motion.span
                              layout
                              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                              className={`absolute top-0.5 w-5 h-5 rounded-full shadow-md bg-white ${darkMode ? 'right-0.5' : 'left-0.5'}`}
                            />
                          </button>
                        </div>
                        <div className={`border-t pt-3 ${darkMode ? 'border-white/5' : 'border-gray-100'}`}>
                          <p className={`text-xs mb-2 font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Quick Links</p>
                          {[
                            { label: 'My Profile', action: () => { setView('profile'); setShowSettings(false); } },
                            { label: 'Analytics', action: () => { setView('analytics'); setShowSettings(false); } },
                            { label: 'Research Hub', action: () => { setView('research'); setShowSettings(false); } },
                          ].map(item => (
                            <button key={item.label} onClick={item.action}
                              className={`w-full flex items-center justify-between py-2 px-3 rounded-xl text-sm font-medium transition-colors ${darkMode ? 'hover:bg-white/5 text-gray-300' : 'hover:bg-gray-50 text-gray-700'}`}
                            >
                              {item.label}
                              <ChevronRight className="w-3 h-3 opacity-50" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* AUTH / USER PROFILE BUTTON */}
              {user ? (
                <div className="flex items-center space-x-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    onClick={() => setView('profile')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-full border transition-colors ${darkMode ? 'bg-white/5 hover:bg-white/10 border-white/10' : 'bg-gray-100 hover:bg-gray-200 border-gray-200'}`}
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-[10px] font-bold text-white">
                      {currentProfile.full_name ? currentProfile.full_name[0] : user.email?.[0]?.toUpperCase()}
                    </div>
                    <span className={`text-sm font-bold hidden sm:block ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                      {currentProfile.full_name || 'User'}
                    </span>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    onClick={() => logout()}
                    className={`p-2 rounded-full transition-colors ${darkMode ? 'text-zinc-400 hover:text-rose-400 hover:bg-white/5' : 'text-gray-400 hover:text-rose-500 hover:bg-gray-100'}`}
                    title="Sign Out"
                  >
                    <LogOut className="w-5 h-5" />
                  </motion.button>
                </div>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowAuthModal(true)}
                  className="flex items-center px-6 py-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-full font-bold text-sm shadow-[0_0_15px_rgba(236,72,153,0.4)] hover:shadow-[0_0_25px_rgba(236,72,153,0.6)] transition-all"
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  Sign In
                </motion.button>
              )}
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
        ) : view === 'solutions' ? (
          <SolutionsView onBack={() => setView('dashboard')} darkMode={darkMode} />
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

      {/* Footer */}
      <footer className={`relative z-10 border-t mt-20 ${darkMode ? 'border-white/5 bg-[#08030f]' : 'border-gray-200 bg-white'} transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">

            {/* Brand Column */}
            <div className="md:col-span-1 space-y-5">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center shadow-[0_0_12px_rgba(236,72,153,0.5)]">
                  <Dna className="w-5 h-5 text-white" />
                </div>
                <span className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-indigo-900'}`}>Pharma<span className={`text-transparent bg-clip-text bg-gradient-to-r ${darkMode ? 'from-cyan-400 to-pink-500' : 'from-violet-600 to-fuchsia-500'}`}>Guard</span></span>
              </div>
              <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                The world's most advanced pharmacogenomics analysis platform. Empowering precision medicine for everyone.
              </p>
              {/* Social Icons */}
              <div className="flex items-center space-x-3 pt-2">
                {[
                  { icon: <Twitter className="w-4 h-4" />, href: 'https://twitter.com', label: 'Twitter', color: 'hover:text-cyan-400' },
                  { icon: <Github className="w-4 h-4" />, href: 'https://github.com', label: 'GitHub', color: 'hover:text-white' },
                  { icon: <Linkedin className="w-4 h-4" />, href: 'https://linkedin.com', label: 'LinkedIn', color: 'hover:text-blue-400' },
                  { icon: <Mail className="w-4 h-4" />, href: 'mailto:contact@pharmaguard.ai', label: 'Email', color: 'hover:text-pink-400' },
                ].map(s => (
                  <motion.a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.2, y: -2 }}
                    aria-label={s.label}
                    className={`p-2 rounded-full transition-colors ${darkMode ? 'bg-white/5 text-gray-400 hover:bg-white/10' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'} ${s.color}`}
                  >
                    {s.icon}
                  </motion.a>
                ))}
              </div>
            </div>

            {/* Product Links */}
            <div className="space-y-4">
              <h4 className={`text-sm font-bold uppercase tracking-widest ${darkMode ? 'text-white' : 'text-gray-900'}`}>Product</h4>
              <ul className="space-y-2.5">
                {['Features', 'Pricing', 'Research Hub', 'Community', 'Changelog'].map(item => (
                  <li key={item}>
                    <a href="#" className={`text-sm flex items-center group transition-colors ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>
                      <ChevronRight className="w-3 h-3 mr-1 opacity-0 group-hover:opacity-100 transition-opacity text-pink-500" />
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company Links */}
            <div className="space-y-4">
              <h4 className={`text-sm font-bold uppercase tracking-widest ${darkMode ? 'text-white' : 'text-gray-900'}`}>Company</h4>
              <ul className="space-y-2.5">
                {['About Us', 'Blog', 'Careers', 'Press Kit', 'Privacy Policy', 'Terms of Service'].map(item => (
                  <li key={item}>
                    <a href="#" className={`text-sm flex items-center group transition-colors ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>
                      <ChevronRight className="w-3 h-3 mr-1 opacity-0 group-hover:opacity-100 transition-opacity text-cyan-500" />
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div className="space-y-4">
              <h4 className={`text-sm font-bold uppercase tracking-widest ${darkMode ? 'text-white' : 'text-gray-900'}`}>Contact Us</h4>
              <ul className="space-y-4">
                <li className="flex items-start space-x-3">
                  <Mail className="w-4 h-4 text-pink-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className={`text-[11px] font-bold uppercase tracking-wide ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Email</p>
                    <a href="mailto:contact@pharmaguard.ai" className={`text-sm transition-colors ${darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}>contact@pharmaguard.ai</a>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <Phone className="w-4 h-4 text-cyan-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className={`text-[11px] font-bold uppercase tracking-wide ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Phone</p>
                    <a href="tel:+18005551234" className={`text-sm transition-colors ${darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}>+1 (800) 555-1234</a>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <MapPin className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className={`text-[11px] font-bold uppercase tracking-wide ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Location</p>
                    <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>San Francisco, CA, USA</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className={`mt-12 pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-4 ${darkMode ? 'border-white/5' : 'border-gray-100'}`}>
            <p className={`text-sm flex items-center gap-1.5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              © {new Date().getFullYear()} PharmaGuard AI. Made with
              <Heart className="w-3.5 h-3.5 text-pink-500 fill-current" />
              for precision medicine.
            </p>
            <div className="flex items-center space-x-6">
              {['Privacy', 'Terms', 'Cookies', 'Sitemap'].map(l => (
                <a key={l} href="#" className={`text-xs transition-colors ${darkMode ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'}`}>{l}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
