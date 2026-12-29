# NHK 緊急地震速報（ext-nhk-eew）交接说明

> 交接时间：2026-12-29（Asia/Shanghai）
> 前一位操作者：DeepSeek Harness
> 用户已明确要求：**停止继续制作这个插件**，由下一位 AI 接手。除非用户重新明确要求，不要继续改代码或发布。

## 0. 一句话状态

- 插件市场线上：**2.0.0**，commit `fa3f633466f0d12816e8e5e1f33c6746b6192e91`（`edano-design/Trail-Workshop-Plugins`，main）。
- 同一插件 `ext-nhk-eew` 的 `index.json` 里还有 **1.0.0**（旧版，用于版本管理和回滚）。这是仓库正常做法，不是多出一个插件条目。
- 本地已生成并实测过一个 **2.0.1**（配置改为右侧面板原生字段），但**没有发布成功**：最后两次发布工具调用在 auto-review 阶段中断，远端 main 仍是 `fa3f633`。
- 用户对 2.0.0 的自定义编辑器（要先授权才出现、右侧栏只有 280px 高、下面还露着 rules JSON 输入框）非常不满；对 2.0.1 的原生字段也评价“很丑”。用户最后的要求是“**把第一版的逻辑放进右边栏**”，紧接着叫停本插件并要求留下这份交接 MD。

## 1. 用户的硬性要求与禁线

1. 升级现有插件 `ext-nhk-eew`（不是另起新插件），仍发布到 `Trail-Workshop-Plugins` 市场。
2. **绝不修改 Trail-Workshop 主程序**。用户使用的主程序是 `C:\Users\admin\Desktop\Trail Workshop.html`（0.10.2，约 3.31 MB）。
3. 用 API 2/3 自绘组件，外观要像电视上真实的 NHK 紧急地震速报：
   - 白边卡片、橙红渐变标题带「緊急地震速報（気象庁）」、宝蓝底、黄字标题「○○で地震　強い揺れに警戒」、白色都道府县名（去 都/府/県 后缀，北海道保留）。
   - 左侧分县地图必须做：警报地区亮黄、其他灰、震源红 ×。
   - 台标可以不做（用户已同意）；没有 NHK 音源。
4. 卡片出现在**答题区**，不是铺满整个画面；**点击立即消失，或约 7 秒自动消失**。
5. 按**日期**选气象厅官方《緊急地震速報（警報）発表状況》的事例（不按关键词）；某题固定一条，或设起止日期范围随机。取消报不纳入；不自建资料库（使用官方发表事例的内嵌快照）。
6. 版本管理：更新挂在同一个 `id` 下；旧版本不要删，市场卡片显示最高版本。
7. 用户明确想要“第一版的配置逻辑在右边栏直接可用”，而不是需要授权的自定义编辑器、也不是丑陋的原生文本字段。

## 2. 市场线上状态（交接时已核对）

仓库：https://github.com/edano-design/Trail-Workshop-Plugins

- main HEAD：`fa3f633466f0d12816e8e5e1f33c6746b6192e91`
  - message：「发布 NHK 緊急地震速報 2.0.0：API 2 自绘组件，答题区内约 7 秒速报（分县地图、点击消失）」
  - 其父提交：`f70f522cb429c5f3c9bbbec50404df93281db7c1`（1.0.0）
- `index.json` 中 `ext-nhk-eew`：
  - 2.0.0 → `packages/NHKEew-2.0.0.twplugin`，188,983 字节，SHA-256 `c3cf9ca0f9cfc2c77391b34693dd39f471fd706cedde57f2e8c898390edf7603`
  - 1.0.0 → `packages/NHKEew-1.0.0.twplugin`，SHA-256 `24750963bbe095c41d0acf3b9de51ba8b5a180d7f00223660ab56408cd3b6b1f`
  - caption（2.0.0）：「进入题目时，在答题区域重现 NHK 紧急地震速报：蓝底黄字、分县地图、警报地区和震源 ×。约7秒或点击即消失；可在编辑器里按日期选一条固定播，或设日期范围随机播。」
