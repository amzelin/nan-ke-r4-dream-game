# Claude Code 架构模式：Agent 开发参考

本文是基于 `E:\NJU\Tutors\research of harness\claude-code-main\claude-code-main` 这份快照提炼出的**架构模式交接手册**。

它的用途不是教学，而是给“下一轮开发对话中的 agent”快速建立上下文：

- 这类系统的主干是什么
- 哪些模块必须有
- 一轮请求是怎么跑的
- Tool / Skill / MCP / Plugin 是怎么被宿主系统治理的
- 如果要 clean-room 做一个 Claude Code 类 agent runtime，应该先做什么

---

## 0. 给下一位 Agent 的使用说明

如果你在新的对话里接手 Claude Code 类 agent 开发任务，建议按下面顺序读：

1. 先看第 1 节和第 2 节，抓住系统本质
2. 再看第 4 节和第 5 节，掌握主流程和信息流
3. 再看第 6 节和第 7 节，理解 Tool / Skill / MCP / Plugin 与权限
4. 真正要开工时，直接看第 9 节和第 10 节，按模块边界实现

如果时间很紧，只看这三段也够：

- 第 2 节：一句话抓住架构本质
- 第 5 节：一次请求完整时序
- 第 10 节：clean-room 复建最小模块表

---

## 1. 这份参考文件的边界

### 1.1 它基于什么

它基于以下真实快照做架构归纳：

- `src/main.tsx`
- `src/screens/REPL.tsx`
- `src/query.ts`
- `src/QueryEngine.ts`
- `src/Tool.ts`
- `src/tools.ts`
- `src/hooks/useCanUseTool.tsx`
- `src/utils/messages.ts`
- `src/utils/sessionStorage.ts`
- `src/utils/sessionRestore.ts`
- `src/commands.ts`
- `src/skills/loadSkillsDir.ts`
- `src/tools/SkillTool/SkillTool.ts`
- `src/services/mcp/*`

### 1.2 它不做什么

它不试图：

- 一比一复刻泄露代码
- 假设原仓库可以直接运行
- 假设 Anthropic 的内部实现、命名、策略全部都在快照里完整可见

这份文件保留的是：

- 架构模式
- 模块边界
- 控制流
- 消息流
- 持久化流
- 对下一轮开发最有用的接口抽象

---

## 2. 一句话抓住本质

Claude Code 不是“prompt + tools”的薄壳。

它更准确地说是：

> 一个围绕大模型运行的宿主系统，它负责接住用户输入、组织会话上下文、暴露可治理能力、驱动模型回合、拦截和执行工具、实时更新前端、把结果写入 transcript，并支持之后恢复继续。

所以它的真正核心不是模型本身，而是**围绕模型的控制平面**。

---

## 3. 系统总分层

把整个系统压缩成最有用的 8 层：

| 层 | 核心职责 | 典型代表 |
|---|---|---|
| 1. 启动层 | 解析 CLI、加载配置、恢复历史、装配运行时 | `main.tsx` |
| 2. 前端交互层 | 接收输入、展示消息、展示流式状态 | `REPL.tsx` |
| 3. 输入处理层 | 判断输入类型、生成新消息、决定是否进入模型 | `handlePromptSubmit.ts`、`processUserInput` |
| 4. Query 执行层 | 驱动模型回合、接收流、处理 tool loop | `query.ts` |
| 5. 会话控制层 | 持有当前会话消息和运行状态 | `QueryEngine.ts`、`AppStateStore` |
| 6. 能力与治理层 | 工具注册、权限判断、工具执行编排 | `Tool.ts`、`tools.ts`、`useCanUseTool.tsx` |
| 7. 存储恢复层 | 写 transcript、写状态快照、恢复会话 | `sessionStorage.ts`、`sessionRestore.ts` |
| 8. 扩展控制层 | Skill、Plugin、MCP、Bridge、多 Agent | `commands.ts`、`SkillTool.ts`、`services/mcp/*`、`bridge/*` |

这 8 层里真正最不能缺的是：

- 输入处理层
- Query 执行层
- 能力与治理层
- 存储恢复层

因为没有它们，系统就会退化成一个普通聊天壳。

---

## 4. 必须区分的三种流

