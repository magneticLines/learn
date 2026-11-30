---
name: ccc-design-lesson
description: 上一节 CCC 设计课并沉淀笔记时使用。用户说"我现在应该学什么""上 CCC 设计课""继续设计课""下一课""接着上次的讲""ccc 的设计课"时触发；用户只说"下一课该学什么"而没点名模块、但当前项目是 java_learn 时也适用。本 skill 负责:从路线图找出下一个未开课节点 → 用实测校正路线图锚点 → 在 CCC 后端仓库挖源码与设计文档 → 按"做什么/怎么做/用的技术"三段式当小白讲透 → 走五步循环(看设计→答为什么→讲解验证→取舍→沉淀) → 产出五段式 HTML 笔记并同步路线图链接。不适用于:CCC 的日常开发任务(改代码/修 bug/提 PR)、其他学习模块(react、英语、Docker 等)的笔记。
compatibility: Cursor；Windows PowerShell 5.1；需要 python、rg、agent-browser。笔记用本地 http 打开，不要用 file://。
---

# CCC 设计课 —— 上课与沉淀笔记

把 CCC 这个真实的多租户配置平台当教材,练"设计判据"。教学目标不是背模式名字,是建立**面对具体代码能判断该不该这么设计**的能力。

## 何时用 / 不用

**用**:用户要上下一节 CCC 设计课、要讲透某个已开课节点、要把讲过的内容沉淀成笔记。

**不用**:CCC 的实际开发任务;其他学习模块(它们有各自的路线图,流程类似但锚点和铁律不同)。

## 执行环境（Cursor）

当前就是 Cursor,Shell 是 **Windows PowerShell 5.1**。

- 读文件用 Read,搜代码用下面的 `rg`。PowerShell 里没有 bash、`grep`、`awk`、`wc`,也没有 `&&`。命令一条一条跑。
- 写笔记用 Write,把完整 HTML 一次写进去。不要用 Shell 重定向或 here-string 拼文件。
- 浏览器验收用 `agent-browser`。不要开 `file://`,也不要往项目根丢截图。

## 两条贯穿铁律

**铁律一:全程当技术小白讲。** 不预设用户懂任何术语——包括"事务""代理""ORM""切面""幂等"这种看起来人人都懂的。每个术语首次出现时现场定义 + 生活类比,由浅入深。这条适用于**每一段、每一个模块**,不是只在"前置知识"那一节做一次就完事。

**铁律二:代码是证据,不是主体。** 设计课练的是判据,不是读源码。三段各有各的本质:

| 段 | 它本质是什么 | 代码的角色 |
|---|---|---|
| 做什么 | **业务问题**。换语言、换平台、甚至改用人手记账,这个问题照样存在 | **不出现** |
| 怎么做 | **设计问题**。代码只是众多实现方式里的一种 | 一行佐证,不是论据主体 |
| 用的技术 | **技术本身的原理与取舍** | CCC 只是"某个用它的例子",一笔带过 |

**自检**:如果某一段删掉所有代码就读不懂了,说明写反了——那是在导读源码,不是在讲设计。

## 关键路径

