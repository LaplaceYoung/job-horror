# job-horror

一个伪装成招聘网站的静态网页恐怖游戏，以及可复用的「普通网站伪装恐怖游戏」模板。

- 在线游玩：<https://laplaceyoung.github.io/job-horror/>
- 模板示例：<https://laplaceyoung.github.io/job-horror/template/>
- 模板目录：[`template/`](template/)
- Agent 制作规范：[`template/AGENTS.md`](template/AGENTS.md)
- 机器可读模板清单：[`template/craft.json`](template/craft.json)

## 用模板制作新恐怖游戏

把下面这段话和目标网站链接交给 Agent：

```text
请使用 https://github.com/LaplaceYoung/job-horror/tree/main/template 作为模板，
分析并复刻这个普通网站的界面结构与交互密度：<目标网站链接>
不要复制目标站的商标、版权素材或专有代码；用原创品牌、文案和资产做高仿真原创复刻。
制作一个五阶段渐进式网页恐怖游戏，并部署为公开静态网站。
```

模板包含五阶段状态机、程序化音效、假客服、照片变体、全站腐化、伪系统提示、手电筒伪 VR、跳吓、叙事结局和 `?from=` 链式传播机制。

## 本地运行

```bash
python3 -m http.server 4173
# 游戏本体: http://localhost:4173/
# 模板示例: http://localhost:4173/template/
```
