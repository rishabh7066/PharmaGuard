import React, { useState } from 'react';
import { DrugAnalysis, RiskLevel, AIExplanation } from '../types';
import { AlertTriangle, CheckCircle, XCircle, HelpCircle, ChevronDown, ChevronUp, Activity, Sparkles, AlertOctagon, RefreshCw, Loader2 } from 'lucide-react';
import { generateClinicalExplanation } from '../services/geminiService';

interface DrugCardProps {
  analysis: DrugAnalysis;
}

const DrugCard: React.FC<DrugCardProps> = ({ analysis }) => {
  const [expanded, setExpanded] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<AIExplanation | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [abortController, setAbortController] = useState<AbortController | null>(null);

  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case RiskLevel.SAFE: return 'bg-emerald-50 border-emerald-200 text-emerald-700';
      case RiskLevel.CAUTION: return 'bg-amber-50 border-amber-200 text-amber-700';
      case RiskLevel.TOXIC: return 'bg-rose-50 border-rose-200 text-rose-700';
      case RiskLevel.INEFFECTIVE: return 'bg-slate-100 border-slate-300 text-slate-700';
      default: return 'bg-gray-50 border-gray-200 text-gray-600';
    }
  };

  const getRiskIcon = (level: RiskLevel) => {
    switch (level) {
      case RiskLevel.SAFE: return <CheckCircle className="w-5 h-5 text-emerald-600" />;
      case RiskLevel.CAUTION: return <AlertTriangle className="w-5 h-5 text-amber-600" />;
      case RiskLevel.TOXIC: return <AlertOctagon className="w-5 h-5 text-rose-600" />;
      case RiskLevel.INEFFECTIVE: return <XCircle className="w-5 h-5 text-slate-500" />;
      default: return <HelpCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  const fetchAIExplanation = async () => {
    // Cancel any ongoing request
    if (abortController) {
      abortController.abort();
    }
    const controller = new AbortController();
    setAbortController(controller);

    setLoadingAI(true);
    setAiError(null);

    try {
      // Create a timeout promise that rejects after 10 seconds
      const timeoutPromise = new Promise<never>((_, reject) => 
        setTimeout(() => {
          if (!controller.signal.aborted) reject(new Error("TIMEOUT"));
        }, 10000)
      );

      // Wrap the service call to check for abortion upon completion
      const servicePromise = generateClinicalExplanation(analysis).then(res => {
        if (controller.signal.aborted) throw new Error("ABORTED");
        return res;
      });

      // Race the API call against the timeout
      const explanation = await Promise.race([
        servicePromise,
        timeoutPromise
      ]) as AIExplanation;

      if (!controller.signal.aborted) {
        setAiExplanation(explanation);
      }
    } catch (error: any) {
      if (controller.signal.aborted || error.message === "ABORTED") return;

      console.error("AI Generation Error:", error);
      if (error.message === "TIMEOUT") {
        setAiError("AI explanation is taking too long.");
      } else {
        setAiError("Unable to generate explanation.");
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoadingAI(false);
        setAbortController(null);
      }
    }
  };

  const handleCancel = () => {
    if (abortController) {
      abortController.abort();
      setAbortController(null);
    }
    setLoadingAI(false);
    setAiError("Request cancelled by user.");
  };

  const handleExpand = () => {
    const nextState = !expanded;
    setExpanded(nextState);

    // Trigger fetch only if expanding, no data exists, not loading, and no previous error
    if (nextState && !aiExplanation && !loadingAI && !aiError) {
      fetchAIExplanation();
    }
  };

  return (
    <div className={`border rounded-lg mb-4 transition-all duration-300 ${expanded ? 'shadow-md' : 'shadow-sm'} bg-white overflow-hidden`}>
      <div 
        className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={handleExpand}
      >
        <div className="flex items-center space-x-4">
          <div className={`p-2 rounded-full ${analysis.riskLevel === RiskLevel.SAFE ? 'bg-emerald-100' : analysis.riskLevel === RiskLevel.TOXIC ? 'bg-rose-100' : 'bg-gray-100'}`}>
             <Activity className="w-5 h-5 text-gray-700" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">{analysis.drugName}</h3>
            <p className="text-sm text-gray-500 font-medium">Gene: {analysis.gene}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className={`px-3 py-1 rounded-full border flex items-center space-x-2 ${getRiskColor(analysis.riskLevel)}`}>
            {getRiskIcon(analysis.riskLevel)}
            <span className="font-semibold text-sm tracking-wide">{analysis.riskLevel}</span>
          </div>
          {expanded ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
        </div>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Clinical Data Column */}
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Genotype Details</h4>
                <div className="bg-white p-3 rounded border border-gray-200 shadow-sm">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-gray-600">Diplotype:</span>
                    <span className="font-mono text-sm font-bold text-gray-900 bg-gray-100 px-2 py-0.5 rounded">{analysis.diplotype}</span>
                  </div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-gray-600">Phenotype:</span>
                    <span className="text-sm font-semibold text-blue-600">{analysis.phenotype}</span>
                  </div>
                  <div className="flex justify-between items-start pt-2 mt-1 border-t border-gray-100">
                    <span className="text-sm text-gray-600 mt-0.5">Variants:</span>
                    <span className={`text-xs font-mono text-right max-w-[140px] break-all ${analysis.detectedVariants && analysis.detectedVariants.length > 0 ? 'text-gray-700' : 'text-gray-400 italic'}`}>
                      {analysis.detectedVariants && analysis.detectedVariants.length > 0 
                        ? analysis.detectedVariants.join(", ") 
                        : "None Detected"}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">CPIC Recommendation</h4>
                <div className="bg-white p-3 rounded border-l-4 border-blue-500 shadow-sm text-sm text-gray-800 leading-relaxed">
                  {analysis.recommendation}
                </div>
              </div>
            </div>

            {/* AI Explanation Column */}
            <div className="space-y-4">
              <h4 className="text-xs font-semibold text-purple-600 uppercase tracking-wider mb-1 flex items-center">
                <Sparkles className="w-3 h-3 mr-1" /> AI Biological Mechanism
              </h4>
              <div className="bg-white p-4 rounded border border-purple-100 shadow-sm min-h-[140px] relative">
                {loadingAI ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-blue-600 bg-white/95 z-10 p-4 text-center backdrop-blur-sm">
                    <Loader2 className="w-8 h-8 animate-spin mb-3 text-blue-500" />
                    <span className="text-sm font-semibold mb-1 text-gray-800">Consulting pharmacokinetic databases...</span>
                    <p className="text-xs text-gray-500 mb-4">Analyzing {analysis.gene} pathways</p>
                    <button 
                      onClick={handleCancel}
                      className="px-4 py-1.5 bg-white border border-gray-300 rounded-full text-xs font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors shadow-sm"
                    >
                      Cancel
                    </button>
                  </div>
                ) : aiError ? (
                  <div className="flex flex-col items-center justify-center h-full text-center p-2">
                    <AlertTriangle className="w-6 h-6 text-amber-500 mb-2"/>
                    <p className="text-xs text-gray-600 mb-3">{aiError}</p>
                    <button 
                      onClick={fetchAIExplanation}
                      className="flex items-center px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-semibold hover:bg-blue-100 transition-colors"
                    >
                      <RefreshCw className="w-3 h-3 mr-1.5"/> Retry
                    </button>
                  </div>
                ) : aiExplanation ? (
                  <div className="prose prose-sm text-gray-700">
                    <p className="text-sm leading-relaxed">{aiExplanation.summary}</p>
                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-[10px] text-gray-400 uppercase">Powered by Gemini 3</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-400 text-sm py-8">
                    Unable to generate explanation.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DrugCard;