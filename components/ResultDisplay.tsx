import React, { useState, useEffect } from 'react';
import { Copy, CheckCircle2, Sparkles, Zap, Heart, Divide, FileText, Edit3, Save, Wand2, Music, Check, X, ArrowRight, ArrowRightLeft, Settings2 } from 'lucide-react';
import { GeneratedResult, PromptVariation, SongConfig } from '../types';
import { refineLyrics } from '../services/geminiService';

interface ResultDisplayProps {
  result: GeneratedResult;
  config: SongConfig;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, config }) => {
  return (
    <div className="w-full h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl overflow-hidden shadow-2xl backdrop-blur-sm h-full flex flex-col">
        
        {/* Header */}
        <div className="bg-slate-900/80 p-6 border-b border-slate-700 text-center">
          <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
            {result.title}
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            已为您生成 3 种调音方案及专属歌词
          </p>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
          {/* Variations Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Sparkles size={16} /> 风格提示词 (Prompts)
            </h3>
            {result.variations.map((variation, index) => (
              <VariationCard key={index} variation={variation} index={index} />
            ))}
          </div>

          {/* Lyrics Section */}
          <div className="space-y-4 pt-4 border-t border-slate-700/50">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <FileText size={16} /> 歌词编辑器 (Lyrics Editor)
            </h3>
            <LyricsEditor initialLyrics={result.lyrics} variations={result.variations} config={config} />
          </div>
        </div>
      </div>
    </div>
  );
};

interface LyricsEditorProps {
  initialLyrics: string;
  config: SongConfig;
  variations: PromptVariation[];
}

