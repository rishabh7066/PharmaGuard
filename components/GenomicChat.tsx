import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, X, MessageSquare, Terminal, Bot } from 'lucide-react';
import { sendMessageToChat } from '../services/geminiService';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
}

const GenomicChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 'init', role: 'ai', text: "Quantum Co-Pilot initialized. Genomic context loaded. How can I assist?" }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const responseText = await sendMessageToChat(userMsg.text);
      const aiMsg: Message = { id: (Date.now() + 1).toString(), role: 'ai', text: responseText };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      const errorMsg: Message = { id: (Date.now() + 1).toString(), role: 'ai', text: "ERR: Uplink disrupted." };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[90] flex flex-col items-end">
      {/* Chat Window */}
      <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="mb-4 w-96 h-[500px] glass-panel rounded-2xl border border-white/10 shadow-2xl flex flex-col overflow-hidden backdrop-blur-xl"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-900/40 to-fuchsia-900/40 border-b border-white/10 p-4 flex justify-between items-center text-white">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-fuchsia-400" />
              <div>
                <h3 className="font-bold text-sm tracking-wide">Genomic Co-Pilot</h3>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:text-fuchsia-300 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/20 scrollbar-thin">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex items-start max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mt-1 text-[10px] border border-white/10 ${msg.role === 'user' ? 'ml-2 bg-purple-600' : 'mr-2 bg-zinc-800'}`}>
                    {msg.role === 'user' ? 'U' : 'AI'}
                  </div>
                  <div className={`p-3 text-xs rounded-xl leading-relaxed shadow-sm ${
                    msg.role === 'user' 
                      ? 'bg-purple-600 text-white rounded-tr-none' 
                      : 'bg-white/10 text-zinc-200 border border-white/5 rounded-tl-none'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                 <div className="flex items-start">
                    <div className="w-6 h-6 rounded-full bg-zinc-800 border border-white/10 mr-2 flex items-center justify-center text-[10px]">AI</div>
                    <div className="bg-white/5 rounded-xl px-4 py-3 flex space-x-1 items-center rounded-tl-none">
                       <div className="w-1.5 h-1.5 bg-fuchsia-400 rounded-full animate-bounce"></div>
                       <div className="w-1.5 h-1.5 bg-fuchsia-400 rounded-full animate-bounce delay-100"></div>
                       <div className="w-1.5 h-1.5 bg-fuchsia-400 rounded-full animate-bounce delay-200"></div>
                    </div>
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 bg-white/5 border-t border-white/10">
            <div className="relative flex items-center">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                className="w-full pl-4 pr-10 py-3 bg-black/40 border border-white/10 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 rounded-full text-xs text-white placeholder-zinc-500 outline-none transition-all"
                placeholder="Ask about drug interactions..."
                autoFocus
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="absolute right-2 p-1.5 bg-fuchsia-600 rounded-full text-white hover:bg-fuchsia-500 disabled:opacity-30 disabled:hover:bg-fuchsia-600 transition-colors shadow-lg"
              >
                <Send className="w-3 h-3" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Toggle Button */}
      <motion.button 
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`group flex items-center justify-center w-14 h-14 rounded-full shadow-2xl transition-all duration-300 border ${
            isOpen 
            ? 'bg-zinc-900 border-fuchsia-500 text-fuchsia-400' 
            : 'glass-button text-white border-white/20'
        }`}
      >
        {isOpen ? <X className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
      </motion.button>
    </div>
  );
};

export default GenomicChat;