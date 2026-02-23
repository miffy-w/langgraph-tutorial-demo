import { TicketState } from "../types/ticket.js";
import { buildWorkflow } from "../graph/workflow.js";

// 编译后的应用实例
const app = buildWorkflow();

/**
 * 运行工单处理
 * @param ticketId 工单ID
 * @param userQuestion 用户问题
 * @param needsReview 是否需要人工审核
 */
export async function runTicketProcessing(
  ticketId: string, 
  userQuestion: string, 
  needsReview: boolean = false
) {
  console.log("\n" + "🎟️ ".repeat(30));
  console.log("开始处理工单");
  console.log("🎟️ ".repeat(30));
  
  const initialState: TicketState = {
    ticketId,
    userQuestion,
    ticketType: "general",
    processingSteps: [],
    retryCount: 0,
    status: "pending",
    messages: [],
    finalResponse: "",
    needsHumanReview: needsReview
  };

  try {
    const result = await app.invoke(initialState);
    
    console.log("\n" + "✅ ".repeat(30));
    console.log("工单处理完成");
    console.log("✅ ".repeat(30));
    console.log(`\n工单ID: ${result.ticketId}`);
    console.log(`工单类型: ${result.ticketType}`);
    console.log(`处理状态: ${result.status}`);
    console.log(`重试次数: ${result.retryCount}`);
    console.log(`\n处理步骤:`);
    result.processingSteps.forEach((step, index) => {
      console.log(`  ${index + 1}. ${step}`);
    });
    console.log(`\n最终回复:`);
    console.log(result.finalResponse);
    console.log("\n" + "=".repeat(60));
    
    return result;
  } catch (error) {
    console.error("❌ 工单处理失败:", error);
    throw error;
  }
}