# 风险整改 Issue 清单

本文档把 `docs/roadmaps/risk/priority-matrix.md` 中的风险项拆成可直接进入 Issue 系统的工程任务。

目标：

- 每条任务都足够具体，能指向明确代码范围。
- 每条任务都尽量是“可完成、可验收、可排期”的粒度。
- 优先覆盖 P0 / P1，避免先做 UI 修饰类事项。

建议标签：

- `risk`
- `security`
- `agent`
- `backend`
- `frontend`
- `infra`
- `tech-debt`

---

## P0-1 后台任务运行模型整改

### Issue 1：为周期任务增加单实例执行保护

- **优先级**：P0
- **建议标签**：`risk` `backend` `infra`
- **涉及文件**：`src/pkg/api/app.py:82`, `src/pkg/api/app.py:225`, `src/pkg/services/system_jobs.py:18`
- **问题**：RSS 抓取、摘要、discovery、profile 等任务直接在 API 进程中常驻执行，多实例下可能重复跑。
- **目标**：同一类周期任务在任意时刻只能有一个实例执行。
- **验收标准**：
  - 同一任务类型有显式锁机制。
  - 锁冲突时有明确日志和 system job 记录。
  - 多实例场景下不会重复执行同一轮任务。

### Issue 2：抽象统一的后台任务管理器

- **优先级**：P0
- **建议标签**：`risk` `backend` `infra`
- **涉及文件**：`src/pkg/api/app.py:78`, `src/pkg/api/app.py:99`, `src/pkg/api/app.py:225`
- **问题**：当前用 `asyncio.create_task(...)` 散落启动多个循环，缺少统一生命周期和健康状态。
- **目标**：用统一注册/启动/关闭/监控机制管理后台任务。
- **验收标准**：
  - 后台任务启动逻辑从应用入口抽离。
  - 每个任务有名称、启动时间、最近成功时间、最近失败时间。
  - 应用 shutdown 时能优雅取消任务。

### Issue 3：为后台任务增加失败退避与连续失败可观测性

- **优先级**：P0
- **建议标签**：`risk` `backend` `infra`
- **涉及文件**：`src/pkg/api/app.py:90`, `src/pkg/api/app.py:119`, `src/pkg/api/app.py:137`, `src/pkg/api/app.py:155`, `src/pkg/api/app.py:173`, `src/pkg/api/app.py:203`
- **问题**：任务失败后只记录异常并等待下一轮，缺少退避与连续失败状态。
- **目标**：避免“持续失败但系统看起来还活着”。
- **验收标准**：
  - 每类任务记录连续失败次数。
  - 对可重试错误执行退避。
  - 达到阈值时产出明确告警级日志或系统事件。

---

## P0-2 异常分层与错误语义整改

### Issue 4：建立统一的核心错误类型体系

- **优先级**：P0
- **建议标签**：`risk` `backend` `tech-debt`
- **涉及文件**：`src/pkg/api/action.py:309`, `src/pkg/api/connectors.py:48`, `src/pkg/api/wiki.py:67`, `src/pkg/services/action_agent.py:245`
- **问题**：当前大量核心链路使用 `except Exception`，错误语义混乱。
- **目标**：定义明确的错误分类，如 validation、upstream、retryable、auth、persistence、rate_limit。
- **验收标准**：
  - 至少在 action / connectors / wiki / document extractor 建立统一错误基类。
  - API 层不再直接用通用字符串拼接 detail 表达错误类别。

### Issue 5：清理 connectors API 中的宽泛异常处理

- **优先级**：P0
- **建议标签**：`risk` `backend`
- **涉及文件**：`src/pkg/api/connectors.py:36`, `src/pkg/api/connectors.py:48`, `src/pkg/api/connectors.py:118`, `src/pkg/api/connectors.py:145`, `src/pkg/api/connectors.py:161`
- **问题**：GitHub / arXiv 查询和导入接口把过多错误折叠成 500/502。
- **目标**：让前端和调用方知道“该重试、该改参数、还是该检查配置”。
- **验收标准**：
  - 区分 `not_found`、`rate_limited`、`upstream_auth_failed`、`bad_request`、`transient_upstream_error`。
  - 保持 arXiv 429 语义不丢失。