- 远端 `packages/NHKEew-2.0.0.twplugin` 与本地字节一致，已验证。
- 线上**没有** 2.0.1；README 的维护规则也写明“使用新文件名，保留已发布版本；运行 `python3 index.py` 重建索引”。

### 2.1 线上 2.0.0 的构成

- manifest：`api: 2`，`minWorkshop: "0.10.1"`，`id: "ext-nhk-eew"`，`version: "2.0.0"`，`name: "NHK 緊急地震速報"`，`stages: ["question"]`，`capabilities: []`。
- `component: { x: 0, y: 51.2, width: 4096, height: 190, fields: [{ id: "rules", label: "入场规则（由下方编辑器设置）", kind: "text", default: "[]" }], game, editor }`
  - `game` 长度 123,087 字符；`editor` 长度 32,398 字符。
- 配置数据（`rules`）：JSON 数组，例如
  - `[{"slot":1,"mode":"fixed","event":"2008/06/20080614084350"}]`
  - `[{"slot":1,"mode":"random","from":"2008-06-14","to":"2008-06-14"}]`
  - 同 slot 后一条替换前一条。
- 自定义编辑器：只有点右侧面板「允许本次运行」→ 弹窗「允许」后才挂载；编辑器读写 `rules` 字段（`TW.send('set', {id:'rules', value: JSON.stringify(list)})`）。
- **已知问题/风险**：
  - 字段标签写「由下方编辑器设置」有误导：没有授权时下方只有原生 JSON 输入框；编辑器实际上在字段上方，而且只有授权后才出现。
  - 编辑器槽固定 `height:280px`，右侧栏宽约 370px，内容被挤到只露上半截。
  - 授权后编辑器能挂载并渲染（已在桌面 0.10.2 用 `test-editor-mount2.mjs` 验证）；但“点选事件 → TW.send 写回 → 宿主 params 更新 → 重新打开面板仍保留”这条**写回链路未在宿主里完整点过**，只有渲染和挂载被验证。
  - 用户不接受“配置前先授权”这个流程，也认为整体不好用。

### 2.2 1.0.0（仍保留）

- API 1 `ui.broadcast` + `source:"jma-eew-history"`，纯文字播报，没有地图，宿主数据源只开放文字。
- 配置是宿主原生 UI（固定一条或日期范围随机），所以配置体验用户是认可的（用户原话：“第一版也不错啊”）。用户要的是把这种“右栏直接配置”的体验给 v2，而不是 2.0.0 的自定义编辑器授权流程。
- API 1 路线无法画自定义地图/卡片；这是 2.0.0 改用 API 2 的原因。

## 3. 未发布的 2.0.1（本地）

工作区：`D:\AI\DeepSeekHarness\TW插件工作区`

- 包：`NHKEew-2.0.1.twplugin`（本地副本在 `Trail-Workshop-Plugins\packages\NHKEew-2.0.1.twplugin`）
  - 142,054 字节；SHA-256 `fad2c342614f27e695189182a7cf59f9f92e46f26616d4c5f86b1a96ab0227c8`
  - `game` 长度 124,314 字符；**没有 `editor` 属性**。
- 配置改为右侧面板原生字段（立即可见，无需授权，没有 JSON 输入框）：
  - `slot` number，默认 1：「题号：播在第几题（从 1 开始）」
  - `random` boolean，默认 false：「随机抽取：不勾=固定一条；勾选=在下面的日期范围随机」
  - `fixed` text，默认 `"2008-06-14 08:43"`：「固定一条：YYYY-MM-DD HH:MM（如 2011-03-11 14:46；HH:MM 省略=当天最早）」
  - `range` text，默认 `"2008-06-14~2008-06-14"`：「随机日期范围：YYYY-MM-DD~YYYY-MM-DD（首尾都含，如 2011-03-01~2011-03-31）」
  - 游戏脚本读取 `v.params.slot/random/fixed/range`；`range` 接受 `~`、`～`、`〜`；`fixed` 的 HH:MM 不存在时不会显示。
  - 机制是“只配置一个题号的一条规则”；原 2.0.0 自定义编辑器支持的多题多规则在 2.0.1 原生字段方案里没有保留。
