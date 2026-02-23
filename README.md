# LangGraph + TypeScript + DeepSeek 从0到1入门教程：智能客服工单处理助手

## 章节1：LangGraph核心概念与应用场景

### 1.1 核心概念（节点/边/状态/图）：生活化类比讲解

LangGraph 是一个用于构建有状态、多代理应用程序的框架。让我们用工厂流水线的类比来理解它的核心概念：

**节点（Node） - 流水线工位**
- 每个节点就像工厂流水线上的一个工位，负责完成特定的任务
- 例如：一个工位负责检查产品质量，另一个工位负责包装产品
- 在 LangGraph 中，节点可以是调用大模型、执行工具函数、人工审核等操作

**边（Edge） - 传送带**
- 边连接不同的节点，就像传送带连接不同的工位
- 控制数据（状态）从一个节点流向下一个节点
- 可以是单向的（普通边）或根据条件选择不同路径（条件边）

**状态（State） - 产品随附信息**
- 状态就像产品上附带的标签信息，记录产品的属性和处理历史
- 随着产品在流水线上移动，信息不断被更新和传递
- 在 LangGraph 中，状态是一个可变的数据结构，在整个图的执行过程中被共享和修改

**图（Graph） - 整条流水线**
- 图就是整条流水线的完整设计
- 定义了所有节点如何连接、数据如何流动、何时开始和结束
- LangGraph 提供了构建这种复杂流程图的工具

### 1.2 LangGraph vs 普通流程代码：对比说明优势

| 特性 | 普通流程代码 | LangGraph |
|------|-------------|-----------|
| 状态管理 | 需要手动维护变量和状态传递 | 自动管理状态，节点间共享状态 |
| 流程控制 | 使用 if-else、switch 等硬编码逻辑 | 通过图的拓扑结构直观表达流程 |
| 可视化 | 代码逻辑难以直观理解 | 可生成流程图，清晰展示执行路径 |
| 扩展性 | 添加新功能需要大量修改代码 | 新增节点和边即可，改动最小 |
| 循环与重试 | 需要手动实现循环逻辑 | 内置循环支持，可轻松配置重试机制 |
| 调试追踪 | 需要手动打印日志 | 内置状态追踪，可查看每一步的输入输出 |

### 1.3 适用场景：重点说明本案例（工单处理）的适配性

LangGraph 特别适合以下场景：

1. **多步骤决策流程** - 需要根据中间结果决定下一步操作
2. **状态追踪需求** - 需要记录每个阶段的处理状态
3. **条件分支逻辑** - 不同情况需要走不同的处理路径
4. **人工干预节点** - 某些步骤需要人工确认或处理
5. **循环重试机制** - 失败后需要自动重试的场景

**智能客服工单处理助手** 是 LangGraph 的典型应用场景：
- 工单需要经过多个处理阶段（分类、查询、处理、审核）
- 不同类型的工单需要不同的处理流程
- 需要追踪工单的完整处理历史
- 复杂工单需要人工介入
- 处理失败需要自动重试

---

## 章节2：环境搭建与基础配置

### 2.1 依赖安装

首先确保已安装 Node.js（建议 v18 或更高版本）。

```bash
# 创建项目目录
mkdir langgraph-tutorial
cd langgraph-tutorial

# 初始化 package.json
npm init -y

# 安装核心依赖
npm install @langchain/core @langchain/langgraph @langchain/deepseek zod

# 安装开发依赖
npm install -D typescript tsx @types/node
```

**依赖说明：**
- `@langchain/core` - LangChain 核心库
- `@langchain/langgraph` - LangGraph 主要库
- `@langchain/deepseek` - DeepSeek 官方适配器
- `zod` - 用于状态类型定义和验证
- `typescript` - TypeScript 编译器
- `tsx` - 用于直接运行 TypeScript 文件

### 2.2 DeepSeek API 密钥获取与环境变量配置

