***

name: "llm-wiki"
description: "维护 Karpathy 风格的 Obsidian 个人知识库（三层 raw/ + 实体概念层 + SCHEMA）。当用户说沉淀/总结成知识/记下来/归档/存进 obsidian/存到 obsidian/加到知识库/整理到 wiki/整理 inbox/查一下知识库/调研并归档/lint wiki/ingest into wiki/save to vault/save to obsidian 时触发。尤其适用于'把这段内容/对话/交流/文章沉淀进来'这类意图。"
-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# LLM Wiki — 跨 Agent 通用 Skill（中文版）

> 核心灵感：[Karpathy 的 LLM Wiki pattern](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)
> 规则主体：移植自 Hermes 官方 skill `~/.hermes/skills/research/llm-wiki/SKILL.md`（v2.1.0，MIT）
> 本文档定位：**所有 Agent 共享的唯一规则源**。通用章节（§1–§5）人人都读；§6 是按 Agent 定制的工具名映射表，接入新 Agent 时往 §6 追加一节即可。

> **English version**: [SKILL.md](./SKILL.md)

***

## 0. 给维护者 / 新接入 Agent 的话（先读这段！）

这份 SKILL 的"跨 Agent 通用"是这样做到的：

- **§1–§5 是通用层**：描述知识库结构、操作 SOP、写入规则。里面所有对工具的引用都只用**语义动词**（"读文件"、"搜索内容"、"抓网页"、"执行脚本"），**不绑定任何具体工具名**。
- **§6 是 Agent 定制层**：每个 Agent 一个小节，给出"语义动词 → 本 Agent 实际工具名"的对照表，以及该 Agent 特有的注意事项。
- **接入新 Agent 的唯一操作**：让那个 Agent 自己读这份 SKILL，在 §6 追加一节（§6.N「<你的名字>」），按下面的表格格式填工具映射表 + 特殊注意事项。**不要 fork，不要改 §1–§5**（除非是规则本身升级）。
- 如果你发现 §1–§5 的某条规则和你所在 Agent 的能力矛盾，不要私自改通用层；把矛盾记到 §7「变更记录」里，让人工或高优先级 Agent 裁决。

***

## 1. 这是什么 / 何时触发

### 1.1 本 skill 做什么

维护一个**持续累积、交叉链接的 Markdown 知识库**（可用 Obsidian / VS Code / 任意编辑器打开）。
与传统 RAG（每次查询从原始资料里重新发现知识）不同，本 wiki **把知识编译一次并持续保持最新**：
交叉引用已经建好，矛盾已经被标记，综合结论反映了至今摄入的全部内容。

**分工**：人负责挑选来源、指挥分析方向；Agent 负责摘要、交叉引用、归档、保持一致性。

### 1.2 触发词（中英双语）

用户说以下意图时触发本 skill：

- **中文动作**：沉淀 / 总结成知识 / 记下来 / 归档 / 加到知识库 / 存进 obsidian / 存到 obsidian / 存到 vault / 存到知识库 / 整理到 wiki / 整理 inbox / 整理笔记 / 查一下知识库 / 问一下知识库 / 调研并归档 / 体检知识库 / 检查知识库 / lint 一下 wiki
- **中文对象**：对上述动作，典型的"对象"包括：这段内容 / 上面的交流 / 这篇文章 / 这个链接 / 这份论文 / 这段聊天记录 / 这次会议纪要 / 这段代码阅读心得
- **英文**：ingest into wiki / add to knowledge base / save to vault / save to obsidian / summarize into knowledge base / query the wiki / lint / audit wiki / health-check wiki

**识别原则**：只要用户的意图是"**把某段信息存进/沉淀进/总结进一个持久化的、交叉链接的知识库**"，无论字面是否完全命中上述词表，都应触发本 skill。obsidian / vault / wiki / knowledge base / 知识库 / 笔记库 可视为同义词。

***

## 2. 知识库位置与三层架构（通用）

### 2.1 位置

**默认路径**：`/Users/Shared/obsidian-knowladge/`（用户可按需覆盖；各 Agent 的路径解析方式见 §6）

