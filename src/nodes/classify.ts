import { TicketState } from "../types/ticket.js";
import { llm } from "../config/llm.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

/**
 * 工单分类节点
 * 根据用户问题自动分类工单类型
 */
export async function classifyTicketNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("\n" + "=".repeat(60));
  console.log("🔍 [分类节点] 开始分析工单类型...");
  console.log("=".repeat(60));
  
  const classificationPrompt = `
你是一个客服工单分类专家。请根据用户的问题，将工单分类为以下类型之一：
- billing: 账单、支付、退款相关
- technical: 技术问题、bug、系统故障
- general: 一般咨询、建议、其他

用户问题：${state.userQuestion}

请只返回分类类型（billing/technical/general），不要包含其他内容。
  `;

  const response = await llm.invoke([
    new SystemMessage("你是客服工单分类专家。"),
    new HumanMessage(classificationPrompt)
  ]);

  const ticketType = response.content.toString().trim().toLowerCase();
  const validTypes = ["billing", "technical", "general"];
  const finalType = validTypes.includes(ticketType) ? ticketType : "general";

  console.log(`📝 [分类节点] 工单类型: ${finalType}`);

  return {
    ticketType: finalType,
    status: "processing",
    processingSteps: [...state.processingSteps, `工单分类为: ${finalType}`]
  };
}