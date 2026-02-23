import { Annotation } from "@langchain/langgraph";
import { BaseMessage as LangChainBaseMessage } from "@langchain/core/messages";

// 定义工单状态的类型
const TicketStateAnnotation = Annotation.Root({
  // 工单ID
  ticketId: Annotation<string>({
    reducer: (x, y) => y, // 覆盖式更新
    default: () => ""
  }),
  
  // 用户问题
  userQuestion: Annotation<string>({
    reducer: (x, y) => y,
    default: () => ""
  }),
  
  // 工单类型（billing, technical, general）
  ticketType: Annotation<string>({
    reducer: (x, y) => y,
    default: () => "general"
  }),
  
  // 处理步骤记录
  processingSteps: Annotation<string[]>({
    reducer: (x, y) => x.concat(y), // 追加式更新
    default: () => []
  }),
  
  // 重试次数
  retryCount: Annotation<number>({
    reducer: (x, y) => y,
    default: () => 0
  }),
  
  // 工单状态（pending, processing, resolved, needs_review）
  status: Annotation<string>({
    reducer: (x, y) => y,
    default: () => "pending"
  }),
  
  // 对话消息历史
  messages: Annotation<LangChainBaseMessage[]>({
    reducer: (x, y) => x.concat(y),
    default: () => []
  }),
  
  // 最终回复
  finalResponse: Annotation<string>({
    reducer: (x, y) => y,
    default: () => ""
  }),
  
  // 是否需要人工审核
  needsHumanReview: Annotation<boolean>({
    reducer: (x, y) => y,
    default: () => false
  })
});

// 类型别名
export type TicketState = typeof TicketStateAnnotation.State;

export { TicketStateAnnotation };