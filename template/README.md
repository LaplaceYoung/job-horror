# Horror Site Template

一个用于制作「伪装成普通网站的网页恐怖游戏」的静态模板与 Agent 制作指南。

参考实现：[青冥直聘 / job-horror](https://laplaceyoung.github.io/job-horror/)（[源码](https://github.com/LaplaceYoung/job-horror)）。

## 这个模板适合什么

把任意高信任日常网站改编成渐进式恐怖体验，例如：

- 招聘网站 → 夜班岗位 / 永久劳动合同
- 租房网站 → 异常低价房源 / 永久租约
- 医院挂号 → 夜间门诊 / 永久病历
- 外卖商家 → 深夜订单 / 永远送不到也无法取消
- 校园失物招领 → 被认领的失主
- 二手交易平台 → 低价物品 / 上一任主人

核心技术：HTML + CSS + Vanilla JS + `localStorage` + Web Audio API + Canvas 噪点 + 2D 手电筒伪 VR。无后端依赖，可部署到任意静态托管。

## 使用方式

### 给人

1. 复制 `template/` 目录内容到新项目根目录，或让 Agent 直接引用该目录。
2. 修改 `theme.config.js`：站名、受害者、核心物件、图片、问题、结局条款。
3. 用 `css/site.css` 与 `app.js` 重画目标网站的正常 UI。
4. 替换 `assets/` 中的图片变体。
5. 本地运行：`python3 -m http.server 4173`。
6. 部署到 GitHub Pages、Cloudflare Pages、Netlify 或任意静态托管。

### 给 Agent

把下面这段连同目标网站链接交给 Agent：

```text
请使用 https://github.com/LaplaceYoung/job-horror/tree/main/template 作为模板，
分析并复刻这个普通网站的界面结构与交互密度：<目标网站链接>
不要复制目标站的商标、版权素材或专有代码；用原创品牌、文案和资产做高仿真原创复刻。
制作一个五阶段渐进式网页恐怖游戏，并部署为公开静态网站。
```

更完整的 Agent 工作规则在 [AGENTS.md](AGENTS.md)。

## 文件结构

```text
index.html              集成示例：普通便民服务站外壳
app.js                  示例路由、列表、详情、聊天、预约、结局
theme.config.js         主题配置：站名、鬼怪叙事、资产、VR、合同
css/site.css            普通网站 UI（应按目标网站重做）
css/horror.css          通用恐怖覆盖层、聊天、弹窗、VR、结局
js/horror-core.js       通用状态机和恐怖效果引擎
craft.json              给 Agent/工具读取的机器可读模板清单
js/audio.js             程序化 Web Audio 音效，无音频文件
assets/                 示例图片变体（应替换为主题资产）
examples/job-horror.md  招聘网站参考实现拆解
AGENTS.md               给未来 Agent 的完整制作规范
```

## 五阶段节奏

| 阶段 | 玩家感受 | 表现 |
|---|---|---|
| lv0 | 这是正常网站 | 完整日常 UI、搜索、列表、详情、客服 |
| lv1 | 有点怪 | 异常低价/高薪推荐、闪图、关闭按钮躲避 |
| lv2 | 我在发现线索 | 照片变体、评论失控、客服话术异常、表单提问 |
| lv3 | 网站知道我 | 全站腐化、叫玩家名字、阻止离开、伪系统提示 |
| lv4/lv5 | 我被带进去了 | 手电筒伪 VR、跳吓、永久合同、链式传播 |

## 重要原则

- 恐怖来自“第一印象足够普通”，不要一开始就做黑暗血红游戏风。
- 不复制目标网站商标、Logo、图片、专有代码或真实联系方式。
- 不使用真实殡仪馆、医院、公司、电话或地址；做**高仿真但虚构**的本地化信息。
- 真人脸需授权；推荐使用自生成或明确授权的虚构人物资产。
- 跳吓前先给玩家控制权，再突然收回控制权。
