# llm-wiki-skill（中文）

一个跨 Agent 通用的 Skill，用于维护 Karpathy 风格的 Obsidian 个人知识库。
灵感来自 [Andrej Karpathy 的 LLM Wiki gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)，
规则主体移植自 [Hermes 的](https://github.com/evilsocket/hermes) [`research/llm-wiki`](https://github.com/evilsocket/hermes) [skill](https://github.com/evilsocket/hermes) (v2.1.0, MIT)。

> **English README**: [README.md](./README.md)

***

## 为什么要有这东西

传统 RAG 每次查询都从原始资料里重新"发现"知识，而 **LLM Wiki 把知识编译一次并持续保持最新**：

- 交叉引用已经建好
- 矛盾已经被标记
- 综合结论反映至今摄入的全部内容

本 skill 告诉你的 Agent **如何**以纯 Markdown 文件维护这样一个知识库——不需要数据库、不依赖特殊工具、Obsidian 原生兼容。

本仓库的独特贡献：把同一份 skill **做成跨 Agent 通用**（Trae、Hermes、Claude Code、OpenCode、Codex 等），通过\*\*单一 SKILL 文件 + 通用核心（§1–§5）+ 各 Agent 定制节（§6）\*\*实现。

## 特性

- **三层架构**：不可变的 `raw/` 源 + Agent 拥有的 wiki 页 + `SCHEMA.md` 元层
- **反幻觉**：`confidence` / `contested` / `contradictions` frontmatter、provenance 标记、sha256 源漂移检测
- **生命周期完整**：ingest → query → lint，含建页阈值、归档、日志轮转
- **Obsidian 原生**：`[[wikilinks]]`、YAML frontmatter、Dataview 可用
- **跨 Agent 设计**：一份 SKILL，每个 Agent 一节工具映射，接入新 Agent 不 fork，只加节

## 快速上手

选你的 Agent，看对应安装说明：

- **Trae** → [install/trae.md](./install/trae.md)
- **Hermes** → [install/hermes.md](./install/hermes.md)（Hermes 有官方版本；本仓库主要用于跨 Agent 共享）
- **Claude Code** → [install/claude-code.md](./install/claude-code.md)

或一键安装：

```bash
./install/install.sh trae
./install/install.sh hermes
./install/install.sh claude-code
```

## 仓库结构

```
llm-wiki-skill/
├── README.md / README.zh-CN.md
├── LICENSE / CHANGELOG.md / CREDITS.md
├── skill/
│   ├── SKILL.md           # 英文主版本
│   └── SKILL.zh-CN.md     # 中文版
├── install/
│   ├── trae.md / hermes.md / claude-code.md
│   └── install.sh
└── examples/
    ├── SCHEMA.example.md
    ├── index.example.md
    └── log.example.md
```

## 接入新 Agent

打开 [skill/SKILL.md](./skill/SKILL.md)，按 §6.1 空表模板在 §6 下追加一节 `§6.N <你的 Agent>`。
**不要改 §1–§5**。在 §7 记一条变更。发 PR。

## 致谢

- **[Andrej Karpathy](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)** — 原始 LLM Wiki gist
- **[Hermes Agent](https://github.com/evilsocket/hermes)** — v2.1.0 官方实现，本仓库的移植基础

见 [CREDITS.md](./CREDITS.md)。

## 许可证

[MIT](./LICENSE) © [happybyr](https://github.com/happybyr)