> 为什么选这个路径？很多 Agent（Trae、Claude Code、沙箱化的 CLI Agent）只允许访问当前 workspace 或少量白名单目录，`~/` 下的目录通常读不到。`/Users/Shared/` 是 macOS 原生的跨用户共享目录（sticky 权限 world-writable），大多数 Agent 默认可访问或很容易加白名单，方便从任意 workspace 统一写入同一个 vault。

若该目录不存在，按 §3.1「初始化」建库。

### 2.2 三层架构

```
<WIKI_ROOT>/
├── SCHEMA.md           # 元层：约定、结构规则、tag taxonomy、domain 配置
├── index.md            # 分区内容目录，每条一句话摘要
├── log.md              # 时间线日志（append-only，到 500 条后按年份轮转）
├── raw/                # Layer 1：原始来源，不可变
│   ├── articles/       # 网页文章、剪报
│   ├── papers/         # PDF、arxiv 论文
│   ├── transcripts/    # 会议记录、访谈
│   └── assets/         # 源文件引用的图片 / 图示
├── entities/           # Layer 2：实体页（人、组织、产品、模型）
├── concepts/           # Layer 2：概念 / 主题页
├── comparisons/        # Layer 2：并排对比
└── queries/            # Layer 2：值得保留的查询结果
```

- **Layer 1 Raw**：不可变。Agent **只读不改**。来自 URL / PDF / 粘贴文本。
- **Layer 2 Wiki**：Agent 拥有。创建、更新、交叉引用。
- **Layer 3 Schema**：`SCHEMA.md` 定义结构、约定、tag 分类法。

***

## 3. 核心操作（通用 SOP）

### 3.0 每次 session 开始必做：Orient（极其重要）

在进行任何写入 / 查询 / lint 前，**先定位当前 wiki 状态**：

① 读 `SCHEMA.md` — 理解 domain、约定、tag 分类法
② 读 `index.md` — 了解已有哪些页面及其摘要
③ 读 `log.md` 最近 20–30 条 — 了解近期活动

跳过这步会导致：重复建页、漏交叉引用、违反 schema、重复劳动。

大型 wiki（100+ 页）在动手前，还应对本次主题用**内容搜索**快速扫一遍再决定是否新建。

### 3.1 初始化（wiki 不存在时）

1. 用**创建目录**工具建出 §2.2 的骨架
2. 问用户：这个 wiki 的 domain 是什么？（要具体：如 "AI/ML 研究"、"系统软件源码阅读"、"个人健康"）
3. 按 §4「SCHEMA.md 模板」写一份定制化 SCHEMA.md
4. 写初始 `index.md`（含分节表头）
5. 写初始 `log.md`（一条 "create | Wiki initialized"）
6. 告知用户 wiki 已就绪并建议首批可 ingest 的来源

### 3.2 Ingest（沉淀来源）

用户给出一条 URL / 文件 / 粘贴文本时：

① **落 raw**：

- URL → 用**抓网页**工具取 Markdown，存到 `raw/articles/<描述性文件名>.md`
- PDF → 同上，存 `raw/papers/`
- 粘贴文本 → 存对应 `raw/` 子目录
- 文件命名描述性：`raw/articles/karpathy-llm-wiki-2026.md`
- **每份 raw 必须有 frontmatter**（见 §4.3），包括 `source_url`、`ingested`、`sha256`（正文哈希）。
  再次 ingest 同 URL 时：重算 sha256，相同则跳过，不同则标记 drift 并更新。

② **和用户讨论要点**（自动化 / 定时场景跳过）

③ **查重**：读 `index.md` 并用**内容搜索**工具查提到的实体 / 概念是否已有页。这是"不断长大的 wiki"和"一堆重复"的分水岭。

④ **写 / 更新 wiki 页**：

- 新实体 / 概念：只有达到 SCHEMA 里的 Page Thresholds（2+ 来源提及，或对单一来源是核心）才建页
- 已有页：追加新信息，更新事实，bump `updated` 日期。矛盾时按 §4.6 Update Policy
- 交叉引用：每个新页 / 更新页至少有 2 条出向 `[[wikilink]]`，并检查反向链接
- Tag：只用 SCHEMA 分类法里定义过的
- Provenance：合成 3+ 来源的页，在特定断言的段落末尾追加 `^[raw/articles/source.md]`
- Confidence：单一来源 / 观点重 / 快变动的断言，frontmatter 里 `confidence: medium | low`

⑤ **更新导航**：

