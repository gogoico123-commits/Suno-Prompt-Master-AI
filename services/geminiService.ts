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
    variations: {
      type: Type.ARRAY,
      description: "Exactly 3 distinct prompt variations.",
      items: {
        type: Type.OBJECT,
        properties: {
          type: { 
            type: Type.STRING, 
            description: "The name of the variation strategy (e.g., '准确执行版 (Literal Mix)', '情感强化版 (Emotional Boost)', '创意冲突版 (Creative Twist)')." 
          },
          tags: { 
            type: Type.STRING, 
            description: "The style prompt string containing ONLY English tags, comma-separated." 
          },
          explanation: { 
            type: Type.STRING, 
            description: "A short explanation in Chinese describing how inputs were fused." 
          }
        },
        required: ["type", "tags", "explanation"],
      }
    }
  },
  required: ["title", "variations"],
};

/**
 * 调用 Gemini 模型生成 3 组风格提示词
 * @param config 用户选择的配置
 * @returns 生成的歌曲数据
 */
export const generateSongData = async (config: SongConfig): Promise<GeneratedResult> => {
  const { genres, moods, vocals, instruments, topic, customStyle } = config;

  // 构建符合 "Suno Prompt Master" 角色的 Prompt
  const promptParts = [
    `Role: Suno Prompt Master (高级灵感调音台)`,
    `Goal: You are a professional music producer expert in Suno AI algorithms. Your task is to FUSE the user's [Text Input] with [Selected Options] to generate 3 high-quality Prompt variations.`,
    ``,
    `User Inputs:`,
    `- Selected Genres: ${genres.join(', ') || 'None'}`,
    `- Selected Moods: ${moods.join(', ') || 'None'}`,
    `- Selected Vocals: ${vocals.join(', ') || 'None'}`,
    `- Selected Instruments: ${instruments.join(', ') || 'None'}`,
    `- Text Topic: ${topic || 'None'}`,
    `- Text Extra Style: ${customStyle || 'None'}`,
    ``,
    `Logic:`,
    `1. Parse Input: Extract themes from Topic and musical styles from Extra Style.`,
    `2. Merge: Use selected tags as the foundation.`,
    `3. Formula: [Theme Tags] + [Style Modifier] + [Selected Genre] + [Instruments] + [Tech Specs]`,
    ``,
    `Requirements:`,
    `Generate exactly 3 distinct variations:`,
    `1. **准确执行版 (The Literal Mix)**: Strictly and balanced fusion of text and options.`,
    `2. **情感强化版 (The Emotional Boost)**: Focus on the emotion in the text, finding sub-genres that best express it.`,
    `3. **创意冲突版 (The Creative Twist)**: Keep the theme but use an unexpected genre twist (e.g. changing tempo or mixing contrasting styles).`,
    ``,
    `Constraints:`,
    `- The 'tags' field must contain ENGLISH TAGS ONLY.`,
    `- The 'explanation' field must be in CHINESE.`,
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
        thinkingConfig: { thinkingBudget: 2048 }, // 增加思考预算以确保逻辑融合更准确
        maxOutputTokens: 4096, 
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