- 构建：`node build-nhk-eew-v2.mjs`（版本已是 2.0.1；输出到工作区和 `Trail-Workshop-Plugins\packages`）。
- 已在桌面 0.10.2 实测：
  - 导入 `test-project-eew-v2-101.json` → Enter → 预览；插件面板打开后 4 个字段直接可见，没有 `.component-editor`、没有 iframe，无需先授权即可改配置。
  - 预览里仍有 API 2 必需的脚本授权弹窗 `NHK 緊急地震速報 · 2.0.1 / 允许本次运行隔离脚本？`。
  - 固定模式 `2008-06-14 08:43` 正常出 2008 年岩手県内陸南部画面；随机模式 `2008-06-14~2008-06-14` 抽到同日另一条事件，确认随机生效。
  - 卡片位置、点击消失、7 秒自动隐藏均再次通过（见第 5 节）。
  - 截图：`shot-101-fields.png`（字段）、`shot-101-main.png`（播放画面）。
- 用户对 2.0.1 的评价：原生字段“很丑”，随后叫停本插件。不要擅自把它当成“已发布”或“已解决”。

## 4. 宿主 0.10.2 的关键限制（踩坑记录）

1. **自定义编辑器必须授权才出现**。桌面 HTML 中（模块 `componentFrame` 附近）实际代码是：
   `(ok && p.component.editor ? '<div class="component-editor" style="height:280px"></div>' : '') + fields`
   `ok` 来自 `authorized(p)`；授权按钮「允许本次运行」→ 弹窗（用户看到的“隔离脚本 · 2.0.0 / 仅绘制 / 仅运行信任的代码…”）→ 点「允许」。
   插件内部无法让自定义编辑器在授权前出现；除非修改 Trail-Workshop 主程序（用户禁止）。
2. **原生字段始终渲染**，所以“打开面板马上能配置”只能用原生 `fields`。字段 `kind` 只支持 `text / number / boolean / color`，label ≤ 60 字符；没有日期控件、下拉或列表。字段值经 `v.params` 传给游戏。
3. **授权弹窗里显示「仅绘制」是正常的**：`capabilities: []` 时宿主用这段文字。它不表示功能不完整。
4. **市场缓存**：插件市场请求 `https://raw.githubusercontent.com/edano-design/Trail-Workshop-Plugins/main/index.json`，带 `Cache-Control: max-age=300`。推送后最多可能有约 5 分钟旧索引；让用户点市场页的「刷新市场」。本地已验证 raw 最终返回新版本。
5. **版本保留**：市场卡片显示 `versions[0]`（最新）；旧版本放在同一个 `versions` 数组里用于回滚。`index.py` 会扫描 `packages/*.twplugin` 重建索引。用户问过“为什么留 1.0.0”，这是正常版本管理，不是多出插件。
6. **宿主自动在组件右上角加 ×**，无法从组件内去掉；点击会停用该次运行。组件隐藏时 × 仍在。游戏脚本不要用 `TW.send('close')`，否则宿主会在本 scene 永久关闭组件（本插件只做自动/点击隐藏）。
7. **布局测量必须在授权后**：
   - 0.10.1：授权后游戏内容约 1375×1197（在 1440×1000 窗口）；`.inner_window_question` top=613；h3 629..801；form top=814。
   - 桌面 0.10.2：授权后内容约 1375×1224；`.inner_window_question` [262,613,852,582]；h3 [279,643,818,172]；form [279,828,818,103]。
   - 当前 `y:51.2`（视口百分比）→ aside top 612.9 / 626.7，190px 卡片正好落在答题框内、覆盖题干、不挡选项；1440 宽时卡片 `[378,0,620,190]`（组件 iframe 内坐标）。
   - 授权前布局完全不同，之前用授权前数据会得到错误位置。`width:4096` 让 iframe 占满游戏宽度；卡片内部 `left:50%` 居中，与答题框水平居中一致。
