// data.js — 文章数据存储与管理（localStorage 持久化）

const DEFAULT_ARTICLES = [
  {
    id: 'art-001',
    title: '智能辅助驾驶系统技术方案调研',
    summary: '深度调研主流ADAS方案，对比特斯拉FSD、华为ADS、小鹏XNGP等系统架构，梳理传感器方案、算法框架与量产路径。',
    tags: ['ADAS', '自动驾驶', '技术调研'],
    date: '2026-06-01',
    readTime: '12 min',
    content: `## 概述

本文对主流智能辅助驾驶系统进行系统性调研，重点对比各家技术路线的差异与优劣，为产品决策提供参考依据。

## 传感器方案对比

| 厂商 | 摄像头 | 毫米波雷达 | 激光雷达 | 超声波 | 方案特点 |
|------|--------|-----------|---------|--------|---------|
| 特斯拉 FSD | 8 个 | 1 个（已弃用） | 无 | 12 个 | 纯视觉路线 |
| 华为 ADS 2.0 | 11 个 | 3 个 | 1 个 | 12 个 | 多传感器融合 |
| 小鹏 XNGP | 12 个 | 5 个 | 2 个 | 12 个 | 激光雷达冗余 |
| Mobileye SuperVision | 11 个 | 0 | 0 | 12 个 | EyeQ5 纯视觉 |

## 算法框架分析

### 感知层

- **BEV（鸟瞰视角）感知**：BEVFormer、BEVDet 等 Transformer 架构成为主流，可显著提升长距离感知精度
- **占用网格（Occupancy Network）**：替代传统3D目标检测，更适合处理不规则障碍物
- **端到端模型**：特斯拉 FSD v12 采用全端到端方案，直接从图像输出控制信号

### 规划层

> 规划算法正在从规则驱动向数据驱动演进，但可解释性和安全边界仍是核心挑战。

\`\`\`
传统方案：感知 → 预测 → 规划 → 控制（独立模块）
端到端方案：传感器输入 → 大模型推理 → 直接控制输出
\`\`\`

## 数据飞轮对比

各家数据策略有明显差异：

1. **特斯拉**：百万辆车联网数据，问题场景自动上传，Shadow Mode 持续训练
2. **华为**：与整车厂深度合作，特定区域高精度数据采集
3. **小鹏**：国内高速、城市道路数据，X-Drive 训练平台

## 使用心得

经过对多款系统的实际体验，整理以下关键感受：

- **高速场景**：各家方案成熟度相近，体验差异不大
- **城区场景**：华为 ADS 2.0 在无图模式表现最佳，避让复杂情况能力强
- **交互设计**：特斯拉方向盘接管体验最流畅，反馈清晰

## 结论与建议

综合技术成熟度、量产可行性与成本控制，推荐采用 **多传感器融合方案**，以摄像头为主、毫米波雷达为辅，预留激光雷达接口供高阶版本升级。
`
  },
  {
    id: 'art-002',
    title: '前端架构选型：React vs Vue vs Svelte 深度对比',
    summary: '从性能、生态、开发体验、维护成本多维度评估三大主流前端框架，给出适用场景建议。',
    tags: ['前端', '技术选型', '架构'],
    date: '2026-05-28',
    readTime: '8 min',
    content: `## 背景

在启动新项目时，框架选择往往是团队面临的首要决策。本文从多个维度对 React、Vue 3 和 Svelte 进行客观对比。

## 性能基准测试

以下数据来自 js-framework-benchmark（2025 Q4 版本）：

| 框架 | 创建1000行 | 替换1000行 | 局部更新 | 内存占用 | Bundle大小 |
|------|-----------|-----------|---------|---------|-----------|
| Svelte 5 | 42ms | 38ms | 15ms | 3.2MB | **14KB** |
| Vue 3.5 | 48ms | 44ms | 18ms | 3.8MB | 22KB |
| React 19 | 52ms | 47ms | 19ms | 4.1MB | 45KB |
| Angular 18 | 68ms | 62ms | 25ms | 5.2MB | 78KB |

> Svelte 在运行时性能和包体积上有明显优势，因为它在编译时完成大部分工作。

## 生态系统评估

\`\`\`
React 生态丰富度：★★★★★
  - npm 包数量：~120万
  - 公司支持：Meta
  - 就业市场：最旺盛

Vue 生态丰富度：★★★★
  - npm 包数量：~25万
  - 公司支持：阿里、字节等
  - 国内生态：优秀

Svelte 生态丰富度：★★★
  - npm 包数量：~8万
  - 成长快速，但仍是小众
\`\`\`

## 开发体验对比

### React
- JSX 语法有学习曲线，但表达能力强
- Hooks 设计强大，状态逻辑可复用
- TypeScript 支持一流

### Vue 3
- Composition API 学习曲线平缓
- 模板语法对后端开发者友好
- 文档质量行业最佳

### Svelte
- 最接近原生写法，几乎无样板代码
- 响应性语法最直观
- IDE 支持有所提升，但仍落后于前两者

## 选型建议

| 场景 | 推荐 |
|------|------|
| 大型企业应用，团队>10人 | React + TypeScript |
| 中小型项目，国内团队 | Vue 3 + TypeScript |
| 高性能内容展示站 | Svelte / SvelteKit |
| 快速原型 | Vue 3 |
| 微前端架构 | React（生态支持最好） |

## 结论

没有最好的框架，只有最合适的框架。**评估标准**应以团队熟悉度 > 项目需求 > 性能需求 > 生态需求的优先级进行选择。
`
  },
  {
    id: 'art-003',
    title: 'LLM 应用开发最佳实践：Prompt 工程与 RAG 方案',
    summary: '总结大语言模型应用开发的工程实践，包括 Prompt 设计、RAG 架构搭建、评估体系与成本优化。',
    tags: ['AI', 'LLM', '工程实践'],
    date: '2026-05-20',
    readTime: '15 min',
    content: `## 引言

随着 LLM API 的成熟，AI 应用开发已从实验室走向工程实践。本文总结过去6个月在实际项目中积累的方法论。

## Prompt 工程核心原则

### 1. 结构化输出

\`\`\`
角色定义 → 任务说明 → 输出格式 → 示例（Few-shot） → 约束条件
\`\`\`

使用 JSON Schema 约束输出，避免解析失败：

\`\`\`json
{
  "type": "object",
  "properties": {
    "result": { "type": "string" },
    "confidence": { "type": "number", "minimum": 0, "maximum": 1 },
    "reasoning": { "type": "string" }
  }
}
\`\`\`

### 2. Chain-of-Thought

对复杂推理任务，显式要求模型先思考：

> "请先逐步分析，然后再给出最终答案"

经测试，CoT 可将准确率提升 15-30%。

## RAG 系统架构

### 基础架构

\`\`\`
文档 → 分块 → 向量化 → 向量数据库
                              ↓
用户查询 → 向量化 → 相似检索 → 上下文注入 → LLM → 回答
\`\`\`

### 关键参数调优

| 参数 | 默认值 | 推荐范围 | 影响 |
|------|--------|---------|------|
| Chunk Size | 512 | 256~1024 | 粒度与上下文完整性 |
| Chunk Overlap | 50 | 20~100 | 跨块语义连贯性 |
| Top-K 检索 | 3 | 3~8 | 精度与 Token 消耗 |
| 相似度阈值 | 0.75 | 0.7~0.85 | 过滤无关结果 |

### 进阶优化

1. **Hybrid Search**：向量 + BM25 融合检索，提升召回率约 20%
2. **Reranker**：二次排序（CrossEncoder），精度提升显著
3. **Query 改写**：将用户问题改写为更适合检索的表达

## 评估体系

> 没有度量就没有改进。建立评估体系是 LLM 应用走向生产的关键。

评估维度：
- **忠实度（Faithfulness）**：回答是否源于检索内容
- **相关性（Relevance）**：回答是否回应了问题
- **完整性（Completeness）**：是否遗漏重要信息

推荐工具：**RAGAS** 框架，可自动化评估 RAG 管道质量。

## 成本控制

| 策略 | 降本幅度 | 实施难度 |
|------|---------|---------|
| 模型降级（GPT-4→3.5） | 60-90% | 低 |
| Prompt 压缩 | 20-40% | 中 |
| 缓存语义相似查询 | 30-50% | 中 |
| 批量处理 | 20-30% | 低 |
| 本地部署小模型 | 80%+ | 高 |

## 实战心得

经历了6个项目后，最深的体会是：**LLM 的能力上限远高于你的 Prompt 设计能力**。投资在评估体系和迭代方法上，比追求最新模型更有价值。
`
  },
  {
    id: 'art-004',
    title: '容器化生产环境最佳实践：Kubernetes 调优指南',
    summary: '覆盖 K8s 资源配置、HPA 弹性伸缩、网络策略、监控告警的完整生产调优方案，附真实故障案例分析。',
    tags: ['DevOps', 'Kubernetes', '运维'],
    date: '2026-05-15',
    readTime: '18 min',
    content: `## 生产环境核心原则

容器化生产环境的稳定运行需要系统性的方法论，而不是逐个问题修补。

## 资源配置规范

### Request vs Limit 设置

\`\`\`yaml
resources:
  requests:
    cpu: "200m"      # 保证获得的最小CPU
    memory: "256Mi"  # 保证获得的最小内存
  limits:
    cpu: "1000m"     # 最大使用的CPU（超出则限流）
    memory: "512Mi"  # 最大使用内存（超出则OOM Kill）
\`\`\`

**经验法则**：
- Limit/Request 比例不超过 3:1
- 内存 Request 设置为 P95 实际用量的 110%
- CPU Request 设置为 P50 实际用量

### QoS 类型对比

| QoS 类型 | 条件 | 优先级 | 适用场景 |
|----------|------|--------|---------|
| Guaranteed | Req=Limit | 最高 | 数据库、核心服务 |
| Burstable | Req<Limit | 中等 | 大多数业务服务 |
| BestEffort | 无设置 | 最低 | 批处理任务 |

## HPA 弹性伸缩

### 自定义指标 HPA

\`\`\`yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
spec:
  minReplicas: 2
  maxReplicas: 20
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Pods
    pods:
      metric:
        name: http_requests_per_second
      target:
        type: AverageValue
        averageValue: "1000"
\`\`\`

## 故障案例分析

### 案例1：内存泄漏导致 OOM Kill 风暴

**现象**：凌晨3点大量 Pod 重启，监控告警风暴

**根因**：
1. 服务存在内存泄漏，未设置内存 Limit
2. 节点内存耗尽后，kubelet 开始驱逐 BestEffort Pod
3. 被驱逐的 Pod 在其他节点重启，新节点也逐渐耗尽内存

**解决**：
- 设置合理内存 Limit
- 增加 livenessProbe 内存检测
- 开启 Vertical Pod Autoscaler 观测模式收集基线

> 教训：生产环境永远要设置资源 Limit，即使不精确也好过没有。

## 监控告警体系

推荐采用 **Prometheus + Grafana + AlertManager** 组合。

核心告警规则优先级：

1. P0：集群节点 NotReady、核心服务不可用
2. P1：CPU/内存使用率 > 85%，Pod 频繁重启
3. P2：部署失败、PVC 容量 > 80%
`
  },
  {
    id: 'art-005',
    title: '产品设计方法论：从需求到交付的全流程',
    summary: '系统梳理产品设计方法论，覆盖需求挖掘、竞品分析、原型设计、用户测试到迭代优化的完整闭环。',
    tags: ['产品', '设计', '方法论'],
    date: '2026-05-10',
    readTime: '10 min',
    content: `## 设计思维框架

产品设计不是艺术创作，而是解决问题的工程。好的产品设计需要严谨的方法论支撑。

## 需求挖掘

### 用户访谈最佳实践

**五层提问法**：
1. 你做了什么？（行为）
2. 为什么这么做？（动机）
3. 这样做有什么困难？（痛点）
4. 你期望的理想状态是什么？（期望）
5. 如果有这个功能你会用吗？（验证）

> 避免问"你想要什么"——用户不知道自己想要什么，他们只知道自己遇到了什么问题。

### 需求优先级矩阵

| 维度 | 高价值 | 低价值 |
|------|--------|--------|
| 低成本 | **立即做** | 有空再做 |
| 高成本 | 评估ROI | **不做** |

## 竞品分析框架

1. **功能维度**：核心功能点、差异化功能、缺失功能
2. **体验维度**：首次使用、日常使用、极端场景
3. **数据维度**：用户规模、增长趋势、评分评论
4. **商业维度**：盈利模式、定价策略

## 原型设计原则

- **最小化表达**：低保真原型传递结构，高保真原型验证体验
- **快速迭代**：纸原型1天，数字原型3天，可交互原型1周
- **真实测试**：至少5个用户测试，关注操作路径而非口头反馈

## 度量体系

\`\`\`
北极星指标
    ↓
  一级指标（留存/转化/活跃）
    ↓
  二级指标（具体功能使用率）
    ↓
  Health Metrics（负向指标：报错率、投诉率）
\`\`\`
`
  },
  {
    id: 'art-006',
    title: '数据仓库建设方案：从 ODS 到 ADS 全链路设计',
    summary: '完整的数据仓库分层建设方案，包括 ODS/DWD/DWS/ADS 层的设计原则、数据建模方法与调度策略。',
    tags: ['数据', '数据仓库', '架构'],
    date: '2026-05-05',
    readTime: '14 min',
    content: `## 数仓分层架构

数据仓库的分层设计是确保数据质量和开发效率的基础。

\`\`\`
ODS（原始数据层）
  ↓
DWD（数据明细层）
  ↓  
DWS（数据汇总层）
  ↓
ADS（数据应用层）
\`\`\`

## 各层设计规范

### ODS 层
- **原则**：保持原始数据不变，1:1 同步源系统
- **分区策略**：按日期分区 \`dt=2026-05-01\`
- **保留周期**：历史数据保留 3 年，冷数据归档

### DWD 层
- **核心任务**：数据清洗、脱敏、标准化
- **模型方式**：3NF 或宽表（按查询模式选择）
- **质量校验**：非空检查、格式校验、业务规则校验

### DWS 层

| 主题域 | 示例表 | 粒度 | 更新频率 |
|--------|--------|------|---------|
| 用户 | dws_user_active_d | 用户+日期 | 每日 |
| 订单 | dws_order_summary_d | 商品+日期 | 每日 |
| 流量 | dws_traffic_page_h | 页面+小时 | 每小时 |

### ADS 层
- 直接服务业务报表，允许冗余
- 字段命名用中文注释
- 必须有明确的 SLA 保障

## 调度策略

**天级任务链路**：

\`\`\`
00:00 数据采集完成
01:00 ODS 同步
03:00 DWD 清洗
05:00 DWS 汇总
07:00 ADS 聚合
08:00 报表可用
\`\`\`

## 数据质量体系

> 数据质量问题通常在使用时才被发现，此时修复成本是预防成本的10倍。

关键质量维度：

1. **完整性**：记录数是否符合预期（波动超过5%告警）
2. **一致性**：跨系统同一指标口径是否统一
3. **及时性**：数据是否按时到达
4. **准确性**：抽样与源系统对比
`
  }
];