理解这类工程时，最重要的不是函数名，而是先分清三种流。

### 4.1 控制流

控制流回答的是：

- 谁先执行
- 下一步跳到哪里
- 什么情况下进入工具回路
- 什么情况下停止或恢复

典型链路：

`启动 -> REPL -> 输入处理 -> query -> 权限 -> 工具执行 -> 回到 query -> 结束/落盘 -> 恢复`

### 4.2 消息流

消息流回答的是：

- 模型到底收到了什么
- 前端到底显示了什么
- 工具结果怎么回送给模型

典型对象：

- `user message`
- `assistant message`
- `tool_use`
- `tool_result`
- `progress`
- `stream event`

### 4.3 状态 / 持久化流

状态流回答的是：

- 当前会话的运行现场在哪里
- 哪些内容只是临时显示
- 哪些内容会进入长期存储

典型层次：

- 前端临时流状态
- 当前会话内存状态
- transcript / sidechain / snapshots

如果只看“用户输入 -> 模型输出”，就会漏掉 Claude Code 最有价值的那一层。

---

## 5. 一次用户请求的完整时序

这是开发时最重要的主链路。

### 5.1 交互式 REPL 主流程

完整顺序可以压缩为：

`用户输入 -> REPL 接住 -> 输入处理 -> 组织 query 现场 -> query 发起模型回合 -> 模型流式返回 -> 前端实时显示 -> 若有 tool_use 则进入权限/工具执行 -> tool_result 回流 query -> 形成最终回答 -> transcript 落盘`

### 5.2 分步骤理解

#### 第一步：用户输入先进入宿主界面

第一接手者不是模型，而是 REPL / UI 层。

这一层负责：

- 接收提交
- 管理当前消息列表
- 管理临时流式状态
- 调用输入处理与 query

#### 第二步：输入先被分类

输入处理层要判断：

- 这是普通 prompt 吗
- 这是本地 slash command 吗
- 需要展开引用内容吗
- 需要附带图片或附件吗
- 这次是否真的进入模型 query

典型输出是：

- `newMessages`
- `shouldQuery`
- `additionalAllowedTools`

#### 第三步：组织 query 运行现场

如果要进入模型，系统会组织：

- 当前消息历史
- `systemPrompt`
- `userContext`
- `systemContext`
- 当前能力菜单
- 当前权限策略
- 当前工具上下文

这一层的关键结论是：

**模型看到的不是用户原话本身，而是“用户原话 + 当前会话现场 + 可治理能力菜单”。**

#### 第四步：query 层驱动一轮模型执行

`query.ts` 的本质是单轮执行循环。

它负责：

- 发请求给模型
- 流式收回事件
- 识别 `tool_use`
- 处理工具回路
- 处理压缩、停止和回合切换

#### 第五步：前端一边流式显示，一边等待正式收束

前端会实时显示：

- 文本片段
- thinking
- 工具状态
- spinner 状态

但这些并不都等于“最终持久化消息”。

#### 第六步：若模型发出 `tool_use`，先过权限层

模型没有最终执行权。

流程永远是：

`模型提出 tool_use -> 宿主系统判断 -> 宿主系统执行 -> 返回 tool_result`

权限层一般有三种决定：

- `allow`
- `ask`
- `deny`

#### 第七步：工具执行结果回流模型

工具执行后，系统会产生：

- `tool_result`
- `progress`
- 可能的错误结果

然后这些内容会重新喂回 query，继续下一轮模型执行。

这就是为什么 Claude Code 不是“一次回答 + 一次工具”，而是一个循环。

#### 第八步：形成稳定消息并写入 transcript

当本轮结束后，系统会把真正稳定下来的内容写入长期日志：

- user / assistant / tool_result 消息
- metadata
- sidechain / agent 事件
- 文件历史快照
- attribution / content replacement 等状态

---

## 6. REPL 路径和 QueryEngine 路径的区别

这是快照里一个很关键的架构点。

### 6.1 REPL 交互路径

交互式终端场景里，中心是 `REPL.tsx`。

它的特点是：

- 以界面为中心
- query 的结果先更新 UI
- 再由 `useLogMessages` 等机制做 transcript 持久化

可以理解为：