### Issue 6：清理 Action API 中的宽泛异常处理

- **优先级**：P0
- **建议标签**：`risk` `agent` `backend`
- **涉及文件**：`src/pkg/api/action.py:309`, `src/pkg/api/action.py:397`, `src/pkg/api/action.py:501`
- **问题**：Action 流式链路失败后不容易判断卡在模型、工具、持久化还是引用处理。
- **目标**：让 Action 请求有清晰失败阶段。
- **验收标准**：
  - 区分模型失败、工具失败、session 保存失败、run 状态更新失败。
  - AgentRunEvent 能反映失败阶段。

### Issue 7：为高风险服务增加结构化错误日志

- **优先级**：P0
- **建议标签**：`risk` `backend`
- **涉及文件**：`src/pkg/services/discovery.py:398`, `src/pkg/services/document_extractor.py:97`, `src/pkg/services/rss_fetcher.py:171`, `src/pkg/services/daily_summarizer.py:83`
- **问题**：服务层目前较多是“异常 + traceback”，缺少结构化上下文。
- **目标**：定位失败时能知道任务、阶段、对象 ID、重试状态。
- **验收标准**：
  - 关键异常日志包含 `job_type` / `source_id` / `provider` / `stage` 等字段。
  - 新日志不依赖纯文本 grep 才能理解。

---

## P0-3 聊天与事件模型整改

### Issue 8：将 ChatSession 的整包消息存储改为增量消息表

- **优先级**：P0
- **建议标签**：`risk` `backend` `data-model`
- **涉及文件**：`src/pkg/models/chat_session.py:16`, `src/pkg/api/action.py:90`
- **问题**：整包 JSONB 写入导致放大、覆盖、分页困难。
- **目标**：引入 `chat_messages` 或 `chat_events` 表，支持 append-only 写入。
- **验收标准**：
  - 新消息不再需要全量覆盖 `messages`。
  - 支持按会话分页读取消息。
  - 支持未来按事件回放/审计。

### Issue 9：禁止 Action 会话保存路径使用空 user_id 默认值

- **优先级**：P0
- **建议标签**：`risk` `backend`
- **涉及文件**：`src/pkg/api/action.py:101`
- **问题**：`user_id=user_id or ""` 会掩盖调用链路缺陷。
- **目标**：会话持久化必须在完整用户上下文下进行。
- **验收标准**：
  - 移除该默认值。
  - 若 user_id 缺失，显式失败并记录原因。

### Issue 10：统一 AgentRun / AgentRunEvent / ChatSession 的事件模型

- **优先级**：P0
- **建议标签**：`risk` `agent` `backend` `data-model`
- **涉及文件**：`src/pkg/models/agent_run.py:22`, `src/pkg/models/agent_run.py:47`, `src/pkg/models/chat_session.py:16`
- **问题**：运行事件和聊天消息是两套半独立模型，状态和值域也缺约束。
- **目标**：形成统一的会话-运行-事件建模方式。
- **验收标准**：
  - 明确 run、message、event 三者关系。
  - 关键状态字段有 enum 或约束。

---

## P0-4 认证与启动安全整改

### Issue 11：生产环境下拒绝弱 JWT 密钥启动

- **优先级**：P0
- **建议标签**：`security` `backend`
- **涉及文件**：`src/pkg/api/app.py:213`
- **问题**：当前弱密钥只是 warning。
- **目标**：生产环境配置不安全时直接 fail fast。
- **验收标准**：
  - 生产环境检测到弱 `JWT_SECRET_KEY` 时启动失败。
  - 开发环境仍可通过显式开关放宽。

### Issue 12：生产环境下拒绝弱管理员初始密码启动

- **优先级**：P0
- **建议标签**：`security` `backend`
- **涉及文件**：`src/pkg/api/app.py:215`
- **问题**：弱管理员密码当前只是 warning。
- **目标**：避免运维失误直接进入线上。
- **验收标准**：
  - 弱默认管理员密码在生产环境阻止启动。

### Issue 13：为 JWT 引入 token version / jti 机制

