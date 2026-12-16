# 附录 A：Chinese History Atlas 数据集成规范

## A.1 数据来源

上游项目：

https://github.com/zinging/chinese-history-atlas

项目名称：Chinese History Atlas / 中华历史图谱

许可证：仓库说明标注 MIT，具体文件及第三方资源需要单独检查许可。

集成目标：

复用原项目的历史知识数据，构建《帝王纪》独立的历史数据层。

原则：

1. 不直接修改上游原始数据。
2. 不直接依赖上游项目的 UI。
3. 不将上游页面作为 iframe 嵌入。
4. 保留原始数据的 ID、来源和关联关系。
5. 建立独立的数据适配层。
6. 允许未来升级上游数据。
7. 允许补充《帝王纪》自己的数据。
8. 所有历史信息必须保留来源和可信度信息。

## A.2 数据集成前置任务

Codex 首先需要检查上游项目的实际数据。

建议在项目中建立：

```text
data/
├── upstream/
│   └── chinese-history-atlas/
│       ├── original/
│       ├── README.md
│       ├── VERSION.md
│       └── LICENSE
│
├── normalized/
│   ├── dynasties.json
│   ├── regimes.json
│   ├── emperors.json
│   ├── biographies.json
│   ├── events.json
│   ├── places.json
│   ├── routes.json
│   ├── cases.json
│   ├── boundaries/
│   └── sources.json
│
└── assets/
    ├── portraits/
    ├── backgrounds/
    └── characters/
```

Codex 必须先完成：

1. 检查上游仓库目录。
2. 检查所有 JSON 数据结构。
3. 检查上游 Schema。
4. 检查人物 ID 和事件 ID。
5. 检查人物与事件的关联关系。
6. 检查图片、地图和路线资源。
7. 检查各类资源的许可证。
8. 统计实际数据数量。
9. 输出数据资产盘点报告。

不得只根据 README 中的数据规模创建虚拟数据。

## A.3 数据适配层

建立统一数据适配模块：

```text
src/
└── adapters/
    ├── emperorAdapter.ts
    ├── biographyAdapter.ts
    ├── eventAdapter.ts
    ├── placeAdapter.ts
    ├── routeAdapter.ts
    ├── caseAdapter.ts
    └── boundaryAdapter.ts
```

每个 Adapter 负责将上游数据转换为《帝王纪》的统一格式。

禁止 UI 组件直接读取上游原始 JSON。

## A.4 统一数据结构

### Emperor

```typescript
interface Emperor {
  id: string;
  sourceId: string;

  name: string;
  title: string;

  dynastyId?: string;
  regimeId?: string;

  birthYear?: number;
  deathYear?: number;

  reignStart?: number;
  reignEnd?: number;

  portrait?: string;
  characterAssetId?: string;

  biographyIds: string[];
  eventIds: string[];
  caseIds: string[];

  sources: string[];

  confidence: "confirmed" | "approximate" | "disputed";
}
```

### BiographyTimeline

```typescript
interface BiographyTimeline {
  id: string;
  sourceId: string;

  emperorId: string;

  year: number;
  endYear?: number;

  title: string;
  description: string;

  category: string;

  placeIds?: string[];
  eventIds?: string[];

  importance: number;

  sourceIds: string[];
}
```

### HistoricalEvent

```typescript
interface HistoricalEvent {
  id: string;
  sourceId: string;

  title: string;

  year: number;
  endYear?: number;

  description: string;

  category: string;

  emperorIds: string[];
  placeIds: string[];
  routeIds: string[];

  sourceIds: string[];
}
```

### HistoricalPlace

```typescript
interface HistoricalPlace {
  id: string;
  sourceId: string;

  historicalName: string;
  modernName?: string;

  latitude?: number;
  longitude?: number;

  description?: string;

  sourceIds: string[];
}
```

### HistoricalRoute

```typescript
interface HistoricalRoute {
  id: string;
  sourceId: string;

  title: string;

  startYear?: number;
  endYear?: number;

  startPlaceId?: string;
  endPlaceId?: string;

  coordinates: [number, number][];

  relatedEventIds: string[];
  relatedEmperorIds: string[];

  sourceIds: string[];
}
```

### HistoricalCase

