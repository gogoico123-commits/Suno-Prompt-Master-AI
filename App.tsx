import React, { useState } from 'react';
import { SongConfig, GeneratedResult } from './types';
import { TAG_CATEGORIES, INITIAL_CONFIG } from './constants';
import { generateSongData } from './services/geminiService';
import TagSelector from './components/TagSelector';
import ResultDisplay from './components/ResultDisplay';
import { Wand2, Loader2, Sparkles, RefreshCw, Music, ChevronDown, ChevronUp, Settings } from 'lucide-react';

const App: React.FC = () => {
  // 核心状态管理
  const [config, setConfig] = useState<SongConfig>(INITIAL_CONFIG);
  const [result, setResult] = useState<GeneratedResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  // 处理标签选择/取消选择的逻辑
  const handleTagToggle = (category: keyof SongConfig, value: string, singleSelect?: boolean) => {
    setConfig((prev) => {
      const currentList = prev[category] as string[];
      if (singleSelect) {
        // 单选模式：如果已选则取消，否则替换
        return {
          ...prev,
          [category]: currentList.includes(value) ? [] : [value]
        };
      } else {
        // 多选模式
        if (currentList.includes(value)) {
          return { ...prev, [category]: currentList.filter((item) => item !== value) };
        } else {
          return { ...prev, [category]: [...currentList, value] };
        }
      }
    });
  };

  // 生成逻辑
  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await generateSongData(config);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Failed to generate content. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // 随机组合逻辑
  const handleRandomize = () => {
    const randomPick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
    const randomPickMultiple = (arr: string[], count: number) => {
      const shuffled = [...arr].sort(() => 0.5 - Math.random());
      return shuffled.slice(0, count);
    };

    setConfig({
      ...config,
      genres: randomPickMultiple(TAG_CATEGORIES[0].options, 2),
      moods: randomPickMultiple(TAG_CATEGORIES[1].options, 2),
      vocals: [randomPick(TAG_CATEGORIES[2].options)],
      instruments: randomPickMultiple(TAG_CATEGORIES[3].options, 2),
      speeds: [],
      textures: [],
    });
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Title Section */}
        <header className="mb-10 text-center space-y-2">
          <div className="flex items-center justify-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-500/20">
              <Sparkles className="text-white" size={24} />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-white">
              Suno Prompt Master <span className="text-indigo-400">AI</span>
            </h1>
          </div>
          <p className="text-slate-400 text-lg">
            高级灵感调音台：融合您的创意与专业参数，生成 3 种不同维度的 Prompt
          </p>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          
          {/* Left Panel: Controls */}
          <div className="xl:col-span-5 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <span className="w-1 h-6 bg-indigo-500 rounded-full block"></span>
                  配置 (Configuration)
                </h2>
                <button 
                  onClick={handleRandomize}
                  className="text-xs flex items-center gap-1 text-slate-400 hover:text-indigo-400 transition-colors"
                  title="Randomize Tags"
                >
                  <RefreshCw size={14} /> 随机组合
                </button>
              </div>

              {/* Basic Tag Categories */}
              {TAG_CATEGORIES.filter(c => !['speeds', 'textures'].includes(c.id)).map((category) => (
                <TagSelector
                  key={category.id}
                  label={category.label}
                  options={category.options}
                  selected={config[category.id] as string[]}
                  onToggle={(val) => handleTagToggle(category.id, val, category.singleSelect)}
                  singleSelect={category.singleSelect}
                />
              ))}

              {/* Advanced Section Toggle */}
              <div className="py-2">
                <button
                  onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
                  className="flex items-center justify-center gap-2 w-full text-sm font-medium text-slate-400 hover:text-indigo-400 transition-colors py-2"
                >
                  <div className="flex-1 h-px bg-slate-800"></div>
                  <Settings size={16} />
                  <span>高级选项 (Advanced)</span>
                  {isAdvancedOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  <div className="flex-1 h-px bg-slate-800"></div>
                </button>
              </div>

              {/* Advanced Tag Categories */}
              {isAdvancedOpen && (
                <div className="space-y-6 bg-slate-800/30 p-4 rounded-xl border border-slate-800/50 mb-6">
                  {TAG_CATEGORIES.filter(c => ['speeds', 'textures'].includes(c.id)).map((category) => (
                    <TagSelector
                      key={category.id}
                      label={category.label}
                      options={category.options}
                      selected={config[category.id] as string[]}
                      onToggle={(val) => handleTagToggle(category.id, val, category.singleSelect)}
                      singleSelect={category.singleSelect}
                    />
                  ))}
                </div>
              )}

              {/* Topic Input */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  📝 歌曲主题 (Topic)
                </h3>
                <textarea
                  value={config.topic}
                  onChange={(e) => setConfig({ ...config, topic: e.target.value })}
                  placeholder="请输入主题或歌词意境 (例如：赛博朋克战斗，或者一段具体的歌词...)"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all h-24 resize-none"
                />
              </div>

               {/* Custom Style Input */}
               <div className="mb-8">
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  🎨 额外风格要求 (Style Modifier)
                </h3>
                <input
                  type="text"
                  value={config.customStyle}
                  onChange={(e) => setConfig({ ...config, customStyle: e.target.value })}
                  placeholder="例如：像周杰伦，快节奏，适合睡觉..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                />
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerate}
                disabled={loading}
                className={`
                  w-full py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-3 transition-all transform hover:scale-[1.02] active:scale-[0.98]
                  ${loading 
                    ? 'bg-slate-700 cursor-not-allowed text-slate-400' 
                    : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-500/25'}
                `}
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" /> 调音中 (Mixing)...
                  </>
                ) : (
                  <>
                    <Wand2 size={20} /> 生成方案 (Generate Mixes)
                  </>
                )}
              </button>
              
              {error && (
                <div className="mt-4 p-3 bg-red-900/20 border border-red-800/50 rounded-lg text-red-300 text-sm text-center">
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Results */}
          <div className="xl:col-span-7">
            {result ? (
              <ResultDisplay result={result} config={config} />
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-slate-600 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/30 p-8 text-center">
                <Music size={48} className="mb-4 opacity-20" />
                <h3 className="text-xl font-semibold mb-2 text-slate-500">等待输入</h3>
                <p className="max-w-xs mx-auto text-slate-500">
                  我是您的 Suno Prompt Master。<br/>
                  请在左侧输入您的创意，我将为您生成 3 种不同风格的调音方案。
                </p>
              </div>
            )}
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default App;