const LyricsEditor: React.FC<LyricsEditorProps> = ({ initialLyrics, config, variations }) => {
  const [lyrics, setLyrics] = useState(initialLyrics);
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // AI State
  const [aiLoading, setAiLoading] = useState<'rhythm' | 'wording' | null>(null);
  
  // Comparison State
  const [pendingLyrics, setPendingLyrics] = useState<string | null>(null);
  const [originalVersion, setOriginalVersion] = useState<string | null>(null);

  // Configuration Modal State
  const [showConfigModal, setShowConfigModal] = useState<'rhythm' | 'wording' | null>(null);
  const [selectedVarIndex, setSelectedVarIndex] = useState<number>(0);
  const [customContext, setCustomContext] = useState<string>("");

  // Update logic when result changes
  useEffect(() => {
    setLyrics(initialLyrics);
    setPendingLyrics(null);
    setOriginalVersion(null);
    setIsEditing(false);
    // Reset selection defaults
    if (variations.length > 0) {
      setCustomContext(variations[0].tags);
    }
  }, [initialLyrics, variations]);

  // When variation selection changes in modal, update the custom context box
  useEffect(() => {
    if (variations[selectedVarIndex]) {
      setCustomContext(variations[selectedVarIndex].tags);
    }
  }, [selectedVarIndex, variations]);

  const handleCopy = () => {
    navigator.clipboard.writeText(lyrics);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openConfigModal = (type: 'rhythm' | 'wording') => {
    setShowConfigModal(type);
    // Ensure context is synced with current selection on open
    setCustomContext(variations[selectedVarIndex]?.tags || "");
  };

  const confirmAiRefine = async () => {
    if (!showConfigModal) return;
    const type = showConfigModal;
    setShowConfigModal(null); // Close modal
    
    setAiLoading(type);
    try {
      const currentSnapshot = lyrics;
      // Pass the customized context string to the service
      const refinedText = await refineLyrics(lyrics, type, customContext);
      
      setOriginalVersion(currentSnapshot);
      setPendingLyrics(refinedText);
    } catch (error) {
      console.error("Failed to refine lyrics", error);
      alert("AI 优化失败，请重试");
    } finally {
      setAiLoading(null);
    }
  };

  const applyChanges = () => {
    if (pendingLyrics) {
      setLyrics(pendingLyrics);
      setPendingLyrics(null);
      setOriginalVersion(null);
      setIsEditing(true);
    }
  };

  const discardChanges = () => {
    setPendingLyrics(null);
    setOriginalVersion(null);
  };

  const isComparing = pendingLyrics !== null && originalVersion !== null;

  return (
    <div className={`rounded-xl border transition-all duration-300 ${isComparing ? 'border-amber-500/50 bg-slate-900/90 ring-2 ring-amber-500/10' : isEditing ? 'border-indigo-500/50 bg-slate-900/80 ring-2 ring-indigo-500/20' : 'border-slate-700 bg-slate-900/50'} overflow-hidden group relative`}>
      
      {/* Config Modal Overlay */}
      {showConfigModal && (
        <div className="absolute inset-0 z-50 bg-slate-950/95 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-slate-900 border border-indigo-500/30 rounded-xl shadow-2xl p-6 space-y-5">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Settings2 className="text-indigo-400" size={20} />
                {showConfigModal === 'rhythm' ? '配置律动优化 (Configure Rhythm)' : '配置遣词润色 (Configure Polish)'}
              </h3>
              <button onClick={() => setShowConfigModal(null)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-3">
                  1. 选择基准风格 (Select Base Style)
                </label>
                <div className="space-y-2">
                  {variations.map((v, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedVarIndex(idx)}
                      className={`w-full text-left p-3 rounded-lg border text-sm transition-all flex items-center gap-3
                        ${selectedVarIndex === idx 
                          ? 'bg-indigo-900/30 border-indigo-500/50 text-indigo-100 ring-1 ring-indigo-500/30' 
                          : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-800/80'}
                      `}
                    >
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center
                        ${selectedVarIndex === idx ? 'border-indigo-400 bg-indigo-400' : 'border-slate-500'}
                      `}>
                        {selectedVarIndex === idx && <Check size={10} className="text-slate-900" />}
                      </div>
                      <span className="font-medium">{v.type}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                  2. 排列组合上下文 (Customize Context)
                </label>
                <p className="text-xs text-slate-500 mb-2">
                  AI 将根据以下标签来调整{showConfigModal === 'rhythm' ? '长短句和重音' : '词汇和韵脚'}。您可以手动修改以混合不同风格。
                </p>
                <textarea
                  value={customContext}
                  onChange={(e) => setCustomContext(e.target.value)}
                  className="w-full h-24 bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm text-slate-300 focus:border-indigo-500 outline-none resize-none font-mono"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => setShowConfigModal(null)}
                className="flex-1 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors text-sm font-medium"
              >
                取消
              </button>
              <button 
                onClick={confirmAiRefine}
                className="flex-1 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 transition-colors text-sm font-bold flex items-center justify-center gap-2"
              >
                <Wand2 size={16} /> 开始优化
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="px-4 py-3 flex flex-wrap gap-2 justify-between items-center bg-slate-800/50 border-b border-slate-700">
        
        {isComparing ? (
          <div className="flex w-full justify-between items-center animate-in fade-in slide-in-from-top-2">
             <div className="flex items-center gap-2 text-amber-400 font-medium text-sm">
                <ArrowRightLeft size={16} />
                <span>修改前后对比确认</span>
             </div>
             <div className="flex gap-2">
                <button 
                  onClick={discardChanges}
                  className="flex items-center gap-1 px-3 py-1.5 rounded text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
                >
                  <X size={14} /> 放弃
                </button>
                <button 
                  onClick={applyChanges}
                  className="flex items-center gap-1 px-3 py-1.5 rounded text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-lg shadow-indigo-500/20 transition-colors"
                >
                  <Check size={14} /> 应用修改
                </button>
             </div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors border
                  ${isEditing 
                    ? 'bg-indigo-600 text-white border-indigo-500 hover:bg-indigo-500' 
                    : 'bg-slate-800 text-slate-300 border-slate-600 hover:bg-slate-700 hover:text-white'}
                `}
              >
                {isEditing ? <Save size={14} /> : <Edit3 size={14} />}
                {isEditing ? '完成编辑' : '手动修改'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
                <button
                  onClick={() => openConfigModal('rhythm')}
                  disabled={!!aiLoading}
                  className="flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-700 text-xs text-slate-300 disabled:opacity-50 transition-colors"
                  title="配置律动优化"
                >
                  {aiLoading === 'rhythm' ? <Wand2 size={13} className="animate-spin text-purple-400" /> : <Music size={13} className="text-purple-400" />}
                  <span className="hidden sm:inline">AI 律动校正...</span>
                </button>
                <div className="w-px bg-slate-700 mx-1"></div>
                <button
                  onClick={() => openConfigModal('wording')}
                  disabled={!!aiLoading}
                  className="flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-700 text-xs text-slate-300 disabled:opacity-50 transition-colors"
                  title="配置遣词润色"
                >
                  {aiLoading === 'wording' ? <Wand2 size={13} className="animate-spin text-amber-400" /> : <Sparkles size={13} className="text-amber-400" />}
                  <span className="hidden sm:inline">AI 遣词润色...</span>
                </button>
              </div>

              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-xs text-slate-300 hover:text-white transition-colors border border-slate-700"
              >
                {copied ? <CheckCircle2 size={14} className="text-green-500" /> : <Copy size={14} />}
                <span className="hidden sm:inline">{copied ? '已复制' : '复制'}</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Editor/Display Area */}
      <div className="relative h-[400px]">
        {isComparing ? (
          <div className="absolute inset-0 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-700/50">
            <div className="flex-1 flex flex-col overflow-hidden bg-slate-950/40">
              <div className="px-3 py-1.5 bg-red-900/10 border-b border-red-500/10 text-red-400 text-[10px] font-bold uppercase tracking-wider text-center">
                修改前 (Original)
              </div>
              <div className="p-4 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 h-full">
                 <pre className="font-sans text-sm text-slate-400/80 leading-relaxed whitespace-pre-wrap">{originalVersion}</pre>
              </div>
            </div>
            
            <div className="hidden md:flex flex-col justify-center items-center w-0 relative z-10">
               <div className="absolute bg-slate-800 rounded-full p-1 border border-slate-700 text-slate-400 shadow-xl">
                 <ArrowRight size={14} />
               </div>
            </div>

            <div className="flex-1 flex flex-col overflow-hidden bg-slate-950/20">
              <div className="px-3 py-1.5 bg-green-900/10 border-b border-green-500/10 text-green-400 text-[10px] font-bold uppercase tracking-wider text-center">
                修改后 (New Version)
              </div>
              <div className="p-4 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 h-full">
                 <pre className="font-sans text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{pendingLyrics}</pre>
              </div>
            </div>
          </div>
        ) : (
          <>
            {isEditing ? (
              <textarea
                value={lyrics}
                onChange={(e) => setLyrics(e.target.value)}
                className="w-full h-full p-4 bg-slate-950/50 text-slate-200 font-sans text-sm leading-relaxed outline-none resize-none scrollbar-thin scrollbar-thumb-slate-700"
                spellCheck={false}
              />
            ) : (
              <div className="p-4 bg-slate-950/30 h-full overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700">
                <pre className="font-sans text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {lyrics || "暂无歌词生成..."}
                </pre>
              </div>
            )}
          </>
        )}
        
        {aiLoading && (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[1px] flex flex-col items-center justify-center z-20 text-white">
            <Wand2 className="animate-spin mb-2 text-indigo-400" size={32} />
            <p className="text-sm font-medium animate-pulse">AI 正在{aiLoading === 'rhythm' ? '计算时值律动' : '推敲遣词造句'}...</p>
          </div>
        )}
      </div>
      
      <div className="px-4 py-2 bg-slate-900/80 border-t border-slate-800 text-[10px] text-slate-500 flex justify-between">
        <span>* AI 调整建议人工核对</span>
        <span>
          {isComparing 
             ? `变化: ${Math.abs((pendingLyrics?.length || 0) - (originalVersion?.length || 0))} 字符` 
             : `${lyrics.length} 字符`
          }
        </span>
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

  const getStyle = (idx: number) => {
    switch (idx) {
      case 0: 
        return { 
          icon: <Divide size={18} className="text-blue-400" />, 
          borderColor: 'border-blue-500/30',
          bgHeader: 'bg-blue-500/10',
          textColor: 'text-blue-300'
        };
      case 1: 
        return { 
          icon: <Heart size={18} className="text-rose-400" />, 
          borderColor: 'border-rose-500/30',
          bgHeader: 'bg-rose-500/10',
          textColor: 'text-rose-300'
        };
      case 2: 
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
        <div className="relative group">
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-200 font-mono text-sm leading-relaxed break-words shadow-inner">
            {variation.tags}
          </div>
        </div>

        <div className="flex gap-2 text-xs text-slate-500 italic bg-slate-800/30 p-2 rounded">
          <span className="shrink-0 font-semibold not-italic text-slate-400">融合解析:</span>
          {variation.explanation}
        </div>
      </div>
    </div>
  );
};

export default ResultDisplay;