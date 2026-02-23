import { TicketState } from "../types/ticket.js";

/**
 * 重试节点
 * 当处理失败时，增加重试次数并继续处理
 */
export async function retryNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("\n" + "=".repeat(60));
  console.log(`🔄 [重试节点] 第 ${state.retryCount + 1} 次重试...`);
  console.log("=".repeat(60));
  
  return {
    retryCount: state.retryCount + 1,
    status: "processing",
    processingSteps: [...state.processingSteps, `第 ${state.retryCount + 1} 次重试`]
  };
}