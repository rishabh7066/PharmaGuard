import React, { useState, useEffect } from 'react';
import { X, Mail, Lock, Loader2, AlertCircle, Database, Plug, Check } from 'lucide-react';
import { signInWithEmail, signUpWithEmail, loginWithGoogle, isSupabaseConfigured, updateSupabaseConfig } from '../services/supabase';
import { motion } from 'framer-motion';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isConfigured, setIsConfigured] = useState(true);

  // Config State
  const [configUrl, setConfigUrl] = useState('');
  const [configKey, setConfigKey] = useState('');

  useEffect(() => {
    setIsConfigured(isSupabaseConfigured());
  }, [isOpen]);

  const handleConfigSave = () => {
    if (!configUrl || !configKey) {
      setError("Please enter both URL and API Key");
      return;
    }
    updateSupabaseConfig(configUrl, configKey);
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmail(email, password);
        onClose();
      } else {
        const { user } = await signUpWithEmail(email, password);
        if (user && !user.email_confirmed_at) {
          setMessage("Account created! Please check your email to confirm your subscription.");
        } else {
          onClose();
        }
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      ></motion.div>

      {/* Modal Card */}
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative glass-panel rounded-3xl border border-white/10 shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="flex justify-end p-4 absolute top-0 right-0 z-10">
          <button 
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 overflow-y-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white tracking-tight">
              {isLogin ? 'Welcome Back' : 'Initialize Profile'}
            </h2>
            <p className="text-sm text-zinc-500 mt-2 uppercase tracking-widest font-bold">
              {isLogin ? 'Enter Credentials' : 'Create New Identity'}
            </p>
          </div>

          {!isConfigured && (
            <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-left space-y-3">
               <div className="flex items-start">
                  <Database className="w-5 h-5 text-amber-500 mr-3 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-amber-400 uppercase">Backend Missing</h4>
                    <p className="text-[10px] text-amber-200/80 mt-1">
                      Configure Supabase keys for cloud sync.
                    </p>
                  </div>
               </div>
               
               <div className="space-y-2">
                 <input 
                   type="text" 
                   placeholder="URL (https://xyz.supabase.co)"
                   className="w-full text-xs p-3 bg-black/40 border border-amber-500/30 rounded-lg text-amber-100 focus:border-amber-500 outline-none"
                   value={configUrl}
                   onChange={(e) => setConfigUrl(e.target.value)}
                 />
                 <input 
                   type="password" 
                   placeholder="Public Key"
                   className="w-full text-xs p-3 bg-black/40 border border-amber-500/30 rounded-lg text-amber-100 focus:border-amber-500 outline-none"
                   value={configKey}
                   onChange={(e) => setConfigKey(e.target.value)}
                 />
                 <button 
                   onClick={handleConfigSave}
                   className="w-full flex justify-center items-center py-2 bg-amber-600/50 text-amber-200 text-xs font-bold rounded-lg hover:bg-amber-600/70 border border-amber-500/50 transition-colors"
                 >
                   <Plug className="w-3 h-3 mr-1" /> CONNECT
                 </button>
               </div>
            </div>
          )}

          {isConfigured ? (
            <>
              {/* Social Auth */}
              <button
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center px-4 py-3 border border-white/10 rounded-xl text-sm font-medium text-zinc-300 bg-white/5 hover:bg-white/10 transition-colors mb-6 group"
              >
                <svg className="w-5 h-5 mr-3 opacity-70 group-hover:opacity-100" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                Sign in with Google
              </button>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-2 bg-black text-zinc-500 uppercase font-bold">Or continue with</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-1 uppercase tracking-wide">Email</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-4 w-4 text-zinc-500" />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="block w-full pl-10 pr-4 py-3 bg-black/30 border border-white/10 rounded-xl text-zinc-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-sm outline-none transition-all"
                      placeholder="doctor@clinic.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-1 uppercase tracking-wide">Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-zinc-500" />
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      minLength={6}
                      className="block w-full pl-10 pr-4 py-3 bg-black/30 border border-white/10 rounded-xl text-zinc-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-sm outline-none transition-all"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-lg flex items-center font-bold">
                    <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                    {error}
                  </div>
                )}

                {message && (
                  <div className="p-3 bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs rounded-lg flex items-center font-bold">
                    <Check className="w-4 h-4 mr-2 flex-shrink-0" />
                    {message}
                  </div>
                )}

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-full shadow-lg text-sm font-bold text-white bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:shadow-xl hover:from-purple-500 hover:to-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all uppercase tracking-wider"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    isLogin ? 'Authenticate' : 'Create Account'
                  )}
                </motion.button>
              </form>

              <div className="mt-8 text-center">
                <button 
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setError(null);
                    setMessage(null);
                  }}
                  className="text-xs font-bold text-fuchsia-400 hover:text-fuchsia-300 uppercase tracking-widest transition-colors"
                >
                  {isLogin ? 'Create New Identity' : 'Already have credentials?'}
                </button>
              </div>
            </>
          ) : (
            <div className="text-center p-4 bg-white/5 rounded-xl border border-white/5">
               <p className="text-zinc-500 text-xs mb-2">Connect backend to unlock:</p>
               <ul className="text-[10px] text-zinc-400 space-y-1">
                 <li>• Email / Password Login</li>
                 <li>• Google OAuth</li>
                 <li>• Real-time History Sync</li>
               </ul>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default AuthModal;