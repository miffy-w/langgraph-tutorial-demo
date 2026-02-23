import { TicketState } from "../types/ticket.js";
import { queryUserInfo } from "../config/database.js";
import { HumanMessage } from "@langchain/core/messages";

/**
 * 查询用户信息节点
 * 从数据库中获取用户信息并添加到上下文
 */
export async function queryUserNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("\n" + "=".repeat(60));
  console.log("👤 [查询节点] 获取用户信息...");
  console.log("=".repeat(60));
  
  const userId = state.ticketId || "user_001";
  const userInfo = await queryUserInfo(userId);

  const contextMessage = new HumanMessage(
    `用户信息：${JSON.stringify(userInfo)}`
  );
  
  return {
    messages: [contextMessage],
    processingSteps: [...state.processingSteps, "已查询用户信息"]
  };
}