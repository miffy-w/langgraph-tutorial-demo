import { TicketState } from "../types/ticket.js";
import { llm } from "../config/llm.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

/**
 * 账单处理节点
 * 专门处理账单、支付、退款相关问题
 */
export async function billingHandlerNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("\n" + "=".repeat(60));
  console.log("💰 [账单处理节点] 处理账单相关问题...");
  console.log("=".repeat(60));
  
  const response = await llm.invoke([
    new SystemMessage("你是专业的账单客服，熟悉各种账单问题和退款流程。"),
    ...state.messages,
    new HumanMessage(`用户问题：${state.userQuestion}\n请提供详细的账单问题解答。`)
  ]);

  const finalResponse = response.content.toString();
  console.log(`✅ [账单处理节点] 生成回复: ${finalResponse.substring(0, 50)}...`);
  
  return {
    finalResponse,
    status: "resolved",
    processingSteps: [...state.processingSteps, "账单问题已处理"]
  };
}

/**
 * 技术处理节点
 * 专门处理技术问题、bug、系统故障
 */
export async function technicalHandlerNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("\n" + "=".repeat(60));
  console.log("🔧 [技术处理节点] 处理技术问题...");
  console.log("=".repeat(60));
  
  const response = await llm.invoke([
    new SystemMessage("你是资深技术支持工程师，精通各类技术问题的排查和解决。"),
    ...state.messages,
    new HumanMessage(`用户问题：${state.userQuestion}\n请提供技术支持和解决方案。`)
  ]);

  const finalResponse = response.content.toString();
  console.log(`✅ [技术处理节点] 生成回复: ${finalResponse.substring(0, 50)}...`);
  
  return {
    finalResponse,
    status: "resolved",
    processingSteps: [...state.processingSteps, "技术问题已处理"]
  };
}

/**
 * 一般处理节点
 * 处理一般咨询、建议、其他问题
 */
export async function generalHandlerNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("\n" + "=".repeat(60));
  console.log("💬 [一般处理节点] 处理一般咨询...");
  console.log("=".repeat(60));
  
  const response = await llm.invoke([
    new SystemMessage("你是友好的客服代表，能够处理各类咨询问题。"),
    ...state.messages,
    new HumanMessage(`用户问题：${state.userQuestion}\n请提供有帮助的回复。`)
  ]);

  const finalResponse = response.content.toString();
  console.log(`✅ [一般处理节点] 生成回复: ${finalResponse.substring(0, 50)}...`);
  
  return {
    finalResponse,
    status: "resolved",
    processingSteps: [...state.processingSteps, "一般咨询已处理"]
  };
}