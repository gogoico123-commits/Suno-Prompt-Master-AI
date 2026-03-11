// 定义用户选择的配置结构
export interface SongConfig {
  genres: string[];
  moods: string[];
  instruments: string[];
  vocals: string[];
  speeds: string[];
  textures: string[];
  topic: string;
  customStyle: string;
}

// 定义单个 Prompt 变体结构
export interface PromptVariation {
  type: string;        // 变体类型名称，例如 "准确执行版 (The Literal Mix)"
  tags: string;        // 英文 Prompt 标签
  explanation: string; // 中文融合解析
}

// 定义 Gemini 返回的生成结果结构
export interface GeneratedResult {
  title: string;
  variations: PromptVariation[]; // 包含 3 组变体
  lyrics: string; // 完整歌词
}

// 标签类别定义
export interface TagCategory {
  id: keyof Omit<SongConfig, 'topic' | 'customStyle'>;
  label: string;
  options: string[];
  singleSelect?: boolean;
}