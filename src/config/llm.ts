import { ChatDeepSeek } from "@langchain/deepseek";
import dotenv from "dotenv";

dotenv.config();

// 初始化 DeepSeek 模型
export const llm = new ChatDeepSeek({
  model: "deepseek-chat",
  apiKey: process.env.DEEPSEEK_API_KEY,
});