| 用途 | 路径 |
|---|---|
| 路线图 | `D:\workSpace\shea\learn\java_learn\25-CCC设计课\ccc-design-roadmap.html` |
| 笔记目录 | `D:\workSpace\shea\learn\java_learn\25-CCC设计课\notes\` |
| 笔记模板 | 同目录 `_template.html`(五段式空壳 + 基础 CSS) |
| CCC 后端源码 | `D:\workSpace\ccc\ccc-backend\` |
| **设计文档金矿** | `D:\workSpace\ccc\ccc-backend\docs\superpowers\specs\` |
| 笔记静态检查 | `scripts/check-note.py`(相对本 skill 根目录) |

## 六步流程

### 第 1 步:定位下一课

读路线图,找**第一个还是 `<span class="leaf">` 的节点**(灰色 = 未开课;`<a class="leaf">` = 已开课)。把节点名、一句话说明、锚点行都摘出来。

### 第 2 步:实测校正锚点(不可跳过)

**路线图的锚点是写路线图时的猜测,会过时、会写错。开课前必须逐个用 rg 验证。**

已发生过两次:
- 05 课锚点写"41 个 global_reference CSV",实测 **74** 个
- 07 课锚点写 `Javers`,实测**全仓零命中**——javers 曾是设计的一部分,2026-09 被整个移除;同一行的 `webhook` 也不属于该课(它是被传播的配置数据,不是传播机制)

在 `D:\workSpace\ccc\ccc-backend` 下跑,不要改这两条(必须排除 `build`,否则命中生成代码):

```powershell
rg -n --glob "*.java" --glob "!**/build/**" "关键词" .
rg -n --glob "pom.xml" --glob "*.gradle*" --glob "!**/build/**" "依赖名" .
```

要一个总数时:

```powershell
(rg --glob "*.java" --glob "!**/build/**" "关键词" . | Measure-Object -Line).Lines
```

**发现偏差的处理方式**:不是悄悄改掉,而是**在笔记开头和路线图锚点里都写明"原写 X,已按实测更正为 Y"**——这本身是教学内容(设计会演化,文档会滞后)。

### 第 3 步:挖源码与设计文档

**先挖 `docs/superpowers/specs/`,它比源码更值钱。** 文件名格式 `YYYY-MM-DD-主题.md`。一份新 spec 常在开头写 `Supersedes`(取代)/`Retires`(作废)指明它推翻了哪几份旧文档——**顺着这条线找到被推翻的旧方案,那段演化史是全课最有价值的部分**:真实的设计是被现实打出来的,不是想出来的。

这些 spec 里通常有:裁决(rulings)及其排除了什么、被否决方案的完整理由、真实事故记录、实测数字。**引用时保留英文原文 + 中文翻译**,英文是证据。

再挖源码,要拿到:
- **规模数字**(注解贴了多少处、有多少个实现类)——靠上面的 `rg` 计数,不许估
- **关键行号**——笔记里每条结论都要钉到 `文件:行号`
- **类/方法上的 javadoc**——CCC 的注释常常直接写明设计理由,是一手证据

### 第 4 步:三段式讲透

按"铁律二"的定位展开,三段各有各的写法。

#### 第一部分 · 做什么(业务问题)

**硬性要求:一个类名、一行代码、一个框架名都不许出现。**

要讲清:
- 真实世界里这是什么场景(从"某人做了某件事,然后呢"讲起)
- 有哪几拨对象在等这件事的结果、各自要什么
- 每一拨的**约束**:能不能丢、能不能重、要留多久、谁有权看
- 不满足会付出什么代价——讲具体后果,不讲"会有问题"
- 这几拨需求**为什么不能合并成一个**,本质差异在哪

**检验**:拿给一个不写代码的产品经理看,他应该能全部读懂,并且认同这些需求确实存在。

#### 第二部分 · 怎么做(设计问题)

**核心是方案矩阵,不是机制导读。** 每个设计问题按六格展开:

1. **问题是什么** —— 一句话说清待决策的点
2. **有哪些做法** —— 至少 3 种候选,**含 CCC 没选的**,每种说清思路
3. **各自的代价** —— 对比表,维度要具体(会不会漏记、能不能查出错、加一种类型要改几处、失败了谁会知道、运维成本)
4. **CCC 选了哪个** —— 一句话 + 一处证据锚点
5. **为什么 / 好处是什么** —— 规避了哪些代价、换来了什么
6. **还有别的做法吗** —— 如果重来一次、或者约束变了(比如不再要求知道"谁"),会不会换一个

**候选方案不许当陪衬。** 每一个都要给出"它在什么情况下反而是更好的选择"——否则就是在给既定答案找理由,不是在讲取舍。

#### 第三部分 · 用的技术(技术本身)

讲的是**这门技术是什么、解决什么问题、有什么代价**,不是"CCC 怎么调用它"。每项按四格:

1. **它要解决的通用问题** —— 没有这门技术时人们怎么做、难在哪
2. **它的原理** —— 机制本身,配生活类比
3. **它的代价与陷阱** —— 通用的,不是 CCC 特有的
4. **同类技术的取舍** —— 还有什么别的选择、各自适合什么场景

CCC 的用法只在末尾一句带过("CCC 用的是其中的 X 方式"),不展开。

**检验**:这一部分单独拿出来,应该能当一篇独立的技术讲解读,不依赖 CCC 的上下文。

### 第 5 步:五步循环(教学铁律)

| 步 | 谁做 | 内容 |
|---|---|---|
| ① 看设计 | AI | 呈现"是什么":结构、机制链、锚点代码。**只讲是什么,不讲为什么** |
| ② 答为什么 | **用户** | 看真实理由之前先自己答。**答错才是学到的时刻** |
| ③ 讲解与验证 | AI | 概念讲透 + 对源码/spec 查证真实理由 + **主动挑出它做得不好的地方** |
| ④ 取舍 | 用户提改法 → AI 唱反调 | |
| ⑤ 沉淀 | 写笔记 | |

**② 的答案必须原样记进笔记,一字不改**——哪怕用户答的是"不知道""不动"。这是铁律:写完不许改。空白答案要补一句"错在哪",指出缺的是哪个思维工具。

③ 里挑毛病要编号(G1、G2…),每条给位置、严重程度。**推测必须标"待查证",不能当结论写。**

### 第 6 步:沉淀与同步

**笔记文件**:`notes/NN-节点名.html`,编号和路线图节点顺序一致。用 Write 写入。

五段式结构(缺一不可,顺序固定):

```
① 设计问题   ← 装"第一部分 做什么" + 决策清单 D1..Dn
② 我的预测   ← 用户原答案,一字不改 + 自评
③ 代码证据   ← 装"第二部分 怎么做" + "第三部分 用的技术" + Q&A 对照 + G1..Gn 缺陷
④ 判据       ← 可迁移判断句,写成"当…时,选…,因为…",编号 J1..Jn。这是最值钱的部分
⑤ 反对意见   ← 步骤④ 的产物;没走到就写"待写"+ 待议清单
```

**样式**:从上一篇笔记复制整个 `<style>` 块(不要用 `_template.html` 的精简版,它缺 table / analogy / rule 等样式)。

**侧边栏导航(必须有,且至少三级)**:笔记动辄 80KB 以上,没有目录读者会迷路。层级映射:

| 级 | 对应元素 | 内容 |
|---|---|---|
| L1 | `section` 的 `h2` | ① 设计问题 / ② 我的预测 / ③ 代码证据 / ④ 判据 / ⑤ 反对意见 |
| L2 | `.part` 块;该段无 `.part` 时用 `h3` | 第一部分 做什么 / 第二部分 怎么做 / 第三部分 用的技术 |
| L3 | `.dq` 里的 `.dqh`、`h3` | D1…Dn 设计问题 / T1…Tn 技术条目 / 各小节 |

目录用 JS 在运行时生成:按文档顺序遍历、自动补 id、滚动高亮、点击平滑滚动。不要手写 id。窄屏(< 1100px)收起侧边栏,只留浮动按钮。这套 CSS + JS 从上一篇整段复制。

**同步两处(项目规范,不做就是没写完)**:

1. 路线图里该节点 `<span class="leaf">节点名</span>` → `<a class="leaf" href="./notes/NN-节点名.html">节点名</a>`,并把锚点行更正为实测值
2. 上一篇笔记的 `nav-footer` 右侧由"路线图(NN 未开课)→"改为指向本篇

**校验分两层。**

一、静态。在仓库根目录跑,路径换成当篇笔记:

```powershell
python .cursor/skills/ccc-design-lesson/scripts/check-note.py "D:\workSpace\shea\learn\java_learn\25-CCC设计课\notes\NN-节点名.html"
```

`OK` 才算过。它检查 `section/div/pre/table/blockquote` 是否成对,以及 `section.s1` 里有没有类名调用、注解、`<code>`。

二、浏览器实测(侧边栏的 JS 静态查不出来)。

先在笔记目录后台起服务(Shell 的工作目录设为笔记目录,`block_until_ms` 设为 0):

```powershell
python -m http.server 8899 --bind 127.0.0.1
```

中文文件名要编码后再打开:

```powershell
python -c "import urllib.parse; print(urllib.parse.quote('NN-节点名.html'))"
```

浏览器命令在仓库根目录跑,每条单独跑。探测脚本是 `scripts/probe-toc.js`。宽屏(1400):`lv1/lv2/lv3` 都大于 0,`dead` 为 0,`btn` 为 `none`,`pad` 为 `262px`,`toc` 不是移出屏幕。窄屏(800):`btn` 不是 `none`,`toc` 为移出屏幕。滚一轮之后 `active` 至少为 1。

```powershell
agent-browser --session ccc-note set viewport 1400 900
agent-browser --session ccc-note open "http://127.0.0.1:8899/<编码后的文件名>"
agent-browser --session ccc-note eval (Get-Content -Raw -Encoding utf8 .cursor/skills/ccc-design-lesson/scripts/probe-toc.js)
agent-browser --session ccc-note set viewport 800 900
agent-browser --session ccc-note reload
agent-browser --session ccc-note eval (Get-Content -Raw -Encoding utf8 .cursor/skills/ccc-design-lesson/scripts/probe-toc.js)
agent-browser --session ccc-note set viewport 1400 900
agent-browser --session ccc-note reload
agent-browser --session ccc-note scroll down 900
agent-browser --session ccc-note eval (Get-Content -Raw -Encoding utf8 .cursor/skills/ccc-design-lesson/scripts/probe-toc.js)
```

需要截图时写到临时目录,不要写进仓库:

```powershell
agent-browser --session ccc-note screenshot "$env:TEMP\ccc-note.png"
```

**收尾**:`agent-browser --session ccc-note close`,停掉 8899 上的 python。项目根若出现截图或 `.playwright-mcp/`,删掉——项目根不在 `25-*` 的忽略范围内,留着会进 git。

**交付时给完整绝对路径**,外加 `file:///` 形式的浏览器直开链接。

