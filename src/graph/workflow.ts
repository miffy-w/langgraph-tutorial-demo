import { StateGraph, END } from "@langchain/langgraph";
import { TicketStateAnnotation } from "../types/ticket.js";

// 导入节点
import { classifyTicketNode } from "../nodes/classify.js";
import { 
  billingHandlerNode, 
  technicalHandlerNode, 
  generalHandlerNode 
} from "../nodes/handlers.js";
import { humanReviewNode } from "../nodes/human-review.js";

// 导入路由函数
import { routeByTicketType, checkNeedsReview } from "../routes/index.js";

/**
 * 构建工单处理工作流图
 */
export function buildWorkflow() {
  const workflow = new StateGraph(TicketStateAnnotation)
    // 添加节点
    .addNode("classify", classifyTicketNode)
    .addNode("billing_handler", billingHandlerNode)
    .addNode("technical_handler", technicalHandlerNode)
    .addNode("general_handler", generalHandlerNode)
    .addNode("human_review", humanReviewNode)
    
    // 设置入口
    .addEdge("__start__", "classify")
    
    // 添加条件边：根据工单类型路由
    .addConditionalEdges("classify", routeByTicketType, {
      billing_handler: "billing_handler",
      technical_handler: "technical_handler",
      general_handler: "general_handler"
    })
    
    // 各处理节点后检查是否需要人工审核
    .addConditionalEdges("billing_handler", checkNeedsReview, {
      human_review: "human_review",
      [END]: END
    })
    .addConditionalEdges("technical_handler", checkNeedsReview, {
      human_review: "human_review",
      [END]: END
    })
    .addConditionalEdges("general_handler", checkNeedsReview, {
      human_review: "human_review",
      [END]: END
    })
    
    // 人工审核后结束
    .addEdge("human_review", END);

  // 编译图
  return workflow.compile();
}