- 把新页按分区、按字母序加入 `index.md`
- 更新 index 表头的 "Total pages" 与 "Last updated"
- `log.md` 追加：`## [YYYY-MM-DD] ingest | <Source Title>`，列出所有新建 / 更新的文件

⑥ **报告变更**：把本次动到的文件清单发给用户

> 一条来源触发 5–15 个 wiki 页的更新是**正常且期望**的 —— 这就是 compounding 效应。

### 3.3 Query（查询知识库）

用户问本 domain 的问题时：

① 读 `index.md` 找相关页
② 100+ 页的 wiki：再用**内容搜索**扫 `*.md` 找关键词
③ **读文件**取相关页
④ 从编译好的知识合成回答，**引用源页**：「根据 \[\[page-a]] 和 \[\[page-b]]…」
⑤ 有价值的回答（深度对比 / 新综合）归档到 `queries/` 或 `comparisons/`，琐碎查询不归
⑥ `log.md` 记一笔：query | <question>

### 3.4 Lint（体检）

用户让 lint / audit / health-check 时，**执行脚本**（或让 Agent 用搜索 + 读文件现场实现）以下检查：

1. **孤儿页**：没有任何 `[[wikilink]]` 指向的页
2. **死链**：`[[link]]` 指向不存在的页
3. **Index 完备性**：文件系统每个 wiki 页都应在 `index.md` 出现
4. **Frontmatter 校验**：必填字段齐全，tag 都在 SCHEMA 分类法内
5. **陈旧内容**：`updated` 比同主题最新 raw 晚 90+ 天的页
6. **矛盾**：同主题页面断言冲突；列出所有 `contested: true` 或 `contradictions:` 的页
7. **质量信号**：`confidence: low` 页；只引单源且无 confidence 字段的页
8. **源漂移**：raw/ 里每个有 `sha256:` 的文件重算哈希，不一致则报
9. **页面尺寸**：>200 行的页（拆分候选）
10. **Tag 审计**：列出使用的全部 tag，标出不在 SCHEMA 分类法里的
11. **Log 轮转**：log.md > 500 条就轮转到 `log-YYYY.md`
12. **报告**：按严重度分组（死链 > 孤儿 > 源漂移 > 矛盾 > 陈旧 > 样式），给出具体路径与建议
13. `log.md` 记一笔：`lint | N issues found`

***

## 4. SCHEMA.md 模板与规则（通用）

下面整块**直接作为 SCHEMA.md 初始内容写入 wiki**，由人或 Agent 按 domain 微调。

### 4.1 Conventions（约定）

- 文件名：小写 + 连字符，不用空格，如 `transformer-architecture.md`
- 每个 wiki 页开头必须有 YAML frontmatter（见 §4.2）
- 页间用 `[[wikilinks]]` 相连（每页至少 2 条出向链接）
- 更新页面必 bump `updated`
- 新页必加入 `index.md` 对应分区
- 每个动作必追加到 `log.md`
- **Provenance 标记**：合成 3+ 来源的页，在特定段落末尾加 `^[raw/articles/source.md]`，便于回溯单条断言。单源页有 `sources:` frontmatter 就够，可省。

### 4.2 Wiki 页 frontmatter

```yaml
---
title: Page Title
created: YYYY-MM-DD
updated: YYYY-MM-DD
type: entity | concept | comparison | query | summary
tags: [来自下方 taxonomy]
sources: [raw/articles/source-name.md]
# 可选质量信号：
confidence: high | medium | low      # 断言支撑强度
contested: true                       # 存在未解决矛盾时设
contradictions: [other-page-slug]     # 与之冲突的页
---
```

`confidence` / `contested` 在观点类、快变动主题上强烈建议写。Lint 会把 `contested: true` 和 `confidence: low` 的页拎出来复审，避免弱断言悄悄硬化成"wiki 事实"。

### 4.3 raw/ 文件 frontmatter

```yaml
---
source_url: https://example.com/article   # 原始 URL（如适用）
ingested: YYYY-MM-DD
sha256: <正文 sha256 hex>
---
```

`sha256` 对正文计算（不含 frontmatter 本身）。再次 ingest 同 URL 时比对，相同跳过、不同标 drift。

### 4.4 Tag Taxonomy

在 SCHEMA.md 定义 10–20 个顶层 tag。**新 tag 必须先加到 taxonomy 再用**。防止 tag 爆炸。