- **优先级**：P0
- **建议标签**：`security` `backend`
- **涉及文件**：`src/pkg/services/auth.py:15`, `src/pkg/api/deps.py:18`, `src/pkg/api/auth.py:97`
- **问题**：改密码或封号后，旧 token 失效能力不足。
- **目标**：支持按用户撤销旧 token。
- **验收标准**：
  - JWT 包含 `jti` 或 token version。
  - 改密码后旧 token 不再可用。
  - 用户禁用后旧 token 不再可用。

### Issue 14：为登录接口增加限流与防爆破策略

- **优先级**：P0
- **建议标签**：`security` `backend`
- **涉及文件**：`src/pkg/api/auth.py:36`
- **问题**：未看到显式限流机制。
- **目标**：降低撞库和密码爆破风险。
- **验收标准**：
  - 对 username / IP 增加失败次数限制。
  - 被限制时返回明确错误码。

---

## P0-5 Agent 边界与预算整改

### Issue 15：为每次 Agent 运行增加统一预算控制

- **优先级**：P0
- **建议标签**：`risk` `agent` `backend`
- **涉及文件**：`src/pkg/services/action_agent.py:245`, `src/pkg/services/tools.py:73`
- **问题**：目前看不到足够硬的调用预算、时间预算、工具预算。
- **目标**：让每次 run 的资源边界可控、可审计。
- **验收标准**：
  - 每次 run 有最大工具调用次数、最大执行时长、最大模型轮数。
  - 超限时有明确终止状态和事件记录。

### Issue 16：对 Agent 工具建立读写分级授权模型

- **优先级**：P0
- **建议标签**：`risk` `agent` `backend`
- **涉及文件**：`src/pkg/services/tools.py:96`
- **问题**：工具能力面较大，但缺少统一读/写等级定义。
- **目标**：读工具默认可用，写工具需要更严格限制。
- **验收标准**：
  - 每个工具声明能力等级。
  - 写工具调用会被单独记录和限制。

### Issue 17：为 Agent 工具调用补充结构化审计事件

- **优先级**：P0
- **建议标签**：`risk` `agent` `backend`
- **涉及文件**：`src/pkg/api/action.py:397`, `src/pkg/models/agent_run.py:47`
- **问题**：当前很难完整复盘一次 run 的工具调用路径。
- **目标**：工具调用可查询、可统计、可回溯。
- **验收标准**：
  - 每次 tool call 有开始/结束/失败事件。
  - 至少记录 tool 名称、耗时、结果类别。

---

## P1-1 连接器体验与错误模型整改

### Issue 18：建立连接器统一错误响应 schema

- **优先级**：P1
- **建议标签**：`backend` `frontend` `tech-debt`
- **涉及文件**：`src/pkg/api/connectors.py:36`, `web/src/lib/api/client.ts:26`
- **问题**：前端只能拿到字符串错误，无法做差异化恢复。
- **目标**：连接器接口返回结构化错误码与元信息。
- **验收标准**：
  - 前端可区分限流、权限问题、网络抖动、对象不存在。
  - 错误文案与错误码解耦。

### Issue 19：为连接器静默降级增加最小可观测性

- **优先级**：P1
- **建议标签**：`backend` `tech-debt`
- **涉及文件**：`src/pkg/services/connectors.py:96`
- **问题**：如 README 解码失败等情况会直接吞掉。
- **目标**：降级仍然可追踪。
- **验收标准**：
  - 静默降级路径至少有 debug/warn 日志与上下文。

---

## P1-2 Action / SSE / 前端鉴权整改

### Issue 20：重构前端 SSE 解析器为标准兼容实现

- **优先级**：P1
- **建议标签**：`frontend` `agent`
- **涉及文件**：`web/src/lib/api/action.ts:41`, `web/src/lib/api/action.ts:47`, `web/src/lib/api/action.ts:56`
- **问题**：当前 SSE 解析实现较脆。
- **目标**：完整支持多行 data、chunk 边界和协议错误处理。
- **验收标准**：
  - 支持多行 `data:` 拼接。
  - 协议异常不会默默伪装成普通消息。

### Issue 21：将基础请求层的 401 跳转策略上移

