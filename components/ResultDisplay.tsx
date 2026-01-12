import React, { useState } from 'react';
import { Copy, CheckCircle2, Sparkles, Zap, Heart, Divide } from 'lucide-react';
import { GeneratedResult, PromptVariation } from '../types';

interface ResultDisplayProps {
  result: GeneratedResult;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ result }) => {
  return (
    <div className="w-full h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl overflow-hidden shadow-2xl backdrop-blur-sm h-full flex flex-col">
        
        {/* Header */}
        <div className="bg-slate-900/80 p-6 border-b border-slate-700 text-center">
          <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
            {result.title}
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            已为您生成 3 种不同的调音方案
          </p>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
          {result.variations.map((variation, index) => (
            <VariationCard key={index} variation={variation} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
};

const VariationCard: React.FC<{ variation: PromptVariation, index: number }> = ({ variation, index }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(variation.tags);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 根据类型分配图标和颜色
  const getStyle = (idx: number) => {
    switch (idx) {
      case 0: // 准确执行版
        return { 
          icon: <Divide size={18} className="text-blue-400" />, 
          borderColor: 'border-blue-500/30',
          bgHeader: 'bg-blue-500/10',
          textColor: 'text-blue-300'
        };
      case 1: // 情感强化版
        return { 
          icon: <Heart size={18} className="text-rose-400" />, 
          borderColor: 'border-rose-500/30',
          bgHeader: 'bg-rose-500/10',
          textColor: 'text-rose-300'
        };
      case 2: // 创意冲突版
        return { 
          icon: <Zap size={18} className="text-amber-400" />, 
          borderColor: 'border-amber-500/30',
          bgHeader: 'bg-amber-500/10',
          textColor: 'text-amber-300'
        };
      default:
        return { 
          icon: <Sparkles size={18} />, 
          borderColor: 'border-slate-600',
          bgHeader: 'bg-slate-800',
          textColor: 'text-slate-300'
        };
    }
  };

  const style = getStyle(index);

  return (
    <div className={`rounded-xl border ${style.borderColor} bg-slate-900/50 overflow-hidden transition-all hover:shadow-lg hover:border-opacity-50`}>
      <div className={`px-4 py-3 flex justify-between items-center ${style.bgHeader} border-b ${style.borderColor}`}>
        <div className={`flex items-center gap-2 font-bold ${style.textColor}`}>
          {style.icon}
          <span>{variation.type}</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded text-xs text-slate-300 hover:text-white transition-colors border border-slate-700"
        >
          {copied ? <CheckCircle2 size={14} className="text-green-500" /> : <Copy size={14} />}
          {copied ? '已复制' : '复制'}
        </button>
      </div>

      <div className="p-4 space-y-3">
        {/* Prompt Display */}
        <div className="relative group">
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-200 font-mono text-sm leading-relaxed break-words shadow-inner">
            {variation.tags}
          </div>
        </div>

        {/* Explanation */}
        <div className="flex gap-2 text-xs text-slate-500 italic bg-slate-800/30 p-2 rounded">
          <span className="shrink-0 font-semibold not-italic text-slate-400">融合解析:</span>
          {variation.explanation}
        </div>
      </div>
    </div>
  );
};

export default ResultDisplay;