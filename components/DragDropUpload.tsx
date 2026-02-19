import React, { useCallback, useState } from 'react';
import { UploadCloud, Loader2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface DragDropUploadProps {
  onFileUpload: (file: File) => void;
  isProcessing: boolean;
}

const DragDropUpload: React.FC<DragDropUploadProps> = ({ onFileUpload, isProcessing }) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = (file: File): boolean => {
    if (file.size > 5 * 1024 * 1024) { 
      setError("File exceeds 5MB capacity.");
      return false;
    }
    if (!file.name.endsWith('.vcf') && !file.name.endsWith('.txt')) {
      setError("Invalid Protocol. Required: .vcf or .txt");
      return false;
    }
    setError(null);
    return true;
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        onFileUpload(file);
      }
    }
  }, [onFileUpload]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        onFileUpload(file);
      }
    }
  };

  return (
    <motion.div 
      whileHover={{ scale: 1.01 }}
      className={`p-[2px] rounded-[24px] bg-gradient-to-br from-pink-500/50 via-purple-500/50 to-cyan-500/50 w-full ${dragActive ? 'scale-105' : ''} transition-all duration-300`}
    >
      <div 
        className={`relative flex flex-col items-center justify-center w-full h-72 rounded-[22px] overflow-hidden backdrop-blur-md transition-all duration-300
          ${error 
            ? 'bg-rose-900/20' 
            : isProcessing 
              ? 'bg-[#0a0514]/70 cursor-wait' 
              : dragActive 
                ? 'bg-[#130b29]' 
                : 'bg-[#0a0514]/50 hover:bg-[#0a0514]/70'
          }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input 
          id="dropzone-file" 
          type="file" 
          className="hidden" 
          accept=".vcf,.txt"
          onChange={handleChange}
          disabled={isProcessing}
        />
        
        {/* Animated Background Gradient */}
        {!error && !isProcessing && (
          <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 via-transparent to-cyan-400/5 opacity-30 pointer-events-none"></div>
        )}

        {isProcessing ? (
          <div className="text-center relative z-10 flex flex-col items-center">
             <div className="relative mb-6">
                <div className="absolute inset-0 bg-purple-500/50 blur-xl rounded-full animate-pulse"></div>
                <Loader2 className="w-12 h-12 text-purple-500 animate-spin relative z-10" />
             </div>
            <p className="text-xl font-bold text-white tracking-tight animate-pulse drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">Decrypting Genome...</p>
            <p className="text-sm text-gray-400 mt-2">Accessing Pharmacokinetic Database</p>
          </div>
        ) : (
          <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-full cursor-pointer relative z-10">
            <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
              <motion.div 
                animate={dragActive ? { y: -10, scale: 1.1 } : { y: 0, scale: 1 }}
                className={`p-5 rounded-full mb-6 transition-all duration-500 ${error ? 'bg-rose-500/20 text-rose-400' : 'bg-gradient-to-br from-pink-500 to-purple-600 text-white shadow-[0_0_20px_rgba(236,72,153,0.5)]'}`}
              >
                {error ? <AlertCircle className="w-8 h-8"/> : <UploadCloud className="w-8 h-8" />}
              </motion.div>
              <p className="mb-2 text-xl font-bold text-white">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-cyan-400">
                   Drop VCF Asset
                </span>
              </p>
              <p className="text-sm text-gray-500 max-w-xs mx-auto">
                Securely upload VCF data (max 5MB)
              </p>
              {error && (
                 <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 px-4 py-2 bg-rose-500/20 rounded-full border border-rose-500/30 text-rose-300 text-xs font-bold">
                   {error}
                 </motion.div>
              )}
            </div>
          </label>
        )}
      </div>
    </motion.div>
  );
};

export default DragDropUpload;