> 先让用户看见，再把稳定结果写下来。

### 6.2 QueryEngine / SDK / headless 路径

在 SDK 或 headless 场景里，中心是 `QueryEngine.ts`。

它的特点是：

- 自己持有 `mutableMessages`
- 自己做 transcript 记录
- UI 不是中心，会话对象才是中心

可以理解为：

> 先维护会话对象，再把结果产出给调用方。

### 6.3 设计启示

如果要自己做一个 Claude Code 类系统，建议一开始就分开：

- `SingleTurnQueryRunner`
- `ConversationOwner`

也就是：

- 一个负责“这一轮怎么跑”
- 一个负责“整场会话怎么持续存在”

---

## 7. Tool / Skill / MCP / Plugin 的统一理解

### 7.1 Tool

Tool 是模型最直接可调用的标准化能力。

它通常至少包含：

- 名字
- 描述
- 输入 schema
- 执行函数
- 读写属性
- 并发属性

Tool 本质上是：

> 模型可见、宿主可治理的标准函数接口。

### 7.2 Skill

Skill 更像高层能力包。

它不一定是一个原子底层操作，而可能是一段被包装好的工作方式。

在快照里，Skill 常常先表现为 command，之后再通过 `SkillTool` 统一暴露给模型。

Skill 本质上是：

> 更高层的任务能力入口。

### 7.3 MCP

MCP 不是单个工具，而是外部能力来源。

它接进系统后，可能被归一化成：

- MCP tool
- MCP resource
- MCP command
- MCP skill

MCP 本质上是：

> 外部能力供应协议，不是最终给模型看的表现形式。

### 7.4 Plugin

Plugin 是扩展包装配机制。

它的价值不在某个单次调用，而在于：

- 提供更多命令
- 提供更多技能
- 改变能力菜单
- 扩展宿主行为

### 7.5 关键结论

模型真正看到的永远不是：

- 一堆源码文件
- 一堆底层协议

模型真正看到的是：

> 由宿主系统整理过的能力菜单：名称、描述、参数格式、可调用入口。

---

## 8. 权限与宿主治理为什么是核心

这一层是 Claude Code 和“会调工具的聊天机器人”最大的区别之一。

### 8.1 模型只有提议权，没有执行权

模型可以说：

- 我要读文件
- 我要执行命令
- 我要调用 MCP
- 我要跑某个 skill

但它不能直接做。

真正做决定的是宿主系统。

### 8.2 宿主系统要解决什么

权限层最少要解决：

- 这个工具能不能调用
- 当前上下文是否允许
- 是否要向用户确认
- 是否只允许读、禁止写
- 是否能并发执行

### 8.3 对新系统的启示

任何要做成产品级 agent 的系统，都不要让模型直接碰真实资源。

必须有一层统一的：

- `PermissionManager`
- `ToolDispatcher`
- `ExecutionPolicy`

---

## 9. 推荐的 clean-room 模块边界

如果下一轮开发是要自己做一个 Claude Code 类系统，推荐把模块边界先定成下面这些。

### 9.1 BootstrapRuntime

负责：

- 读取配置
- 初始化日志与依赖
- 发现和装配扩展
- 恢复历史会话
- 生成初始 runtime

### 9.2 SessionStore

负责：

- 记录 transcript
- 记录状态快照
- 管理 sidechain / agent 日志
- 支持 resume / restore

### 9.3 MessageModel

负责统一这些消息和事件：

- user
- assistant
- tool_use
- tool_result
- system
- progress
- compact boundary
- tombstone

### 9.4 QueryEngine

负责：

- 持有会话消息
- 组织一轮 query 所需上下文
- 驱动单轮执行器
- 向外产出事件和结果

### 9.5 SingleTurnQueryRunner

这个就是 `query.ts` 在 clean-room 版本里的抽象。

负责：

- 发起一轮模型调用
- 消费流式事件
- 检测 tool_use
- 调用权限和工具层
- 把 tool_result 回流给模型

### 9.6 ToolRegistry

负责：

- 注册标准工具
- 暴露工具定义给模型
- 根据名字查找真实工具实现

### 9.7 PermissionManager

负责：

- `allow / ask / deny`
- 执行前审查
- 工具级或上下文级策略

