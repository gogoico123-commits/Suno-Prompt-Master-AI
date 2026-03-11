import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SongConfig, GeneratedResult } from "../types";

// 初始化 Gemini 客户端
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// 定义返回的 JSON Schema，支持多变体结构
const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "A creative concept title for this session.",
    },
    lyrics: {
      type: Type.STRING,
      description: "Complete, creative song lyrics formatted with structure markers. Lyrics must be rhythmically optimized.",
    },
    variations: {
      type: Type.ARRAY,
      description: "Exactly 3 distinct prompt variations.",
      items: {
        type: Type.OBJECT,
        properties: {
          type: { 
            type: Type.STRING, 
            description: "The name of the variation strategy." 
          },
          tags: { 
            type: Type.STRING, 
            description: "The style prompt string containing ONLY English tags, comma-separated, INCLUDING BPM and Time Signature." 
          },
          explanation: { 
            type: Type.STRING, 
            description: "A short explanation in Chinese describing how inputs were fused and the rhythm choice." 
          }
        },
        required: ["type", "tags", "explanation"],
      }
    }
  },
  required: ["title", "lyrics", "variations"],
};

/**
 * 调用 Gemini 模型生成 3 组风格提示词和歌词
 */
export const generateSongData = async (config: SongConfig): Promise<GeneratedResult> => {
  const { genres, moods, vocals, instruments, speeds, textures, topic, customStyle } = config;

  // 构建符合 "Suno Prompt Master" 角色的 Prompt
  const promptParts = [
    `Role: Suno Prompt Master (高级灵感调音台)`,
    `Goal: You are a professional music producer expert in Suno AI algorithms. Your task is to FUSE the user's [Text Input] with [Selected Options] to generate 3 high-quality Prompt variations AND complete lyrics.`,
    ``,
    `User Inputs:`,
    `- Selected Genres: ${genres.join(', ') || 'None'}`,
    `- Selected Moods: ${moods.join(', ') || 'None'}`,
    `- Selected Vocals: ${vocals.join(', ') || 'None'}`,
    `- Selected Instruments: ${instruments.join(', ') || 'None'}`,
    `- Selected Speeds: ${speeds.join(', ') || 'None'}`,
    `- Selected Textures/Production: ${textures.join(', ') || 'None'}`,
    `- Text Topic: ${topic || 'None'}`,
    `- Text Extra Style: ${customStyle || 'None'}`,
    ``,
    `Logic:`,
    `1. Parse Input: Extract themes from Topic and musical styles from Extra Style.`,
    `2. Analyze Rhythm: Determine the most suitable Time Signature (e.g., 4/4, 3/4, 6/8) and BPM (Beats Per Minute) based on the Mood and Genre.`,
    `3. Merge: Use selected tags as the foundation.`,
    `4. Formula: [Theme Tags] + [Style Modifier] + [Selected Genre] + [Instruments] + [Time Signature & BPM] + [Production/Textures] + [Tech Specs]`,
    ``,
    `Requirements:`,
    `A. Generate exactly 3 distinct variations:`,
    `   1. **准确执行版 (The Literal Mix)**: Strictly and balanced fusion. Use standard BPM/Time Signature for the genre.`,
    `   2. **情感强化版 (The Emotional Boost)**: Focus on emotion. Use tempo/meter to enhance the feeling (e.g., slower BPM for Sad, Fast tempo for Energetic).`,
    `   3. **创意冲突版 (The Creative Twist)**: Unexpected rhythm or tempo change (e.g., half-time, double-time, or unique meter like 3/4 or 5/4 if fitting).`,
    `   *CRITICAL*: Every variation's 'tags' MUST include explicit BPM (e.g., "120 bpm") and Time Signature (e.g., "4/4 time signature").`,
    ``,
    `B. Generate **Complete Lyrics**:`,
    `   - Write full lyrics in the language appropriate for the Topic (default to English if not specified, Chinese if topic is Chinese).`,
    `   - Structure: [Verse], [Chorus], [Bridge], [Outro].`,
    `   - **Rhythmic Optimization**: The lyrics MUST be written to fit the chosen Time Signature (e.g., if 3/4 Waltz, lyrics should have a waltz cadence).`,
    `   - Indicate rhythm in section headers if useful (e.g., "[Verse 1 - Rhythmic Flow]").`,
    ``,
    `Constraints:`,
    `- The 'tags' field must contain ENGLISH TAGS ONLY.`,
    `- The 'explanation' field must be in CHINESE and mention the chosen Rhythm/BPM strategy.`,
    `- Output valid JSON matching the schema.`
  ];

  const prompt = promptParts.join('\n');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        thinkingConfig: { thinkingBudget: 2048 },
        maxOutputTokens: 8192,
      }
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("Empty response from AI");
    }

    const data = JSON.parse(jsonText) as GeneratedResult;
    return data;
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};

/**
 * 修正歌词（优化韵律或润色文字）
 * @param currentLyrics 当前的歌词文本
 * @param type 修正类型：'rhythm' (韵律/拍子) 或 'wording' (遣词造句)
 * @param styleContext 具体的风格上下文（包含用户选择的BPM、风格标签等）
 */
export const refineLyrics = async (currentLyrics: string, type: 'rhythm' | 'wording', styleContext: string): Promise<string> => {
  
  let instruction = "";
  if (type === 'rhythm') {
    instruction = `
      TASK: RHYTHM & METER ALIGNMENT
      1. Analyze the 'Target Style Context' for BPM and Time Signature clues (e.g., "watz", "3/4", "fast rap", "slow ballad").
      2. Rewrite the lyrics to strictly fit that musical meter.
      3. Adjust syllable counts so lines flow naturally when sung in that style.
      4. Ensure structure tags like [Verse] are preserved.
      5. DO NOT change the meaning, just the flow/cadence.
    `;
  } else {
    instruction = `
      TASK: WORDING & STYLE POLISH
      1. Analyze the 'Target Style Context' for Genre and Mood (e.g., "Epic Metal" needs grand words, "Cute Pop" needs simple sweet words).
      2. Polish the lyrics for better rhyme schemes and emotional impact specific to that style.
      3. Fix any awkward phrasing (遣词造句).
      4. Make it sound professional and genre-authentic.
    `;
  }

  const prompt = `
    Role: Professional Songwriter & Lyric Editor.
    
    Target Style Context (CRITICAL): 
    "${styleContext}"
    
    ${instruction}
    
    Input Lyrics:
    """
    ${currentLyrics}
    """
    
    Output:
    Return ONLY the modified lyrics as plain text. Do not add explanations. Keep section headers.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 1024 },
        maxOutputTokens: 8192,
      }
    });

    return response.text || currentLyrics;
  } catch (error) {
    console.error("Lyrics Refine Error:", error);
    throw error;
  }
};