- **优先级**：P1
- **建议标签**：`frontend` `tech-debt`
- **涉及文件**：`web/src/lib/api/client.ts:21`
- **问题**：基础请求层直接跳登录页面，过于粗暴。
- **目标**：由调用层决定用户交互。
- **验收标准**：
  - `request()` 不再强制修改 `window.location`。
  - 上层可根据错误码决定是否跳转或弹提示。

### Issue 22：拆分 Action 主链路和后处理副作用

- **优先级**：P1
- **建议标签**：`agent` `backend`
- **涉及文件**：`src/pkg/api/action.py:397`
- **问题**：一个请求承担过多 side effect。
- **目标**：主链路先保证响应，次要副作用异步或分阶段执行。
- **验收标准**：
  - run 状态、session 保存、引用统计、活动日志有清晰阶段边界。
  - 任一副作用失败不会污染主回答结果。

---

## P1-3 数据约束与建模补强

### Issue 23：为 AgentRun 关键状态字段增加约束

- **优先级**：P1
- **建议标签**：`backend` `data-model`
- **涉及文件**：`src/pkg/models/agent_run.py:22`, `src/pkg/models/agent_run.py:47`
- **问题**：状态和事件类型是自由字符串。
- **目标**：减少脏数据和统计口径漂移。
- **验收标准**：
  - 状态字段具备 enum / check constraint / 应用级统一常量定义。

### Issue 24：评估并补齐 ChatSession.profile_id 的完整性约束

- **优先级**：P1
- **建议标签**：`backend` `data-model`
- **涉及文件**：`src/pkg/models/chat_session.py:18`
- **问题**：`profile_id` 目前是普通可空字符串。
- **目标**：增强数据完整性或明确说明为何不加外键。
- **验收标准**：
  - 有明确约束方案或设计说明。

---

## P2 交互与语义治理

### Issue 25：隐藏面向普通用户的检索实现模式

- **优先级**：P2
- **建议标签**：`frontend` `ux`
- **涉及文件**：`web/src/pages/SearchPage.tsx:8`
- **问题**：`vector/sql/hybrid` 暴露了实现细节。
- **目标**：把用户面对的概念改成更稳定的产品语义。
- **验收标准**：
  - 默认搜索页不再暴露内部检索实现术语。

### Issue 26：把登录页错误处理改为错误码驱动

- **优先级**：P2
- **建议标签**：`frontend` `tech-debt`
- **涉及文件**：`web/src/pages/LoginPage.tsx:8`, `web/src/lib/api/client.ts:26`
- **问题**：当前依赖字符串匹配决定提示文案。
- **目标**：去除 message-driven UX。
- **验收标准**：
  - 登录页根据稳定错误码展示文案。

### Issue 27：把文档生成与引用提取改成结构化协议

- **优先级**：P2
- **建议标签**：`agent` `backend` `tech-debt`
- **涉及文件**：`src/pkg/api/action.py:121`, `src/pkg/api/action.py:166`
- **问题**：结构化业务信息混在自然语言文本里解析。
- **目标**：避免正则解析模型输出承担协议职责。
- **验收标准**：
  - 下载链接、文档信息、引用信息来自结构化字段而非文案正则。

---

## 建议的第一批里程碑

### Milestone A：先止血

- Issue 1
- Issue 4
- Issue 5
- Issue 8
- Issue 11
- Issue 13
- Issue 15

### Milestone B：把系统从“能跑”拉到“可控”

- Issue 2
- Issue 3
- Issue 6
- Issue 10
- Issue 16
- Issue 17
- Issue 18
- Issue 20
- Issue 21

### Milestone C：结构收敛与 UX 清理

- Issue 22
- Issue 23
- Issue 24
- Issue 25
- Issue 26
- Issue 27

## 使用方式

建议把本文档逐条搬进 Issue 系统时增加以下字段：

- **Owner**：后端 / 前端 / 基础设施 / Agent
- **Estimate**：S / M / L
- **Blockers**：依赖哪几个 issue 先落地
- **Rollout Plan**：是否需要灰度或数据迁移
- **Test Plan**：最小验证方式

如果后续开始实际推进，建议再补一份“issue 依赖图”或“重构顺序图”，避免多条任务互相卡住。