8. API 2 脚本首次运行仍需授权，这是隔离机制；v1（API 1）不需要，所以如果用户连“播放授权”也不接受，API 2 方案无法满足，需要回到 API 1 或由宿主作者修改机制。

## 5. 数据、画面与测试环境

### 5.1 数据与素材（都在工作区）

- `nhk-eew-events.json`（32,124 B）：137 条紧凑事件，字段 `{i,d,t,e,m,x,h,r,p}`（官方 eventId、日期、时刻、震源、M、最大震度、官方 headline、规范化都道府县数组、震源经纬度），按日期时刻排序。年份分布：2008×9、2009×2、2010×5、2011×97、2012×16、2013×8。排除 2 条取消报：`2013/08/20130808165608`、`2009/08/20090825063712`。最多 16 个都道府县。北海道子区域→北海道；三宅島/神津島/新島/伊豆大島→東京都。
- `nhk-eew-snapshots-2008-2013.json`（567,705 B）：从气象厅官方列表取回的 137 条快照。官方页面：https://www.data.jma.go.jp/svd/eew/data/nc/pub_hist/index.html 。取数脚本：`fetch-all-snapshots.mjs`、`jma-sources-test.mjs`（从 Trail-Workshop `src/sources.js` 复制的 JMA 适配器）；`build-events-data.cjs`。
- `nhk-eew-map.json`（90,761 B）：47 都道府县简化 SVG path + bbox。来源 `jp-prefs-raw.json`（Geolonia `https://cdn.geolonia.com/japanese-admins/prefectures.json`，基于国土交通省「国土数値情報 行政区域データ」加工）。简化：RDP eps 0.006 度、面积>0.004 度²、仅外环；投影 `x=(lon-122)*0.82*100`、`y=(46-lat)*100`、取整。**地图数据 attribution 还没写进 README/文档，接手的 AI 应补。**
- 真实 NHK 参考截图（仅研究，不随包分发）：`ref-nhk-c.jpg` 等，来源 2018-06-19 Hatena「岩清水日記」大阪北部地震文章；`ref-nhk-eew-zoom.png` 为放大参考。没有打包台标/音源。
- 可视规格（源码 `nhk-eew-game.js` 为准）：
  - 卡片 620×190，白边 2px，背景 `#0e68fb`；标题带高 42、渐变 `#ff8d8e→#ff6e67→#fb4e42`，文字 26px 900；标题 22px 黄 `#ffe76a`；都道府县白 `#eff8ff`、900 字重、按数量 28/24/20px，5 列（>10 个用 6 列）。
  - 地图区 168×186，背景 `#2f50c7`；警报地区 `#ffda37`、其他 `#b9c0d2`；红 × `#ff2e43`；viewBox 按警报地 bbox + 震源自动取景。
  - Era：`<=2010-08-19` 直接主画面；`<=2011-03-10` 和之后先闪 1.3 秒顶部红条「緊急地震速報」再主画面；总计 `TOTAL=7000`ms 自动 `hide()`。点击整个 layer 或 Esc 立即隐藏。不调用 `TW.send('close')`。
- 旧版资料：`NhKEew-1.0.0.twplugin`、`build-nhk-eew.mjs` 等仍在工作区（未动主程序）。

### 5.2 测试环境与脚本

