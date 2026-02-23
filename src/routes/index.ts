import { END } from "@langchain/langgraph";
import { TicketState } from "../types/ticket.js";

/**
 * 根据工单类型路由到不同的处理节点
 */
export function routeByTicketType(state: TicketState): string {
  console.log(`\n🔀 [路由] 工单类型: ${state.ticketType}`);
  
  switch (state.ticketType) {
    case "billing":
      return "billing_handler";
    case "technical":
      return "technical_handler";
    default:
      return "general_handler";
  }
}

/**
 * 检查是否需要人工审核
 */
export function checkNeedsReview(state: TicketState): string {
  console.log(`\n🔀 [路由] 检查是否需要人工审核: ${state.needsHumanReview}`);
  
  if (state.needsHumanReview) {
    return "human_review";
  }
  return END;
}

/**
 * 检查处理结果，决定是否重试
 * （当前版本暂未使用，保留用于扩展）
 */
export function checkProcessingResult(state: TicketState): string {
  console.log(`\n🔀 [路由] 当前重试次数: ${state.retryCount}`);
  
  // 如果需要人工审核，走人工审核流程
  if (state.needsHumanReview) {
    return "human_review";
  }
  
  // 如果重试次数超过3次，终止
  if (state.retryCount >= 3) {
    console.log("⚠️  [路由] 超过最大重试次数，终止处理");
    return END;
  }
  
  // 根据状态决定是否重试
  if (state.status === "processing") {
    return "retry";
  }
  
  return END;
}