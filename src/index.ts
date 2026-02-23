import { runTicketProcessing } from "./services/ticket-processor.js";

/**
 * 主函数
 * 运行多个工单处理示例
 */
async function main() {
  console.log("🚀 智能客服工单处理助手启动\n");
  
  // 示例1：账单问题
  console.log("\n" + "📌 示例1: 账单问题");
  await runTicketProcessing(
    "user_001",
    "我上个月的账单好像有问题，多扣了50块钱，能帮我查一下吗？"
  );
  
  // 示例2：技术问题
  console.log("\n\n" + "📌 示例2: 技术问题");
  await runTicketProcessing(
    "user_002",
    "我的账号登录不上去，一直提示密码错误，但我确定密码是对的"
  );
  
  // 示例3：一般咨询
  console.log("\n\n" + "📌 示例3: 一般咨询");
  await runTicketProcessing(
    "user_001",
    "你们的产品支持团队协作功能吗？"
  );
  
  // 示例4：需要人工审核的复杂问题
  console.log("\n\n" + "📌 示例4: 需要人工审核的复杂问题");
  await runTicketProcessing(
    "user_002",
    "我想要申请退款，但是购买已经超过30天了，能不能特殊处理？",
    true // 标记需要人工审核
  );
}

// 运行主函数
main().catch(console.error);