```typescript
interface HistoricalCase {
  id: string;
  sourceId: string;

  title: string;

  year?: number;

  description: string;

  relatedEmperorIds: string[];
  relatedEventIds: string[];

  clues: string[];
  interpretations: string[];

  sourceIds: string[];
}
```

上述结构为目标数据模型，实际转换时必须根据上游 Schema 映射。不能假设所有字段都存在，缺失字段允许为空。

## A.5 历史时间规则

统一使用整数年份：

- 公元前 221 年：-221。
- 公元前 1 年：-1。
- 公元 1 年：1。
- 不存在公元 0 年。

上游如果使用其他年份表示方式，必须通过统一转换函数处理。

对约略年份、时间范围和争议年份，必须保留原始表达与不确定性标识。

## A.6 生平时间线与人物动画的关联

930 条生平时间线是帝王行走动画的重要数据基础。

将生平时间线分成以下类别：

- 出生。
- 成长。
- 即位。
- 政治活动。
- 军事活动。
- 文化活动。
- 重大转折。
- 退位。
- 去世。

不同类别使用不同动画表现。

但必须遵守：

人物的时间位置由年份决定，而不是由事件顺序决定。

只有具备可靠地理位置的事件才能关联地图坐标。

不得因为一条生平事件发生在某年，就推测人物当时的具体所在地。

## A.7 历史事件与卷轴联动

213 个舆图事件应支持以下能力：

1. 根据当前年份筛选。
2. 显示在历史卷轴上。
3. 显示在历史事件列表中。
4. 在地图上定位。
5. 关联相关帝王。
6. 关联相关历史地点。
7. 关联历史路线。

事件在卷轴上的展示应采用重要程度分级。

普通事件使用小型标记。

重大事件使用醒目的历史印记和说明卡片。

避免所有事件同时出现导致卷轴拥挤。

## A.8 历史路线集成

57 条行军航海路线接入历史地图模块。

需要支持：

- 路线起点和终点。
- 路线经过的地点。
- 路线所属时间。
- 相关帝王。
- 相关历史事件。
- 路线动画。
- 路线详情。

地图路线必须使用原始路线数据，不得为了视觉效果随意修改路线地理位置。

## A.9 疑案数据集成

52 件疑案接入历史疑案模块。

支持：

- 按朝代筛选。
- 按帝王筛选。
- 按时间筛选。
- 按事件关联。
- 展示历史背景。
- 展示史料线索。
- 展示不同解释。
- 展示出处。

不得将尚有争议的历史问题包装成唯一正确答案。

## A.10 数据来源和版权

MIT 许可证不能自动代表仓库中的所有第三方素材都可以不受限制地使用。

Codex 必须：

1. 检查仓库根目录 LICENSE。
2. 检查图片及第三方素材许可。
3. 检查地图瓦片来源及许可。
4. 保留必要的版权声明。
5. 保留数据来源信息。
6. 对无法确认许可的素材暂不直接复制使用。

对于上游 AI 生成的帝王画像，应明确标注为艺术化示意图，不得作为历史真实肖像。

## A.11 数据校验

增加自动校验脚本：

```bash
npm run data:validate
npm run data:stats
```

至少检查：

- 皇帝 ID 唯一性。
- 事件 ID 唯一性。
- 朝代关联有效性。
- 政权关联有效性。
- 时间范围合法性。
- 人物与事件关联有效性。
- 路线坐标合法性。
- 史料引用完整性。
- 图片资源是否存在。
- 是否存在重复记录。

输出数据统计报告。

## A.12 上游数据升级

保留上游版本号和同步日期。

每次升级时：

1. 获取新的上游数据。
2. 对比文件变化。
3. 对比新增和删除的记录。
4. 对比字段结构变化。
5. 检查 ID 变化。
6. 运行数据校验。
7. 生成升级报告。

不得直接覆盖已经由《帝王纪》人工修订的本地数据。

## A.13 最终目标

通过上游历史数据，形成完整的《帝王纪》知识体系：

帝王 → 生平 → 历史事件 → 地点 → 路线 → 疑案 → 史料。

所有模块共享统一的时间、人物和地点关系。

历史长卷是核心入口，历史地图是空间探索入口，帝王档案是知识详情入口。