**获取 DeepSeek API 密钥：**
1. 访问 [DeepSeek 开放平台](https://platform.deepseek.com/)
2. 注册/登录账号
3. 进入 API Keys 页面
4. 创建新的 API Key 并保存

**创建 .env 文件：**
```env
# DeepSeek API 配置
DEEPSEEK_API_KEY=your_deepseek_api_key_here
```

**安装 dotenv 包：**
```bash
npm install dotenv
```

### 2.3 TypeScript 配置（tsconfig.json）

创建 `tsconfig.json` 文件：

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "node",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "allowSyntheticDefaultImports": true,
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

**配置说明：**
- `target: ES2022` - 编译目标为 ES2022
- `module: ESNext` - 使用 ES 模块
- `moduleResolution: node` - Node.js 风格的模块解析
- `strict: true` - 启用严格模式

**更新 package.json 脚本：**
```json
{
  "scripts": {
    "dev": "tsx src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  }
}
```

---

## 章节3：LangGraph核心功能拆解

### 3.1 状态（State）定义：TS类型定义+解释

状态是 LangGraph 中最重要的概念之一。它定义了整个图的共享数据结构。

```typescript
import { Annotation, StateGraph } from "@langchain/langgraph";
import { BaseMessage } from "@langchain/core/messages";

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
  messages: Annotation<BaseMessage[]>({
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
type TicketState = typeof TicketStateAnnotation.State;
```

**关键概念解释：**

1. **Annotation.Root()** - 创建状态定义的根对象
2. **reducer** - 定义如何合并新旧状态值：
   - 覆盖式（`(x, y) => y`）：新值覆盖旧值
   - 追加式（`(x, y) => x.concat(y)`）：将新值追加到数组
3. **default** - 字段的默认值函数
4. **类型别名** - 使用 `typeof` 导出实际的 TypeScript 类型

### 3.2 节点（Node）开发：大模型节点/工具节点/人工节点

#### 3.2.1 大模型调用节点

```typescript
import { StateGraph } from "@langchain/langgraph";
import { ChatDeepSeek } from "@langchain/deepseek";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import dotenv from "dotenv";

dotenv.config();

// 初始化 DeepSeek 模型
export const llm = new ChatDeepSeek({
  model: "deepseek-chat",
  apiKey: process.env.DEEPSEEK_API_KEY,
});

// 工单分类节点
async function classifyTicketNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("🔍 [分类节点] 开始分析工单类型...");
  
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
    processingSteps: [...state.processingSteps, `工单分类为: ${finalType}`]
  };
}
```

#### 3.2.2 工具调用节点（查询用户信息）

```typescript
// 模拟用户信息数据库
const userDatabase: Record<string, any> = {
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
async function queryUserInfo(userId: string): Promise<any> {
  console.log(`🔎 [工具节点] 查询用户信息: ${userId}`);
  
  // 模拟API调用延迟
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const userInfo = userDatabase[userId] || {
    name: "未知用户",
    email: "unknown@example.com",
    plan: "free",
    balance: 0,
    activeSubscription: false
  };

  console.log(`✅ [工具节点] 用户信息: ${JSON.stringify(userInfo)}`);
  return userInfo;
}

// 查询用户信息节点
async function queryUserNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("👤 [查询节点] 获取用户信息...");
  
  // 从工单ID中提取用户ID（模拟）
  const userId = state.ticketId || "user_001";
  const userInfo = await queryUserInfo(userId);

  const contextMessage = `用户信息：${JSON.stringify(userInfo)}`;
  
  return {
    messages: [new HumanMessage(contextMessage)],
    processingSteps: [...state.processingSteps, "已查询用户信息"]
  };
}
```

#### 3.2.3 处理工单节点（大模型生成回复）

```typescript
// 处理工单节点
async function processTicketNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("⚙️  [处理节点] 生成工单回复...");
  
  let prompt = "";
  
  switch (state.ticketType) {
    case "billing":
      prompt = `作为客服专家，请处理以下账单相关问题。根据用户信息和历史消息，生成专业、友好的回复。

用户问题：${state.userQuestion}
处理历史：${state.processingSteps.join("; ")}`;
      break;
    case "technical":
      prompt = `作为技术支持专家，请处理以下技术问题。分析问题并提供解决方案。

用户问题：${state.userQuestion}
处理历史：${state.processingSteps.join("; ")}`;
      break;
    default:
      prompt = `作为客服代表，请处理以下咨询。生成有帮助、友好的回复。

用户问题：${state.userQuestion}
处理历史：${state.processingSteps.join("; ")}`;
  }

  const response = await llm.invoke([
    new SystemMessage("你是专业的客服代表，始终提供友好、准确的回复。"),
    ...state.messages,
    new HumanMessage(prompt)
  ]);

  const finalResponse = response.content.toString();
  console.log(`✅ [处理节点] 生成回复: ${finalResponse.substring(0, 50)}...`);

  return {
    finalResponse,
    status: "resolved",
    processingSteps: [...state.processingSteps, "已生成最终回复"]
  };
}
```

#### 3.2.4 人工审核节点

```typescript
// 人工审核节点
async function humanReviewNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("👤 [人工审核节点] 等待人工审核...");
  
  console.log("\n" + "=".repeat(50));
  console.log("⚠️  该工单需要人工审核");
  console.log("=".repeat(50));
  console.log(`工单ID: ${state.ticketId}`);
  console.log(`用户问题: ${state.userQuestion}`);
  console.log(`工单类型: ${state.ticketType}`);
  console.log(`自动生成的回复: ${state.finalResponse || "无"}`);
  console.log("=" .repeat(50));
  console.log("\n请提供人工审核回复（输入 'approve' 批准自动回复，或输入自定义回复）：");
  
  // 在实际应用中，这里可以调用人工审核系统的API
  // 这里我们模拟一个人工输入过程
  // 注意：在实际生产环境中，应该使用更安全的方式处理人工输入
  
  // 模拟人工审核（在实际应用中，这里会等待真正的人工输入）
  const mockHumanResponse = `人工审核通过 - ${state.finalResponse || "需要进一步处理"}`;
  
  console.log(`📝 [人工审核节点] 人工回复: ${mockHumanResponse}`);

  return {
    finalResponse: mockHumanResponse,
    status: "resolved",
    processingSteps: [...state.processingSteps, "已通过人工审核"]
  };
}
```

### 3.3 边与条件分支：根据工单类型分流逻辑

```typescript
// 路由函数：根据工单类型决定下一步
function routeByTicketType(state: TicketState): string {
  console.log(`🔀 [路由] 工单类型: ${state.ticketType}`);
  
  // 根据工单类型路由到不同的处理节点
  switch (state.ticketType) {
    case "billing":
      return "billing_handler";
    case "technical":
      return "technical_handler";
    default:
      return "general_handler";
  }
}

// 路由函数：检查是否需要人工审核
function checkNeedsReview(state: TicketState): string {
  console.log(`🔀 [路由] 检查是否需要人工审核: ${state.needsHumanReview}`);
  
  if (state.needsHumanReview) {
    return "human_review";
  }
  return "end";
}

// 路由函数：检查处理结果，决定是否重试
function checkProcessingResult(state: TicketState): string {
  console.log(`🔀 [路由] 当前重试次数: ${state.retryCount}`);
  
  // 如果需要人工审核，走人工审核流程
  if (state.needsHumanReview) {
    return "human_review";
  }
  
  // 如果重试次数超过3次，终止
  if (state.retryCount >= 3) {
    console.log("⚠️  [路由] 超过最大重试次数，终止处理");
    return "end";
  }
  
  // 根据状态决定是否重试
  if (state.status === "processing") {
    return "retry";
  }
  
  return "end";
}
```

### 3.4 循环与终止条件：工单重试逻辑

```typescript
// 重试节点
async function retryNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log(`🔄 [重试节点] 第 ${state.retryCount + 1} 次重试...`);
  
  return {
    retryCount: state.retryCount + 1,
    status: "processing",
    processingSteps: [...state.processingSteps, `第 ${state.retryCount + 1} 次重试`]
  };
}

// 专门处理账单问题的节点
async function billingHandlerNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("💰 [账单处理节点] 处理账单相关问题...");
  
  const response = await llm.invoke([
    new SystemMessage("你是专业的账单客服，熟悉各种账单问题和退款流程。"),
    new HumanMessage(`用户问题：${state.userQuestion}\n请提供详细的账单问题解答。`)
  ]);

  const finalResponse = response.content.toString();
  
  return {
    finalResponse,
    status: "resolved",
    processingSteps: [...state.processingSteps, "账单问题已处理"]
  };
}

// 专门处理技术问题的节点
async function technicalHandlerNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("🔧 [技术处理节点] 处理技术问题...");
  
  const response = await llm.invoke([
    new SystemMessage("你是资深技术支持工程师，精通各类技术问题的排查和解决。"),
    new HumanMessage(`用户问题：${state.userQuestion}\n请提供技术支持和解决方案。`)
  ]);

  const finalResponse = response.content.toString();
  
  return {
    finalResponse,
    status: "resolved",
    processingSteps: [...state.processingSteps, "技术问题已处理"]
  };
}

// 专门处理一般咨询的节点
async function generalHandlerNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("💬 [一般处理节点] 处理一般咨询...");
  
  const response = await llm.invoke([
    new SystemMessage("你是友好的客服代表，能够处理各类咨询问题。"),
    new HumanMessage(`用户问题：${state.userQuestion}\n请提供有帮助的回复。`)
  ]);

  const finalResponse = response.content.toString();
  
  return {
    finalResponse,
    status: "resolved",
    processingSteps: [...state.processingSteps, "一般咨询已处理"]
  };
}
```

---

## 章节4：完整案例开发（智能客服工单处理助手）

### 4.1 案例整体设计

#### 4.1.1 工作流整体结构

```mermaid
graph TB
    subgraph "入口层"
        Start[/"__start__ (开始)"/]
    end
    
    subgraph "分类层"
        Classify["🔍 classify (工单分类节点)"]
    end
    
    subgraph "处理层"
        Billing["💰 billing_handler (账单处理)"]
        Technical["🔧 technical_handler (技术处理)"]
        General["💬 general_handler (一般处理)"]
    end
    
    subgraph "审核层"
        HumanReview["👤 human_review (人工审核)"]
    end
    
    subgraph "出口层"
        End[/"END (结束)"/]
    end
    
    Start --> Classify
    
    Classify -->|"billing"| Billing
    Classify -->|"technical"| Technical
    Classify -->|"general"| General
    
    Billing -->|"needsReview=true"| HumanReview
    Billing -->|"needsReview=false"| End
    
    Technical -->|"needsReview=true"| HumanReview
    Technical -->|"needsReview=false"| End
    
    General -->|"needsReview=true"| HumanReview
    General -->|"needsReview=false"| End
    
    HumanReview --> End
```

#### 4.1.2 节点详细说明

| 节点名称 | 节点类型 | 功能描述 | 输入 | 输出 |
|---------|---------|---------|------|------|
| `classify` | LLM节点 | 使用DeepSeek模型分析用户问题，自动分类工单类型 | 用户问题 | ticketType (billing/technical/general) |
| `billing_handler` | LLM节点 | 专门处理账单、支付、退款相关问题 | 用户问题 + 用户信息 | finalResponse |
| `technical_handler` | LLM节点 | 专门处理技术问题、bug、系统故障 | 用户问题 + 用户信息 | finalResponse |
| `general_handler` | LLM节点 | 处理一般咨询、建议、其他问题 | 用户问题 + 用户信息 | finalResponse |
| `human_review` | 人工节点 | 处理需要人工介入的复杂工单 | 自动生成的回复 | 人工审核后的回复 |

#### 4.1.3 状态流转图

```mermaid
stateDiagram-v2
    [*] --> Pending: 创建工单
    
    Pending --> Processing: classify节点执行
    Processing --> Processing: ticketType分类
    
    Processing --> Billing: 类型=billing
    Processing --> Technical: 类型=technical
    Processing --> General: 类型=general
    
    Billing --> Resolved: 处理成功
    Technical --> Resolved: 处理成功
    General --> Resolved: 处理成功
    
    Billing --> HumanReview: 需要人工审核
    Technical --> HumanReview: 需要人工审核
    General --> HumanReview: 需要人工审核
    
    HumanReview --> Resolved: 审核通过
    
    Resolved --> [*]: 结束
    
    note right of Pending
        status: pending
        ticketType: general
        retryCount: 0
    end note
    
    note right of Processing
        status: processing
        ticketType: 分类完成
        processingSteps: 分类
    end note
    
    note right of Resolved
        status: resolved
        finalResponse: 已生成
        processingSteps: 完整记录
    end note
```

#### 4.1.4 路由决策树

```mermaid
graph LR
    A[工单分类节点] --> B{ticketType?}
    
    B -->|billing| C[账单处理节点]
    B -->|technical| D[技术处理节点]
    B -->|general| E[一般处理节点]
    
    C --> F{needsHumanReview?}
    D --> F
    E --> F
    
    F -->|true| G[人工审核节点]
    F -->|false| H[END]
    
    G --> H
```

#### 4.1.5 完整执行流程图

```mermaid
sequenceDiagram
    participant User as 用户
    participant Start as __start__
    participant Classify as classify节点
    participant LLM as DeepSeek模型
    participant Billing as billing_handler
    participant Technical as technical_handler
    participant General as general_handler
    participant Review as 人工审核
    participant Finish as 结束节点
    
    User->>Start: 提交工单
    Start->>Classify: 触发分类
    
    Classify->>LLM: 发送分类请求
    LLM-->>Classify: 返回ticketType
    
    Note over Classify: 分类完成
    
    alt ticketType = billing
        Classify->>Billing: 路由到账单处理
        Billing->>LLM: 生成账单回复
        LLM-->>Billing: 返回回复
        alt needsHumanReview = true
            Billing->>Review: 转人工审核
            Review->>Finish: 返回审核结果
        else needsHumanReview = false
            Billing->>Finish: 直接结束
        end
    else ticketType = technical
        Classify->>Technical: 路由到技术处理
        Technical->>LLM: 生成技术回复
        LLM-->>Technical: 返回回复
        alt needsHumanReview = true
            Technical->>Review: 转人工审核
            Review->>Finish: 返回审核结果
        else needsHumanReview = false
            Technical->>Finish: 直接结束
        end
    else ticketType = general
        Classify->>General: 路由到一般处理
        General->>LLM: 生成一般回复
        LLM-->>General: 返回回复
        alt needsHumanReview = true
            General->>Review: 转人工审核
            Review->>Finish: 返回审核结果
        else needsHumanReview = false
            General->>Finish: 直接结束
        end
    end
    
    Finish-->>User: 返回处理结果
```

**流程说明：**
1. **入口层** - 工单通过 `__start__` 节点进入系统
2. **分类层** - `classify` 节点使用 DeepSeek 模型自动分类工单类型
3. **处理层** - 根据分类结果路由到对应的处理节点（账单/技术/一般）
4. **审核层** - 如果 `needsHumanReview` 为 true，进入人工审核节点
5. **出口层** - 通过 `END` 节点输出最终处理结果

**节点特点：**
- 所有处理节点都使用 DeepSeek LLM 生成回复
- 人工审核节点模拟了人工介入场景
- 状态在整个流程中自动传递和更新
- 支持条件分支，实现智能路由

### 4.2 完整代码（包含所有节点、图的组装、运行逻辑）

```typescript
import { 
  Annotation, 
  StateGraph, 
  END 
} from "@langchain/langgraph";
import { 
  ChatDeepSeek 
} from "@langchain/deepseek";
import { 
  HumanMessage, 
  SystemMessage,
  BaseMessage 
} from "@langchain/core/messages";
import dotenv from "dotenv";

dotenv.config();

// ============================================================
// 1. 状态定义
// ============================================================

const TicketStateAnnotation = Annotation.Root({
  ticketId: Annotation<string>({
    reducer: (x, y) => y,
    default: () => ""
  }),
  
  userQuestion: Annotation<string>({
    reducer: (x, y) => y,
    default: () => ""
  }),
  
  ticketType: Annotation<string>({
    reducer: (x, y) => y,
    default: () => "general"
  }),
  
  processingSteps: Annotation<string[]>({
    reducer: (x, y) => x.concat(y),
    default: () => []
  }),
  
  retryCount: Annotation<number>({
    reducer: (x, y) => y,
    default: () => 0
  }),
  
  status: Annotation<string>({
    reducer: (x, y) => y,
    default: () => "pending"
  }),
  
  messages: Annotation<BaseMessage[]>({
    reducer: (x, y) => x.concat(y),
    default: () => []
  }),
  
  finalResponse: Annotation<string>({
    reducer: (x, y) => y,
    default: () => ""
  }),
  
  needsHumanReview: Annotation<boolean>({
    reducer: (x, y) => y,
    default: () => false
  })
});

type TicketState = typeof TicketStateAnnotation.State;

// ============================================================
// 2. 初始化模型
// ============================================================

const llm = new ChatDeepSeek({
  model: "deepseek-chat",
  apiKey: process.env.DEEPSEEK_API_KEY,
});

// ============================================================
// 3. 模拟数据库
// ============================================================

const userDatabase: Record<string, any> = {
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

// ============================================================
// 4. 节点定义
// ============================================================

// 4.1 工单分类节点
async function classifyTicketNode(state: TicketState): Promise<Partial<TicketState>> {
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

// 4.2 查询用户信息节点
async function queryUserNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("\n" + "=".repeat(60));
  console.log("👤 [查询节点] 获取用户信息...");
  console.log("=".repeat(60));
  
  const userId = state.ticketId || "user_001";
  const userInfo = userDatabase[userId] || {
    name: "未知用户",
    email: "unknown@example.com",
    plan: "free",
    balance: 0,
    activeSubscription: false
  };

  console.log(`✅ [查询节点] 用户信息: ${JSON.stringify(userInfo)}`);

  const contextMessage = new HumanMessage(
    `用户信息：${JSON.stringify(userInfo)}`
  );
  
  return {
    messages: [contextMessage],
    processingSteps: [...state.processingSteps, "已查询用户信息"]
  };
}

// 4.3 账单处理节点
async function billingHandlerNode(state: TicketState): Promise<Partial<TicketState>> {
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

// 4.4 技术处理节点
async function technicalHandlerNode(state: TicketState): Promise<Partial<TicketState>> {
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

// 4.5 一般处理节点
async function generalHandlerNode(state: TicketState): Promise<Partial<TicketState>> {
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

// 4.6 重试节点
async function retryNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("\n" + "=".repeat(60));
  console.log(`🔄 [重试节点] 第 ${state.retryCount + 1} 次重试...`);
  console.log("=".repeat(60));
  
  return {
    retryCount: state.retryCount + 1,
    status: "processing",
    processingSteps: [...state.processingSteps, `第 ${state.retryCount + 1} 次重试`]
  };
}

// 4.7 人工审核节点
async function humanReviewNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("\n" + "=".repeat(60));
  console.log("👤 [人工审核节点] 等待人工审核...");
  console.log("=".repeat(60));
  console.log(`工单ID: ${state.ticketId}`);
  console.log(`用户问题: ${state.userQuestion}`);
  console.log(`工单类型: ${state.ticketType}`);
  console.log(`自动生成的回复: ${state.finalResponse || "无"}`);
  console.log("=".repeat(60));
  
  const mockHumanResponse = `人工审核通过 - ${state.finalResponse || "需要进一步处理"}`;
  
  console.log(`📝 [人工审核节点] 人工回复: ${mockHumanResponse}`);

  return {
    finalResponse: mockHumanResponse,
    status: "resolved",
    processingSteps: [...state.processingSteps, "已通过人工审核"]
  };
}

// ============================================================
// 5. 路由函数
// ============================================================

function routeByTicketType(state: TicketState): string {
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

function checkNeedsReview(state: TicketState): string {
  console.log(`\n🔀 [路由] 检查是否需要人工审核: ${state.needsHumanReview}`);
  
  if (state.needsHumanReview) {
    return "human_review";
  }
  return END;
}

// ============================================================
// 6. 构建图
// ============================================================

const workflow = new StateGraph(TicketStateAnnotation)
  // 添加节点
  .addNode("classify", classifyTicketNode)
  .addNode("billing_handler", billingHandlerNode)
  .addNode("technical_handler", technicalHandlerNode)
  .addNode("general_handler", generalHandlerNode)
  .addNode("human_review", humanReviewNode)
  
  // 设置入口
  .addEdge("__start__", "classify")
  
  // 添加条件边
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
const app = workflow.compile();

// ============================================================
// 7. 运行示例
// ============================================================

async function runTicketProcessing(ticketId: string, userQuestion: string, needsReview: boolean = false) {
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

// ============================================================
// 8. 主函数
// ============================================================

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
```

### 4.3 代码逐行解释（重点标注核心逻辑）

**核心逻辑说明：**

1. **状态定义（第17-64行）**
   - 使用 `Annotation.Root()` 创建状态定义
   - 每个字段都有 `reducer` 和 `default`
   - `messages` 使用追加式 reducer，保留对话历史
   - `finalResponse` 使用覆盖式 reducer，只保留最新回复

2. **节点定义（第89-268行）**
   - 每个节点都是异步函数，接收当前状态，返回部分状态更新
   - 使用 `console.log` 输出节点执行信息，便于调试
   - 大模型节点使用 `llm.invoke()` 调用 DeepSeek API

3. **路由函数（第273-295行）**
   - 根据状态值决定下一个节点
   - 返回节点名称或 `END`（终止执行）
   - 可以实现复杂的条件逻辑

4. **图构建（第300-337行）**
   - 使用 `StateGraph` 创建图实例
   - `.addNode()` 添加节点
   - `.addEdge()` 添加普通边
   - `.addConditionalEdges()` 添加条件边
   - `.compile()` 编译图为可执行的应用

5. **运行逻辑（第342-384行）**
   - 创建初始状态
   - 使用 `app.invoke()` 执行图
   - 捕获并处理错误

---

## 章节5：运行与调试

### 5.1 运行命令

```bash
# 开发模式（直接运行 TypeScript）
npm run dev

# 编译 TypeScript
npm run build

# 运行编译后的 JavaScript
npm start
```

### 5.2 输入输出示例

**示例输出：**

```
🚀 智能客服工单处理助手启动

📌 示例1: 账单问题

🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️
开始处理工单
🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️ 🎟️

============================================================
🔍 [分类节点] 开始分析工单类型...
============================================================
📝 [分类节点] 工单类型: billing

🔀 [路由] 工单类型: billing

============================================================
💰 [账单处理节点] 处理账单相关问题...
============================================================
✅ [账单处理节点] 生成回复: 亲爱的张三，您好！关于您提到的账单...

🔀 [路由] 检查是否需要人工审核: false

✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅
工单处理完成
✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅

工单ID: user_001
工单类型: billing
处理状态: resolved
重试次数: 0

处理步骤:
  1. 工单分类为: billing
  2. 账单问题已处理

最终回复:
亲爱的张三，您好！关于您提到的账单多扣50元的问题，我已经帮您查询了最近的交易记录...

============================================================
```

### 5.3 常见问题与解决方案

#### 问题1：API调用失败

**错误信息：**
```
Error: 401 Unauthorized
```

**解决方案：**
1. 检查 `.env` 文件中的 `DEEPSEEK_API_KEY` 是否正确
2. 确认 API Key 是否有效且未过期
3. 检查网络连接是否正常

```bash
# 测试 API 连接
curl -X POST "https://api.deepseek.com/v1/chat/completions" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"deepseek-chat","messages":[{"role":"user","content":"test"}]}'
```

#### 问题2：TypeScript 编译错误

**错误信息：**
```
error TS2307: Cannot find module '@langchain/langgraph'
```

**解决方案：**
```bash
# 重新安装依赖
rm -rf node_modules package-lock.json
npm install

# 确保使用 ESM 模式（package.json 中有 "type": "module"）
```

#### 问题3：状态流转异常

**问题描述：** 图的执行路径不符合预期

**调试方法：**
1. 在每个节点开始时打印当前状态
2. 在路由函数中打印决策逻辑
3. 使用 LangGraph 的可视化工具

```typescript
// 在节点中添加状态打印
async function someNode(state: TicketState): Promise<Partial<TicketState>> {
  console.log("当前状态:", JSON.stringify(state, null, 2));
  // ... 节点逻辑
}
```

#### 问题4：循环无限重试

**问题描述：** 工单一直重试，无法终止

**解决方案：**
1. 检查路由函数中的终止条件
2. 添加最大重试次数限制
3. 确保某个路径能到达 `END`

```typescript
// 检查重试逻辑
function checkProcessingResult(state: TicketState): string {
  if (state.retryCount >= 3) {
    return END; // 强制终止
  }
  // ...
}
```

#### 问题5：环境变量未加载

**错误信息：**
```
process.env.DEEPSEEK_API_KEY is undefined
```

**解决方案：**
```typescript
// 确保在应用启动时加载 dotenv
import dotenv from "dotenv";
dotenv.config(); // 必须在其他导入之前调用

// 检查环境变量
if (!process.env.DEEPSEEK_API_KEY) {
  throw new Error("DEEPSEEK_API_KEY 环境变量未设置");
}
```

---

## 章节6：进阶拓展与总结

### 6.1 功能拓展方向

#### 6.1.1 接入更多工具

LangGraph 可以轻松集成各种工具，例如：

```typescript
import { tool } from "@langchain/core/tools";
import { z } from "zod";

// 查询订单工具
const queryOrderTool = tool(
  async ({ orderId }) => {
    // 实际的订单查询逻辑
    const order = await database.queryOrder(orderId);
    return JSON.stringify(order);
  },
  {
    name: "query_order",
    description: "查询订单详细信息",
    schema: z.object({
      orderId: z.string().describe("订单ID")
    })
  }
);

// 发送邮件工具
const sendEmailTool = tool(
  async ({ to, subject, body }) => {
    // 实际的邮件发送逻辑
    await emailService.send({ to, subject, body });
    return "邮件已发送";
  },
  {
    name: "send_email",
    description: "发送邮件给用户",
    schema: z.object({
      to: z.string().describe("收件人邮箱"),
      subject: z.string().describe("邮件主题"),
      body: z.string().describe("邮件正文")
    })
  }
);

// 在节点中使用工具
async function toolCallingNode(state: TicketState): Promise<Partial<TicketState>> {
  const llmWithTools = llm.bindTools([queryOrderTool, sendEmailTool]);
  const response = await llmWithTools.invoke(state.messages);
  
  // 处理工具调用结果...
  return state;
}
```

#### 6.1.2 持久化状态管理

将状态保存到数据库，实现跨会话的状态恢复：

```typescript
import { Checkpointer } from "@langchain/langgraph-checkpoint";
import { SqliteSaver } from "@langchain/langgraph-checkpoint-sqlite";

// 创建检查点
const checkpointer = await SqliteSaver.fromConnString(":memory:");

// 编译图时传入检查点
const app = workflow.compile({ checkpointer });

// 使用线程ID运行，实现状态持久化
const threadId = "ticket-001";
const result = await app.invoke(initialState, {
  configurable: { threadId }
});

// 获取当前状态
const currentState = await app.getState({ configurable: { threadId } });
```

#### 6.1.3 多代理协作

实现多个智能代理协同工作：

```typescript
// 创建多个图
const classificationApp = new StateGraph(StateAnnotation)
  .addNode("classify", classifyNode)
  .compile();

const billingApp = new StateGraph(StateAnnotation)
  .addNode("billing", billingNode)
  .compile();

// 组合多个图
const masterApp = new StateGraph(StateAnnotation)
  .addNode("classification", async (state) => {
    return await classificationApp.invoke(state);
  })
  .addNode("billing", async (state) => {
    return await billingApp.invoke(state);
  })
  .compile();
```

#### 6.1.4 实时监控与可视化

集成 LangGraph Studio 实现可视化监控：

```typescript
import { LangGraphGraph } from "@langchain/langgraph";

// 生成图的配置
const graphConfig = await app.getConfig();

// 导出为 JSON，可在 LangGraph Studio 中查看
import { writeFile } from "fs/promises";
await writeFile("graph.json", JSON.stringify(graphConfig, null, 2));
```

**图片说明：** 此处应展示 LangGraph Studio 的控制台界面，显示工单处理图的结构、节点间的连接、状态流转的实时动画。横轴显示各个节点，纵轴显示执行步骤，每个节点有输入输出的详细标注，并用不同颜色标记节点的状态（运行中、完成、失败）。

#### 6.1.5 流式输出处理

实现流式响应，提升用户体验：

```typescript
async function streamingProcessTicket(state: TicketState) {
  const stream = await app.stream(initialState);
  
  for await (const chunk of stream) {
    console.log("状态更新:", chunk);
  }
}

// 或者使用回调模式
async function callbackProcessTicket(state: TicketState) {
  await app.invoke(initialState, {
    callbacks: [{
      handleLLMNewToken: (token) => {
        process.stdout.write(token); // 实时输出 token
      }
    }]
  });
}
```

### 6.2 核心知识点回顾

#### LangGraph 三大核心组件

| 组件 | 说明 | 关键点 |
|------|------|--------|
| **State（状态）** | 图中所有节点共享的数据结构 | 使用 Annotation 定义，支持 reducer 和 default |
| **Node（节点）** | 执行具体任务的函数 | 异步函数，接收状态，返回部分状态更新 |
| **Edge（边）** | 节点间的连接关系 | 普通边（addEdge）和条件边（addConditionalEdges） |

#### 关键函数清单

```typescript
// 状态定义
Annotation.Root()           // 创建状态定义
Annotation<类型>()          // 定义字段类型

// 节点添加
.addNode(name, function)    // 添加节点
.addEdge(from, to)          // 添加普通边
.addConditionalEdges(from, router, mapping)  // 添加条件边

// 图编译与运行
.compile()                  // 编译图为应用
.invoke(initialState)       // 运行图
.stream(initialState)       // 流式运行图
.getState(config)           // 获取当前状态

// 工具绑定
llm.bindTools([...])        // 绑定工具到 LLM
```

#### 最佳实践建议

1. **状态设计**
   - 保持状态扁平，避免深层嵌套
   - 使用明确的字段名称
   - 合理使用 reducer（覆盖 vs 追加）

2. **节点开发**
   - 每个节点只做一件事
   - 使用日志输出调试信息
   - 处理错误和异常情况

3. **路由逻辑**
   - 保持路由函数简单清晰
   - 避免复杂的嵌套条件
   - 确保所有路径都能到达终态

4. **性能优化**
   - 使用检查点实现状态持久化
   - 合理使用流式输出
   - 避免在节点中执行耗时操作

5. **测试策略**
   - 单独测试每个节点
   - 使用模拟数据测试路由逻辑
   - 集成测试完整流程

### 6.3 学习路径建议

**初级阶段（1-2周）**
- ✅ 理解 LangGraph 核心概念
- ✅ 完成本教程的案例开发
- ✅ 尝试修改和扩展示例代码

**中级阶段（2-4周）**
- 🔧 学习工具调用机制
- 🔧 实现状态持久化
- 🔧 开发多个图的组合应用

**高级阶段（1-2个月）**
- 🚀 深入研究 LangGraph 源码
- 🚀 开发生产级应用
- 🚀 探索多代理协作模式

---

## 附录

### A. 完整项目结构

```
langgraph-demo/
├── .env                          # 环境变量配置
├── .env.example                  # 环境变量示例
├── package.json                  # 项目配置
├── tsconfig.json                 # TypeScript 配置
├── pnpm-lock.yaml                # 依赖锁定文件
├── README.md                     # 项目说明
├── TUTORIAL.md                   # 本教程
├── src/
│   ├── index.ts                  # 主入口文件
│   ├── types/
│   │   └── ticket.ts             # 类型定义
│   ├── config/
│   │   ├── database.ts           # 数据库配置
│   │   └── llm.ts                # LLM 配置
│   ├── nodes/
│   │   ├── classify.ts           # 工单分类节点
│   │   ├── handlers.ts           # 处理节点
│   │   └── human-review.ts       # 人工审核节点
│   ├── routes/
│   │   └── index.ts              # 路由函数
│   ├── graph/
│   │   └── workflow.ts           # 工作流图
│   └── services/
│       └── ticket-processor.ts   # 工单处理服务
└── node_modules/                 # 依赖包
```

### B. 推荐资源

**官方文档：**
- LangGraph.js: https://langchain-ai.github.io/langgraphjs/
- LangChain: https://js.langchain.com/
- DeepSeek API: https://platform.deepseek.com/docs

**社区资源：**
- LangGraph GitHub: https://github.com/langchain-ai/langgraphjs
- LangChain Discord: https://discord.gg/cU2adKc
- 示例仓库: https://github.com/langchain-ai/langgraphjs-examples

### C. 常用命令速查

```bash
# 安装依赖
npm install

# 运行开发环境
npm run dev

# 编译 TypeScript
npm run build

# 运行编译后的代码
npm start

# 检查类型错误
npx tsc --noEmit

# 格式化代码
npx prettier --write src/**/*.ts

# 查看图配置（调试用）
npx tsx -e "import('./dist/index.js').then(m => m.app.getConfig())"
```

---

**教程完成！🎉**

恭喜你完成了 LangGraph + TypeScript + DeepSeek 的入门学习。现在你已经掌握了构建智能工单处理系统的核心技能，可以开始开发自己的 AI 应用了！

如有问题或建议，欢迎交流讨论。