- 浏览器：Chrome `C:/Program Files/Google/Chrome/Application/chrome.exe`；Playwright-core 在 `C:/Users/admin/AppData/Local/Temp/pw-core-test/node_modules/playwright-core/index.mjs`（ESM import）。
- 权威应用文件：`C:/Users/admin/Desktop/Trail Workshop.html`（0.10.2，3,307,949 B）。另有 `C:/Users/admin/Downloads/Trail-Workshop-0.10.1.html` 老版备用。
- 官方 0.10.2 JPA 项目：`Japan-Power-Adrift-0.10.2.json`（526,104 B）。
- 当前有效测试脚本：
  - `harness-101.mjs`：2.0.1 原生字段版的固定/随机播放测试（含授权、位置、点击、7 秒）。
  - `check-fields-101.mjs`：验证插件面板无需授权即显示 4 个字段。
  - `harness-102.mjs`：2.0.0 自定义编辑器版的播放/点击/7 秒测试。
  - `test-editor-mount2.mjs`：验证授权后自定义编辑器能挂载；确认自定义弹窗在 `#studio-dialog`，需点其中的「允许」按钮（不是原生 confirm）。
  - `test-project-eew-v2-101.json` / `test-project-eew-v2-101-random.json`：2.0.1 测试用项目（内嵌 manifest）。
  - 其它 `explore-panel.mjs`、`check-market-ui.mjs`、`probe-102*.mjs` 是探索脚本，不能当作回归测试。
- 桌面 0.10.2 测试流程：
  1. `page.goto('file:///C:/Users/admin/Desktop/Trail%20Workshop.html')`；
  2. `page.setInputFiles('#project-file', projectJson)`；
  3. 用 `page.evaluate` 找可见 `<button>` 文本为 `Enter` 的按钮并点击；
  4. `#preview-mode` 点击；
  5. 在 `page.frames()` 中找含 `.inner_window_question` 的 frame（游戏 frame）；
  6. 点含「运行 NHK 緊急地震速報」的按钮；`page.on('dialog', d => d.accept())`；
  7. 等约 1.75s，找含 `#eew-layer` 的 frame 检查 `hidden`、`data-phase`、`innerText`、卡片 rect；用游戏 frame 的 `.inner_window_question` 和 `aside[style*="z-index"]` 的 rect 对比位置。
- 插件面板流程（0.10.2）：
  - 进项目后点 `#switch-plugins`；
  - 点 `#plugin-panel [data-pl="open"]`（文本 NHK 緊急地震速報）；
  - 授权前：字段 `[data-param]` 已可见；`[data-pl="grant"]` 按钮文本「允许本次运行」；
  - 点 `[data-pl="grant"]` 后出现 `#studio-dialog`，需点击其中可见的「允许」按钮；之后按钮变「停止本次运行」，`.component-editor` 与 iframe 才出现（自定义编辑器版）。
- 发布脚本 `publish-github-v2.mjs`：
  - 从 `git credential fill`（host=github.com）拿令牌到环境变量 `GH_TOKEN`（不落盘），用 GitHub Git Data API 一次原子提交：blob → tree（基于 main 当前 tree）→ commit → PATCH ref。
  - 用法：`node publish-github-v2.mjs NHKEew-2.0.1.twplugin`。
  - **注意**：本次最后两次执行该命令时，工具调用在 auto-review 阶段就中止（`Auto review of tool "pwsh" failed ... ABORTED`），脚本本身可能没运行；因此 2.0.1 没上去。可以改用 GitHub MCP 工具或本机 git push（git 凭据可用；网络偶尔重置）。不要重复盲推，先查远端 main/index。
  - 校验：用 GitHub contents API 解码后算 SHA-256，核对 `index.json` 的 version/file/sha256 与包内 `id/version`。
- `tw-plugins-publish-v2` 这个目录的 clone 失败后不存在；本机已有的 `Trail-Workshop-Plugins` 副本有旧未提交改动（行尾等），不要直接 `git add .` 推；发布最好从远端当前 index 生成新索引。

## 6. 用户不满点与教训（接手前必读）