## Gotchas

- **删掉所有代码,这段还读得懂吗?** 读不懂就是在导读源码。只讲 CCC 选了什么、不讲没选的,换个场景还是不会判断。
- **`25-*` 被 `.gitignore` 排除,不能提交**。项目 `main` 分支自动部署到公开的 GitHub Pages,而笔记含 CCC 内部源码路径、内部 spec 原文、真实事故、同事姓名。**绝不 `git add -f`**。要备份走本地分支或项目外的私有仓库。
- **`rg` 必须带 `--glob "!**/build/**"`**,否则命中 `build/generated/` 里的注解处理器产物,数字全错。
- **数字必须实测**。"381 处""58 个 loader""6/6 全 NULL"这类才有说服力,"大量""很多"没有。
- **spec 里的英文原文要保留**,配中文翻译。翻译会失真,英文是证据。
- **别把"能跑"当成"对"**。CCC 里最好的教学案例都是**不报错的失败**(diff 全 NULL 却无异常、`afterCommit` 里的 save 被静默丢弃)。挖这类案例优先级最高。
- **别急着走完五步**。用户可能中途要求换讲法(比如"先讲明白怎么设计的,分三部分")——照做,五步循环是骨架不是枷锁,笔记里补齐即可。
- **判据写成能迁移的句子**:"当…时,选…,因为…"。

## 产出检查清单

- [ ] `scripts/check-note.py` 输出 OK;宽屏/窄屏探测符合第 6 步
- [ ] ② 是用户原话;③ 有 G1..Gn;④ 是"当…时,选…,因为…"
- [ ] 路线图锚点已按实测改正,上一篇 nav-footer 指向本篇
- [ ] 没有 git add `25-*`;8899 和 browser session 已停;项目根没有截图