// ── 数据管理 ──
const DataManager = {
  STORAGE_KEY: 'kb_articles',

  getArticles() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch(e) {}
    // 首次使用，初始化默认数据
    this.save(DEFAULT_ARTICLES);
    return DEFAULT_ARTICLES;
  },

  save(articles) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(articles));
  },

  getById(id) {
    return this.getArticles().find(a => a.id === id) || null;
  },

  add(article) {
    const articles = this.getArticles();
    const newArticle = {
      ...article,
      id: 'art-' + Date.now(),
      date: new Date().toISOString().slice(0, 10),
      readTime: Math.ceil(article.content.split(' ').length / 200) + ' min'
    };
    articles.unshift(newArticle);
    this.save(articles);
    return newArticle;
  },

  update(id, updates) {
    const articles = this.getArticles();
    const idx = articles.findIndex(a => a.id === id);
    if (idx === -1) return false;
    articles[idx] = { ...articles[idx], ...updates };
    this.save(articles);
    return true;
  },

  delete(id) {
    const articles = this.getArticles();
    const filtered = articles.filter(a => a.id !== id);
    this.save(filtered);
    return true;
  },

  getAllTags() {
    const articles = this.getArticles();
    const tagMap = {};
    articles.forEach(a => {
      (a.tags || []).forEach(t => {
        tagMap[t] = (tagMap[t] || 0) + 1;
      });
    });
    return Object.entries(tagMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  },

  search(query) {
    const q = query.toLowerCase();
    return this.getArticles().filter(a =>
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      (a.tags || []).some(t => t.toLowerCase().includes(q))
    );
  }
};