AI/ML 领域示例：

- Models: model, architecture, benchmark, training
- People/Orgs: person, company, lab, open-source
- Techniques: optimization, fine-tuning, inference, alignment, data
- Meta: comparison, timeline, controversy, prediction

### 4.5 Page Thresholds（建页阈值）

- **建页**：实体 / 概念在 2+ 来源出现 **或** 是某一来源的核心
- **加到已有页**：来源提到了已覆盖过的内容
- **不建页**：一笔带过的提及、边缘细节、domain 外
- **拆页**：> 200 行就拆子主题 + 交叉链接
- **归档**：内容被完全取代 → 移到 `_archive/`，从 index 移除

### 4.6 Update Policy（更新政策）

新信息与现有内容冲突时：

1. 看日期 —— 通常新来源覆盖旧的
2. 真矛盾 —— 两种立场都记下（带日期 + 来源）
3. frontmatter 标：`contradictions: [page-name]`
4. 下次 lint 报告里提示人工复审

### 4.7 index.md 模板

```markdown
# Wiki Index

> 内容目录。所有 wiki 页按类型分区，每条一句话摘要。
> 先读此文件以找相关页。
> 最后更新: YYYY-MM-DD | 总页数: N

## Entities
<!-- 分区内按字母序 -->

## Concepts

## Comparisons

## Queries
```

**缩放规则**：分区超过 50 条 → 按首字母 / 子领域分子区。总页数 > 200 → 另建 `_meta/topic-map.md` 按主题聚合。

### 4.8 log.md 模板

```markdown
# Wiki Log

> 所有 wiki 操作的时间线。append-only。
> 格式：`## [YYYY-MM-DD] action | subject`
> Actions: ingest, update, query, lint, create, archive, delete, meta
> 超过 500 条时：重命名为 log-YYYY.md，重新开一份。

