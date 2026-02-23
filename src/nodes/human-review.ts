import { TicketState } from "../types/ticket.js";

/**
 * 人工审核节点
 * 处理需要人工介入的复杂工单
 */
export async function humanReviewNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("\n" + "=".repeat(60));
  console.log("👤 [人工审核节点] 等待人工审核...");
  console.log("=".repeat(60));
  console.log(`工单ID: ${state.ticketId}`);
  console.log(`用户问题: ${state.userQuestion}`);
  console.log(`工单类型: ${state.ticketType}`);
  console.log(`自动生成的回复: ${state.finalResponse || "无"}`);
  console.log("=".repeat(60));
  
  // 在实际应用中，这里会调用人工审核系统的API
  // 这里我们模拟一个人工审核结果
  const mockHumanResponse = `人工审核通过 - ${state.finalResponse || "需要进一步处理"}`;
  
  console.log(`📝 [人工审核节点] 人工回复: ${mockHumanResponse}`);

  return {
    finalResponse: mockHumanResponse,
    status: "resolved",
    processingSteps: [...state.processingSteps, "已通过人工审核"]
  };
}