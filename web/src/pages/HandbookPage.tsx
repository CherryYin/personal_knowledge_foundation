import { BookMarked, Bot, Brain, Compass, FileText, Search, ShieldCheck, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionNav } from "@/components/SectionNav";

const handbookNavItems = [
  { label: "Handbook", to: "/handbook" },
  { label: "Search", to: "/search" },
  { label: "Sources", to: "/sources" },
  { label: "Notes", to: "/notes" },
  { label: "Review", to: "/review" },
  { label: "Settings", to: "/settings" },
];

const quickStartSteps = [
  "先导入资料：从 Sources 上传文件、粘贴网页 URL，或使用外部连接器导入内容。",
  "再做整理：把重要资料转成 Notes，把阶段性主题沉淀到 Memory 和 Wiki。",
  "然后开始检索：用 Search 找事实、片段、关联材料。",
  "最后交给 Agent：在 Chat 中让 Agent 总结、对比、起草、回顾。",
];

const sections = [
  {
    title: "1. 首页怎么用",
    icon: Sparkles,
    points: [
      "Home 会显示今天值得优先处理的事项，比如待 review、最近导入内容、失败任务。",
      "看到 Review 或 System Attention 时，优先处理这些内容，知识库会更稳定。",
      "Open Todos 会显示提醒事项，方便把研究动作拆成日常小任务。",
    ],
  },
  {
    title: "2. Sources 是原始资料层",
    icon: FileText,
    points: [
      "Sources 适合保存外部材料：网页、论文、PDF、文章、仓库说明、RSS 内容。",
      "尽量把外部证据放在 Sources，不要把你自己的总结直接当 Source 存。",
      "导入后系统会抽取正文、生成嵌入，供后续检索和 Agent 使用。",
    ],
  },
  {
    title: "3. Notes 是你的知识层",
    icon: BookMarked,
    points: [
      "Notes 存的是你自己的理解、总结、重写、结论和草稿。",
      "最佳实践是：先读 Source，再沉淀为 Note。",
      "如果某个主题逐渐稳定，可以继续上升到 Wiki 页面。",
    ],
  },
  {
    title: "4. Search 与 Memory",
    icon: Search,
    points: [
      "Search 适合找内容、找线索、找关联资料。",
      "Memory 更像主题图谱，用来组织长期概念、关系和上下文。",
      "当一个话题经常被重复提及时，值得把它整理进 Memory。",
    ],
  },
  {
    title: "5. Agent 的推荐用法",
    icon: Bot,
    points: [
      "适合让 Agent 做：总结资料、比较观点、汇总主题、起草 Wiki、生成研究提纲。",
      "不建议直接让 Agent 无依据地产生结论；先让它检索，再要求它输出。",
      "如果结果要长期保留，最好再人工确认后沉淀到 Note / Wiki。",
    ],
  },
  {
    title: "6. Review 与 Wiki",
    icon: Brain,
    points: [
      "Review 是知识进入长期状态前的确认环节。",
      "Wiki 更适合保存已经比较稳定、适合长期复用的主题结论。",
      "发现系统提示需要 refresh 时，说明有新资料可能影响旧结论。",
    ],
  },
  {
    title: "7. Admin 与安全",
    icon: ShieldCheck,
    points: [
      "管理员可以审批用户、管理角色和系统设置。",
      "如果是多人使用，建议谨慎配置共享数据和外部连接器。",
      "生产环境建议配置强密码、限制来源、并定期检查失败任务和异常导入。",
    ],
  },
  {
    title: "8. 推荐日常节奏",
    icon: Compass,
    points: [
      "上午导入资料，下午整理 Notes，晚上让 Agent 帮你总结当天成果。",
      "每周至少清理一次 Review 队列。",
      "每月挑选高价值主题升级成 Wiki 或 Memory 节点。",
    ],
  },
];

export function HandbookPage() {
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl space-y-6 px-6 py-8">
        <SectionNav items={handbookNavItems} active="Handbook" />

        <section className="rounded-3xl border bg-card p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-primary/10 p-3 text-primary"><BookMarked className="h-6 w-6" /></div>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">用户手册</h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                这是一份面向日常使用者的快速操作指南，帮助你理解 Seagull 的核心页面、推荐工作流和常见使用方式。
              </p>
            </div>
          </div>
        </section>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">快速上手</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            {quickStartSteps.map((step, index) => (
              <div key={step} className="rounded-lg border p-3">
                <span className="font-medium text-foreground">步骤 {index + 1}：</span> {step}
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          {sections.map(({ title, icon: Icon, points }) => (
            <Card key={title} className="transition-colors hover:border-primary/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base"><Icon className="h-4 w-4" /> {title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                {points.map((point) => (
                  <p key={point} className="leading-6">• {point}</p>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