### 9.8 CommandRegistry

负责：

- slash commands
- local commands
- skill-like commands

### 9.9 AgentManager

负责：

- 子 agent 生命周期
- sidechain 会话
- agent transcript
- 多代理消息转发

### 9.10 BridgeAdapter

负责：

- IDE / remote / daemon 对接
- 外部会话接入
- 远端前端桥接

### 9.11 ExtensionRuntime

负责统一：

- Skill
- Plugin
- MCP

核心任务是把扩展能力归一化成：

- 模型可见能力
- 宿主可执行能力

---

## 10. MVP 最小可运行版本应该包含什么

如果下一轮开发目标是先做一个教学级 MVP，不要一开始就追桥接、多代理、插件生态。

最小闭环只需要下面这些：

| 模块 | 必须程度 | 最小职责 |
|---|---|---|
| CLI / REPL 入口 | 必须 | 接收输入、显示输出 |
| MessageModel | 必须 | 统一消息格式 |
| QueryEngine | 必须 | 维护会话、驱动回合 |
| SingleTurnQueryRunner | 必须 | 负责单轮模型循环 |
| ToolRegistry | 必须 | 注册和查找工具 |
| PermissionManager | 必须 | 决定工具是否能执行 |
| SessionStore | 必须 | transcript 与恢复 |
| StreamingRenderer | 强烈建议 | 支持流式显示 |
| CommandRegistry | 建议 | 区分本地命令与模型请求 |

做到这一步，就已经是一个真正的 Claude Code 类 agent runtime 了。

---

## 11. 产品级增强项应该放在哪里

当 MVP 跑通后，建议按这个顺序增加能力。

### 第一批增强

- Skill 系统
- MCP 接入
- 更完整的权限策略
- transcript sidechain
- 更好的流式前端状态

### 第二批增强

- AgentManager / 多代理
- Bridge / IDE / Remote
- 插件系统
- 成本与预算管理
- 自动 compact / summary

### 第三批增强

- 企业级策略
- 灰度开关
- 遥测与诊断
- 回滚与恢复策略
- 更复杂的协作工作流

---

## 12. 下一轮开发时最值得坚持的 7 条原则

### 12.1 不要把模型当系统本身

模型只是推理内核，宿主系统才是产品。

### 12.2 输入永远先进入宿主系统

不要把用户输入直接发给模型，先分类、标准化、装配上下文。

### 12.3 工具调用必须经过宿主治理

不要让模型直接触碰文件系统、命令行或外部服务。

### 12.4 把“流式显示”和“长期持久化”分开

前端的中间态和 transcript 的稳定状态不是一回事。

### 12.5 把“单轮执行”和“会话拥有”分开

这能极大减少后面做 SDK / headless / UI 多入口时的混乱。

### 12.6 transcript 不是聊天记录，而是事件日志

只有这样，恢复能力才会真正强。

### 12.7 扩展能力必须先归一化，再暴露给模型

不要让模型看到杂乱的底层协议。

---

## 13. 一页速记

如果必须压缩成最短版本，可以记这 6 句话：

1. Claude Code 的本质是宿主控制平面，不是 prompt 壳。
2. 主流程是：输入 -> 处理 -> query -> 工具回路 -> 前端反馈 -> 日志落盘。
3. `query.ts` 负责单轮执行，`QueryEngine.ts` 负责拥有整场会话。
4. Tool / Skill / MCP / Plugin 都要先被宿主系统归一化成能力菜单。
5. 模型只有提议权，真正执行工具的是宿主系统。
6. transcript 是事件日志，resume 是重建现场，不是重新猜历史。

---

## 14. 建议的后续文件约定

如果下一轮开发正式开始，建议把这份文件作为“总参考”，旁边再维护 3 份实现文档：

1. `agent_runtime_mvp_design.md`
   内容：MVP 的模块、接口、目录结构、时序
2. `agent_runtime_message_contract.md`
   内容：消息模型、事件模型、tool_use / tool_result 契约
3. `agent_runtime_execution_policy.md`
   内容：权限策略、执行策略、并发策略、恢复策略

这样下一轮对话中的 agent 只要先读本文件，再读这 3 份实现文档，就可以快速进入开发状态。