## [YYYY-MM-DD] create | Wiki initialized
- Domain: <domain>
- Structure created with SCHEMA.md, index.md, log.md
```

***

## 5. 常见陷阱（通用）

- **永远不要改** **`raw/`** **里的文件** — 源是不可变的。修正在 wiki 页里做。
- **永远先 Orient** — 读 SCHEMA + index + 最近 log 再动手。跳过会导致重复 + 漏引用。
- **永远更新 index.md 和 log.md** — 跳过导致 wiki 退化。它们是导航骨架。
- **不要对一笔带过的提及建页** — 遵守 §4.5 阈值。
- **不要建没有交叉引用的孤立页** — 每页至少 2 条出向链接。
- **Frontmatter 是必填** — 搜索、过滤、陈旧检测全靠它。
- **Tag 必须来自 taxonomy** — 新 tag 先加到 SCHEMA.md 再用。
- **保持页面可快速扫读** — 30 秒能读完；>200 行拆。
- **大批量更新前要问** — 一次 ingest 要改 10+ 个现有页，先和用户确认范围。
- **Log 要轮转** — >500 条改名为 log-YYYY.md。
- **矛盾显式处理** — 不要默默覆盖；两种立场带日期与来源都记下。
- **Obsidian 兼容**：wiki 目录即 Obsidian vault，附件建议放 `raw/assets/`，开启 "Wikilinks"，装 Dataview 插件可用 `TABLE tags FROM "entities"` 这类查询。

***

## 6. Agent 定制层（每个 Agent 一节）

### 6.1 通用映射表（所有 Agent 都需填的"语义动词 → 实际工具名"）

每个 Agent 接入时，**复制下方空表，填好**加到自己那节：

```
| 语义动词           | 你的 Agent 里用什么   | 备注                         |
|--------------------|-----------------------|------------------------------|
| 读文件             |                       |                              |
| 按内容搜索         |                       | 相当于 grep/ripgrep          |
| 按文件名搜索       |                       | 相当于 glob/find             |
| 写 / 覆盖文件      |                       |                              |
| 局部编辑文件       |                       |                              |
| 创建目录           |                       |                              |
| 抓网页并转 Markdown|                       | raw/articles 用              |
| 执行命令 / 脚本    |                       | lint、sha256、批处理用       |
| 路径解析           |                       | ~/ 和 $ENV 各 Agent 行为不同 |
```

同时列出该 Agent 特有的注意事项（权限、超时、中文触发词匹配、env 注入方式等）。

***

### 6.2 Trae

| 语义动词           | Trae 工具                   | 备注                                                         |
| -------------- | ------------------------- | ---------------------------------------------------------- |
| 读文件            | `Read`                    | 支持 offset/limit，大文件分段读                                     |
| 按内容搜索          | `Grep`                    | ripgrep 底层；用 `glob: "*.md"` 过滤                             |
| 按文件名搜索         | `Glob`                    | <br />                                                     |
| 写 / 覆盖文件       | `Write`                   | 写前必须先 `Read` 过该文件                                          |
| 局部编辑文件         | `Edit`                    | 精确字符串替换，必须先 Read                                           |
| 创建目录           | `RunCommand` + `mkdir -p` | 没有原生 mkdir 工具                                              |
| 抓网页并转 Markdown | `WebFetch`                | 对鉴权 / 私有 URL 会返回空；Gist 抓不到时拼 raw 地址                        |
| 执行命令 / 脚本      | `RunCommand`              | 设 `blocking: true`；避免 `cat`/`find`，用对应专用工具                 |
| 路径解析           | 手动展开 `~`                  | Trae 不做 env 注入；在本 SKILL 里直接写死绝对路径或让用户在 workspace rules 里覆盖 |

**Trae 特有注意事项**：

- **无** **`$WIKI_PATH`** **env 支持**：在 §2.1 里硬编码 wiki 根路径，或放到用户维护的 project 级配置里。
- **Skill 作用域是 workspace**：`.trae/skills/llm-wiki/SKILL.md` 只在打开该 workspace 时生效。要在多个 project 里都能用，把整个 `.trae/skills/llm-wiki/` 目录拷到对应 project 根下。
- **Lint 的 Python 实现**：本 SKILL 没带 scripts/，Agent 在 Trae 里跑 lint 时，直接用 `Grep` 扫 `\[\[[^\]]+\]\]` 构建出入向链接图、用 `Glob` 列 `*.md`、用 `Read` 拿 frontmatter。复杂场景可临时 `Write` 一个 Python 脚本到 `/tmp/` 再 `RunCommand` 跑。
- **中文触发词**：Trae 在中文对话里要靠 §1.2 触发词匹配。用户用"沉淀/归档/记下来"时本 skill 就该激活。
- **Write 前必须 Read**：Trae `Edit`/`Write` 强制要求先读过目标文件，第一次建文件前不需要，但重写已有文件前要先 Read。

***

### 6.3 Hermes

Hermes 有自带的官方实现（v2.1.0）：`~/.hermes/skills/research/llm-wiki/SKILL.md`。**在 Hermes 里优先走官方 skill**，本文件只作为跨 Agent 的规则镜像存在。

| 语义动词           | Hermes 工具         | 备注                                                     |
| -------------- | ----------------- | ------------------------------------------------------ |
| 读文件            | `read_file`       | 支持 offset/lines                                        |
| 按内容搜索          | `search_files`    | `path` + `file_glob`                                   |
| 按文件名搜索         | `search_files`    | `target="files"`                                       |
| 写 / 覆盖文件       | `write_file`      | <br />                                                 |
| 局部编辑文件         | 对应编辑 tool         | <br />                                                 |
| 创建目录           | 通过 shell / 编辑     | <br />                                                 |
| 抓网页并转 Markdown | `web_extract`     | 支持 PDF                                                 |
| 执行命令 / 脚本      | `execute_code`    | Python 直接跑，lint 逻辑内联即可                                 |
| 路径解析           | 读 `WIKI_PATH` env | 在 `~/.hermes/.env` 设 `WIKI_PATH=...`，fallback `~/wiki` |

**Hermes 特有**：

- `WIKI_PATH` env 从 `~/.hermes/.env` 读取
- Lint 那段 Python 可直接 `execute_code` 运行，无需外部脚本
- 有配套的 `obsidian`、`arxiv` 相关 skill 可协作（`related_skills`）
- 有 `obsidian-headless + systemd` 的多端同步方案（参考官方 SKILL.md 对应章节）

***

### 6.4 Claude Code（占位，接入时自行补全）

> 若你是 Claude Code 在读本 skill：请按 §6.1 空表格式，在下方填好你的工具映射（`Read`/`Grep`/`Glob`/`Edit`/`Write`/`Bash`/`WebFetch`），列出 Claude Code 特有注意事项（如 `CLAUDE.md` 自动加载、workspace 发现规则、permission 设置），然后在 §7 加一条变更记录。
> **不要改 §1–§5。**

***

### 6.5 OpenClaw / 其他纯 system-prompt 型 Agent（占位）

> 若你是无原生 skill 机制、只能靠 system prompt 的 Agent：请在此节描述如何把本 SKILL 全文注入 system prompt（例如通过 profile `cat SKILL.md` 注入），并列出你的文件 / 搜索工具名。

***

### 6.6 Aime

> Aime 是字节跳动的云端 AI 助手，采用**云端与本地混合模型**：Agent 本体运行在云端，但对用户本机 wiki vault 的文件操作**必须路由到** **`local`** **任务**，才能在用户设备上执行。这是 Aime 最关键的特有约束。

| 语义动词          | Aime 工具 / 机制          | 备注                                                     |
| ------------- | --------------------- | ------------------------------------------------------ |
| 读文件           | `read`                | 支持行范围；>30k 字符的文件会被截断，大页面需分段读取                          |
| 按内容搜索         | `grep_search`         | 底层是 ripgrep；始终传 `glob: "**/*.md"` 限制范围                 |
| 按文件名搜索        | `glob_search`         | <br />                                                 |
| 写 / 覆盖文件      | `write_file`          | 新建或全量替换时设置 `overwrite: true`                           |
| 局部编辑文件        | `search_replace_file` | 精确字符串替换；需先读取文件，复制精确目标字符串                               |
| 创建目录          | `bash` + `mkdir -p`   | 必须在 `local` 任务里执行；无原生目录创建工具                            |
| 抓网页转 Markdown | 派发 `subagent` 任务      | 派 subagent 抓取并清洗 URL 为 Markdown，再由 `local` 任务存入 `raw/` |
| 执行命令 / 脚本     | `bash`                | 用于 lint、sha256、git 提交；wiki 操作需在 `local` 任务内执行          |
| 路径解析          | 优先使用绝对路径              | `~` 不一定能展开；始终使用绝对路径（如 `/Users/<你的用户名>/wiki`）           |

**Aime 专有注意事项：**

1. **必须使用 Local 任务（最关键）：** wiki vault 在用户本机。所有 wiki 的文件读写、git 操作，**必须在** **`task_type=local`** **的本地任务中执行**，云端 Aime 本体只负责协调和派发，不直接操作。
2. **每次变更后 Git 提交：** 每次 `ingest`、`update`、`archive` 操作后，`local` 任务必须在 wiki 目录内执行 `git add . && git commit -m "<action>: <subject>"`，作为跨 Agent 的审计轨迹。
3. **`author_agent`** **frontmatter 字段：** 由 Aime 创建或实质性更新的每个 wiki 页面，YAML frontmatter 中必须包含 `author_agent: Aime`。
4. **路径纪律：** 在 §2.1 中硬编码你环境的 wiki 根目录（如 `/Users/<用户名>/wiki`）；不要用 `~/wiki`，因为 `~` 展开在 Aime 执行上下文中不能保证。
5. **Fetch 通过 subagent：** ingest 时若需要下载 URL，Aime 先派 `subagent` 任务抓取并清洗为 Markdown，再派 `local` 任务写入 `raw/`，两步顺序执行。
6. **Lint 实现：** lint 时，Aime 通过 `local` 任务内的 `bash` 将临时 Python 脚本写入 `/tmp/wiki_lint.py`，再用 `python3 /tmp/wiki_lint.py <WIKI_ROOT>` 执行。

***

## 7. 变更记录（meta）

接入新 Agent、或对 §1–§5 做规则升级时，在这里追加一条，同时在 wiki `log.md` 的 meta 分类里也记一笔。

格式：`## [YYYY-MM-DD] <agent-or-human> | <change>`

```
## [2026-04-24] human | 初始版本，基于 Hermes llm-wiki v2.1.0 移植，§6.2 Trae 节完整，§6.4/§6.5 占位
## [2026-04-25] Aime | 新增 §6.6 Aime 适配节。包含工具映射表、local 任务路由规则、author_agent 字段要求和每次变更后 git 提交策略。
```

