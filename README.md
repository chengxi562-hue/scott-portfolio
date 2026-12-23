# 弋承熙 · Yi Chengxi

个人主页与开源 AI 决策/协作工具集合。

[个人网站](https://yichengxi.cn/) · [LinkedIn](https://www.linkedin.com/in/chengxi-yi-452460428/) · [反馈问题](https://github.com/chengxi562-hue/scott-portfolio/issues)

西南财经大学 × 法国 Audencia 商学院联合培养市场营销（金融服务与营销）2027 届，已录取香港中文大学（深圳）市场营销硕士（AI Marketing 方向），现于深圳金信基金实习。聚焦金融与 AI 交叉领域，负责问题定义、系统架构与结果核对，借助 AI 编程工具完成工程落地。

## 开源浏览器工具

| 你要完成的事 | 工具 | 可以带走的结果 |
| --- | --- | --- |
| 把 AI 回答中的说法、出处与反证整理清楚 | **[循据 · Evidence Brief](https://yichengxi.cn/tools/evidence-brief/)** | 带来源摘录、反证和待核验问题的 Markdown 简报，以及可恢复的 JSON 资料备份 |
| 把模糊目标拆解为多 Agent 任务单并建立验收闭环 | **[同舟 · Task Brief](https://yichengxi.cn/tools/task-brief/)** | 包含原任务、分阶段产物、复核意见与人工判断的完整交接记录与工作流 JSON |

两款工具均为中文界面，无需账号或 API Key。所有输入在浏览器本地处理，不上传材料、不调用远程模型。

## 本地系统与工程实践

- **QuantOS Studio · 跨市场投研中台**：覆盖 A 股、美股、加密资产与预测市场，包含 11 年 PIT 数据仓、SHA-256 防篡改前瞻账本、2.85ms 聚合驾驶舱（较初版提速 323×）与 505 项自动化测试；硬锁零自动实盘下单。
- **[同舟 · 多 Agent 协同引擎](projects/tongzhou/)**：多模型异构联审、统一调度队列与产物哈希验收闭环，累计 538 项全量回归通过；公开版提供浏览器编排器。
- **ViralCut-OS · 短视频全自动剪辑引擎**：基于 Apple Silicon VideoToolbox 的本地硬件加速竖屏剪辑管线，支持频谱降噪、响度锁定与预设驱动剪映草稿生成。
- **观点知识库 & Intel Bus 情报总线**：14 源只读情报聚合 + 长视频时间戳转写 + Obsidian 结构化知识沉淀。

## 本地运行与校验

纯静态 HTML / CSS / JavaScript，无需安装构建依赖：

```sh
python3 -m http.server 8080 --bind 127.0.0.1
node scripts/check.mjs
python3 tests/test_smoke.py
```

打开 `http://127.0.0.1:8080/`（工具使用 ES modules，请通过本地服务器预览）。

- [循据代码与说明](tools/evidence-brief/)
- [Task Brief 代码与说明](tools/task-brief/)
- [开发、测试与发布说明](docs/DEVELOPMENT.md)
- [设计记录](DESIGN.md)

两款工具代码分别采用各自目录内的 MIT 许可；字体许可随字体保留。

---

**English** — Personal portfolio and two local-first browser tools for evidence-backed research (`Evidence Brief`) and multi-agent task handoffs (`Task Brief`), alongside documentation of personal engineering systems (`QuantOS Studio`, `Tongzhou AI Fleet`, `ViralCut-OS`, and `Intel Bus`). Static HTML/CSS/JS, zero login, zero external tracking.