1. v1 被骂“不是 NHK 样式、没有地图”；v2 2.0.0 做出来了地图和画面，但配置体验被骂得比 v1 还差。
2. 2.0.0 发布前**没有在宿主里验证自定义编辑器的完整交互**；发布后才在桌面 0.10.2 里发现它只在授权后出现、且被 280px 窄栏挤住。发布前不要凭“按指南写了”就宣称可用。
3. 字段标签「由下方编辑器设置」与实际布局相反（编辑器在字段上方且需授权），直接导致用户以为下方输入框就是编辑器。用户看到的右侧面板：授权按钮 + 「入场规则（由下方编辑器设置）」+ rules JSON 输入框。
4. 不要和用户在 UI 审美上反复试错；用户要“第一版的逻辑放进右边栏”，应先明确他具体指 v1 的哪种控件（日期选择、事件列表、固定/随机二选一）、可接受什么宿主限制，再动手。
5. 说明版本管理时，要主动讲清楚：同一 `ext-nhk-eew` 条目、`versions` 数组、市场卡只显示最新版、旧版保留；不要在用户质疑“为什么留 1.0.0”时直接删旧版本。
6. 市场更新有最多 5 分钟 raw 缓存，推送后要提醒「刷新市场」，并实际核对 raw 返回。
7. 用户的禁用词/情绪很重；回复要短、先给结果和验证，不要长篇技术辩解。最新状态是用户叫停并要求交接，不要继续推销方案。

## 7. 给接手 AI 的建议（等用户重新开口后再做）

1. 先读本文件和插件写作指南 `C:/Users/admin/Downloads/Trail-Workshop-Plugin-Guide (1).md`（0.10.2），以及桌面 HTML/对应版本宿主源码中 `componentFrame` / `authorized` 的实现。
2. 不要擅自继续 2.0.1 或发布。用户已叫停；若要恢复，先让用户明确要的右栏是什么样子。
3. 若用户坚持“第一版逻辑放右栏、不授权、不用难看文本框”，需要向用户说明客观限制：**不改宿主主程序的话**，API 2 自定义编辑器一定在授权后才出现；能立刻显示的只有 `text/number/boolean/color` 原生字段，做不出 v1 那样的日期选择/事件列表。可选的合法方向：
   - 请用户允许主程序作者/用户本人更新 Trail-Workshop（新增“API 2 编辑器免授权展示”或日期字段/更丰富字段类型），这需要用户明确解除“不改主程序”的禁线；
   - 回到 API 1（原生配置体验好）但放弃自绘地图；或 API 1 `records` 自建图片记录（用户之前拒绝“自建资料库”）；
   - 在 API 2 下继续改原生字段的标签/布局（2.0.1 已做，用户嫌丑；改进空间有限）；
   - 保留 2.0.0 的授权后编辑器，并把它改得紧凑、修标签（用户已明确不接受授权流程）。
4. 若恢复 2.0.0 编辑器路线，必须补测：点事件/删除/清空/随机范围 → `TW.send('set')` 后宿主字段值与项目数据确实更新 → 关闭再打开面板后仍在 → 预览中使用该规则。若升级到 2.0.1，需要处理已安装 2.0.0 用户的项目迁移（字段 id 从 `rules` 变为 `slot/random/fixed/range`，旧值可能保留但不再使用；要先决定迁移策略）。
5. 地图数据 attribution（Geolonia / 国土数値情報）应补进仓库 README 或插件说明。
6. 发布前先在用户实际使用的 `C:\Users\admin\Desktop\Trail Workshop.html` 上测，不要只测 0.10.1；检查远端 index 与 raw 缓存；保持 1.0.0 不动，新版本用新文件名。

## 8. 关键路径/URL 速查

- 市场索引（raw）：https://raw.githubusercontent.com/edano-design/Trail-Workshop-Plugins/main/index.json
- 仓库：https://github.com/edano-design/Trail-Workshop-Plugins
- 包：https://github.com/edano-design/Trail-Workshop-Plugins/blob/main/packages/NHKEew-2.0.0.twplugin
- 工作区：`D:\AI\DeepSeekHarness\TW插件工作区`
- 生成脚本：`node build-nhk-eew-v2.mjs`（会覆盖工作区与 `Trail-Workshop-Plugins\packages` 对应版本包；不会自动更新 index）
- 插件 id：`ext-nhk-eew`；当前线上最新 `2.0.0`；本地未发布 `2.0.1`。

— 交接结束 —
