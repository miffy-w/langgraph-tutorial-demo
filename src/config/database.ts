// 模拟用户信息数据库
export const userDatabase: Record<string, any> = {
  "user_001": {
    name: "张三",
    email: "zhangsan@example.com",
    plan: "premium",
    balance: 199.99,
    activeSubscription: true
  },
  "user_002": {
    name: "李四",
    email: "lisi@example.com",
    plan: "basic",
    balance: 0,
    activeSubscription: false
  }
};

// 查询用户信息的工具函数
export async function queryUserInfo(userId: string): Promise<any> {
  console.log(`🔎 [数据库] 查询用户信息: ${userId}`);
  
  // 模拟API调用延迟
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const userInfo = userDatabase[userId] || {
    name: "未知用户",
    email: "unknown@example.com",
    plan: "free",
    balance: 0,
    activeSubscription: false
  };

  console.log(`✅ [数据库] 用户信息: ${JSON.stringify(userInfo)}`);
  return userInfo;
}