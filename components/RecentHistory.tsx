import React from 'react';
import { Clock, ChevronRight, FileCode, Trash2 } from 'lucide-react';
import { HistoryItem } from '../types';

interface RecentHistoryProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

const RecentHistory: React.FC<RecentHistoryProps> = ({ history, onSelect, onClear }) => {
  if (history.length === 0) return null;

  return (
    <div className="w-full p-[2px] bg-gradient-to-b from-pink-500/20 to-purple-500/20 rounded-2xl">
      <div className="bg-[#130b29] rounded-[14px] overflow-hidden border border-white/5 shadow-lg">
        <div className="p-4 border-b border-white/5 bg-white/5 flex justify-between items-center">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center">
            <Clock className="w-3 h-3 mr-2 text-pink-500" />
            Recent Logs
          </h3>
          <button 
            onClick={onClear}
            className="text-[10px] text-gray-500 hover:text-rose-400 transition-colors flex items-center uppercase font-bold tracking-wider"
          >
            <Trash2 className="w-3 h-3 mr-1" /> Clear
          </button>
        </div>
        <div className="divide-y divide-white/5">
          {history.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelect(item)}
              className="w-full p-4 hover:bg-white/5 transition-colors flex items-center justify-between group text-left"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-black/40 text-pink-400 rounded-lg border border-white/5 group-hover:border-pink-500/50 transition-colors shadow-inner">
                  <FileCode className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-300 group-hover:text-white transition-colors">{item.patientId}</p>
                  <p className="text-[10px] text-gray-500">
                    {new Date(item.timestamp).toLocaleDateString()} • {item.drugCount} Entries
                  </p>
                </div>
              </div>
              <ChevronRight className="w-3 h-3 text-gray-600 group-hover:text-pink-400 transition-colors" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RecentHistory;