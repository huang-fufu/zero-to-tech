# AI Chat 项目进度

> 每次做完一块，回来把对应的 `[ ]` 改成 `[x]`，并在文末更新日志里补一行。
> 最后更新：2026-12-04

---

## 一、项目信息

| 项       | 内容                                                      |
| -------- | --------------------------------------------------------- |
| 项目路径 | `D:\Two_Project\vite_project`                             |
| 启动命令 | `npm run dev` → http://localhost:5173                     |
| 构建命令 | `npm run build` → 输出到 `dist/`                          |
| 技术栈   | React 19 + Vite 8 + Tailwind CSS v4（JSX，非 TypeScript） |
| 状态管理 | Zustand 5.x（2026-12-04 启用，`src/store/chatStore.js`）  |
| 目标     | 三栏 AI 聊天界面，支持多会话切换与流式输出                |

---

## 二、进度总览

**当前阶段：前端功能已完整（Zustand / 打字机 / Markdown / 响应式全部完成）—— 下一步部署上线**

| #   | 阶段                  | 状态      | 说明                                              |
| --- | --------------------- | --------- | ------------------------------------------------- |
| 1   | 环境与骨架            | ✅ 完成   | 三层 flex 布局跑通                                |
| 2   | 组件拆分              | ✅ 完成   | 拆成 Sidebar / MessageList / MessageInput         |
| 3   | 侧栏静态内容          | ✅ 完成   | 品牌行、导航、会话列表、用户区全齐                |
| 4   | 消息区静态内容        | ✅ 完成   | 顶栏 + 消息气泡 + 助手正文块                      |
| 5   | 输入区静态内容        | ✅ 完成   | 卡片外壳 + 工具条 + 发送触发                      |
| 6   | 写死 → 数组渲染       | ✅ 完成   | 导航 / 会话 / 消息全部 `map`                      |
| 7   | 状态与交互            | ✅ 完成   | 切页 / 选中 / 新建 / 发送全通                     |
| 8   | 跨组件状态（Zustand） | ✅ 完成   | 12-04 迁移完成，所有组件零 props                  |
| 9   | 流式输出（打字机）    | ✅ 完成   | 本地 mock 逐字输出，接真 SSE 只换数据源           |
| 10  | 持久化                | ✅ 完成   | `localStorage` 存会话 + 消息                      |
| 11  | 体验优化              | ✅ 完成   | 自动滚底 / 输入框自适应 / 长串换行                |
| 12  | 页面整合              | ✅ 完成   | 12 页统一到 `pages`，技能按钮可跳转               |
| 13  | 部署                  | ⬜ 未开始 | Vercel + GitHub                                   |
| 14  | Markdown 与代码高亮   | ✅ 完成   | 12-04 完成，含代码块复制按钮                      |
| 15  | 交互完善              | ✅ 完成   | 12-04 完成，停止生成 / 删除会话 / 输入法 / 响应式 |

---

## 三、已完成明细

### 骨架（`src/App.jsx`）

- 最外层 `h-screen flex bg-slate-100`，横向分左右两栏
- 左栏 `<Sidebar />` 自带 `w-64 shrink-0`
- 右栏容器 `flex-1 flex flex-col min-w-0`，纵向放 `<MessageList />` + `<MessageInput />`
- 消息区 `flex-1 overflow-y-auto min-h-0` —— 全页唯一滚动区
- 输入区 `shrink-0` —— 不被压扁

### 侧栏（`src/components/Sidebar.jsx`，182 行）

- [x] 三段式结构：顶部固定 / 中间滚动 / 底部固定
- [x] 品牌行（logo 方块 + "AI Chat"）
- [x] "新建对话"按钮（幽灵样式 + SVG 加号）
- [x] 导航菜单 5 项（助理 / 专家·技能·连接器 / 定时任务 / 资料库 / 发现）
- [x] "BETA" 标签（`ml-auto` 推到最右）
- [x] "最近"分组标题
- [x] 会话列表 5 条（静态写死），含选中态与悬停态
- [x] 长标题 `truncate` 省略（`min-w-0 flex-1 truncate` 三件套）
- [x] 底部用户区（头像 + 名字 + "免费" + `···`）

### 消息区（`src/components/MessageList.jsx`）

- [x] 外层 `flex-1 flex flex-col min-h-0`
- [x] 顶栏 `header`：`grid grid-cols-3 items-center`，左 `☰` / 中间标题+副标题 / 右 `···`
- [x] 接收 `messages`，按 `role` 分两种形态：`user` 右对齐气泡 / `assistant` 左对齐正文块
- [x] 空数组显示「还没有消息，发一条试试」
- [x] 内容区 `mx-auto max-w-3xl`，与输入卡片同宽
- [ ] 发送后自动滚到底部

### 输入区（`src/components/MessageInput.jsx`）

- [x] 外层留白：`px-6 pb-5 pt-2`
- [x] 卡片外壳：`mx-auto max-w-3xl rounded-2xl border shadow-sm` + `focus-within:border-slate-300`
- [x] textarea 去样式化：`resize-none` + `outline-none` + `bg-transparent` + `block w-full`
- [x] 卡片内分隔线：`h-px bg-slate-200/70`
- [x] 工具条：`+` / 竖分隔线 / 8 个技能按钮 / 右侧"快速"+ 语音
- [x] 受控输入：`value={text}` + `onChange` 回写
- [x] 回车发送 / Shift+回车换行：`onKeyDown` + `preventDefault()`
- [x] `handleSend`：`trim` 校验 → `onSend` → `setText('')`
- [ ] textarea 自动增高（`rows={2}` 写死，超两行出内部滚动条）
- [ ] 发送按钮独立（现在借用「麦」按钮触发 `handleSend`）

---

## 四、现在能看到的效果

刷新 http://localhost:5173 应该看到：

```
┌──────────┬────────────────────────────────┐
│ AI Chat  │ ☰     功能用途        ···      │  ← 顶栏
│ + 新建对话│ AI 生成可能有误 请核实          │
│ ─────────│────────────────────────────────│
│ 助理 BETA│                                │
│ 专家·技能 │        （消息区空白）           │
│ 定时任务  │                                │
│ 资料库    │                                │
│ 发现      │                                │
│ ─────────│                                │
│ 最近      │                                │
│ 帮我写…   │                                │
│ 这个布局… │                                │
│ 为什么 key│                                │
│ ─────────│────────────────────────────────│
│ 王 元神大王│ [ + │ 对话 项目 视频生成 … ]    │  ← 输入卡片
│   免费 ···│  发消息或按住空格说话…          │
└──────────┴────────────────────────────────┘
```

**验收三条**：

1. 拉宽窗口 → 左栏 256px 纹丝不动，右栏跟着伸缩
2. 拉矮窗口 → 侧栏顶部品牌行和底部用户区都不动，只有会话列表滚动
3. 点输入框 → 整张卡片边框加深（`focus-within`），textarea 自身没有蓝色描边

---

## 五、下一步（只做这一件）

**引入 Zustand，把 `conversations` / `currentChatId` / `messagesByChat` 搬进 store**

**为什么现在做**：需求清单点名要求 Zustand；且持久化已经跑通，搬迁时一并换成 `persist` 中间件最省事。

**步骤**：

1. `npm i zustand`
2. 新建 `src/store/chatStore.js`，用 `create` 定义上述三个状态 + 对应 action
3. `App.jsx` 删掉这三个 `useState`，改为从 store 取
4. `Sidebar` / `ChatPage` / `MessageInput` 里不再层层传 props，谁用谁从 store 取
5. 把 `localStorage` 那段手写代码删掉，换成 `persist` 中间件

**注意**：

- `activePage` 是否也进 store 需要决定：它属于「界面状态」，可以留在 App（推荐先留）
- 迁移时保留 `?? []` / `?? INITIAL_*` 的兜底
- 打字机逻辑不受影响，只是把 `setMessagesByChat` 换成 store 的 action

**验收标准**：

- [ ] 刷新后会话和消息仍在（`persist` 生效）
- [ ] 发消息、新建会话、切页、打字机全部正常
- [ ] 各组件里不再有同名 props 层层传递

**先不做**：真 SSE、停止生成、Markdown 渲染。

---

## 六、待办清单（按顺序）

- [x] **消息气泡**（阶段 4，数据驱动已完成）
- [x] **textarea 自动增高**（阶段 5，`useEffect` + `scrollHeight`）
- [x] **发送按钮独立**（阶段 5，圆形主操作，不再占用「麦」）
- [x] 会话列表改成数组 + `map`（阶段 6）
- [x] 消息列表改成数组 + `map`（阶段 6）
- [x] `useState`：输入框内容（阶段 7）
- [x] `useState`：点发送往列表推消息 + 清空输入框（阶段 7）
- [x] 点侧栏会话切换高亮（阶段 7）
- [x] 会话切换时消息内容跟着换（阶段 7，`messagesByChat` + `currentChatId` 已打通）
- [x] 发送后会话置顶 + 时间变「刚刚」（阶段 7）
- [x] 发送后自动滚到底部（`bottomRef` + `useEffect [messages]`）
- [x] 长串文字不换行导致横向溢出（`min-w-0` + `break-words`）
- [x] 七个功能页接进导航（`SKILL_ITEMS` + `onNavigate` 三层传递）
- [x] 页面目录整合（`page2s` → `pages`，12 个页面统一）
- [x] `Pages` key 统一 + `CurrentPage` 兜底
- [x] 会话标题自动取首条消息前 15 字（阶段 10 提前完成）
- [x] **打字机效果（mock 流）**（12-02 完成，30ms 逐字填充同一条消息）
- [x] `isStreaming` 时禁用发送（12-02 完成，按钮 + 回车 + 函数三层拦截）
- [x] 引入 Zustand，把会话数组搬到 store（12-04 完成，所有组件零 props）
- [ ] 接真 SSE：`fetch` + `response.body.getReader()`（阶段 9）
- [ ] SSE 缓冲区（按 `\n\n` 切分，残段留存）（阶段 9）
- [ ] 消息状态三态：生成中 / 完成 / 出错（阶段 9）
- [x] localStorage 持久化（12-02 完成，读写同一 `STORAGE_KEY`）
- [x] 中文输入法 `compositionstart` / `compositionend`（12-04 完成）
- [x] Markdown 渲染 + 行内代码灰底（12-04 完成）
- [x] 代码块语法高亮 + 复制按钮（12-04 完成）
- [x] 停止生成 + 生成中光标（12-04 完成）
- [x] 删除会话（12-04 完成，悬停出现 ×）
- [x] 技能按钮选中态（12-04 完成）
- [x] 响应式 + 侧栏折叠（12-04 完成，`sidebarOpen` + 窄屏遮罩）
- [ ] 推 GitHub + Vercel 部署（阶段 13）
- [x] 写 README（已随 11-30 更新补齐）

---

## 七、已知问题 / 技术债

| 问题                 | 位置                         | 说明                                                        |
| -------------------- | ---------------------------- | ----------------------------------------------------------- |
| 全局 `isStreaming`   | `chatStore.js`               | 一个会话生成时，所有会话都不能发                            |
| 技能页无返回入口     | `src/pages/*`                | 只能靠工具栏或侧栏切回                                      |
| 底色参数不统一       | `App.jsx`                    | 内容是 `bg-slate-100`，侧栏 `bg-slate-50`，可统一           |
| `App.css` 是模板残留 | `src/App.css`                | 内容没被使用，可以删                                        |
| 外层多一层目录       | `D:\Two_Project\`            | 根目录下有多余的 `package.json` + `node_modules`            |
| 七个技能页只有占位   | `src/pages/*`                | 除聊天页外都是标题 + 一句说明                               |
| 打包体积偏大         | `dist/`                      | 488 kB（gzip 150 kB），Prism 可换 `PrismLight` 按需注册语言 |
| 删除会话无二次确认   | `chatStore.js` `deleteChat`  | 点 × 立刻删除，不可撤销                                     |
| 回复内容是写死的     | `chatStore.js` `sendMessage` | 接真接口前只能看到固定的演示 Markdown                       |

---

## 八、关键决策记录

| 决策     | 选择                                                               | 原因                                                                                        |
| -------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| 组件拆分 | Sidebar / MessageList / MessageInput 三个                          | 右侧那个 `flex-1 flex flex-col` 容器没有内容，抽出来是纯转手，留在 App 里 3 行就够          |
| 布局方式 | 嵌套 flex，不用绝对定位                                            | 用 `flex-1` + `shrink-0` 声明身份，浏览器自己算位置；`fixed` 定位需要手算宽度还要补 padding |
| 滚动区   | 全页只有消息区 + 侧栏列表两处可滚                                  | 其他所有容器都 `overflow-hidden` 或不写，避免出现双重滚动条                                 |
| 配色     | slate 灰阶，不用彩色                                               | 除了发送按钮的 `emerald-500`，全页无高饱和色；层级靠"深灰/中灰/浅灰"区分                    |
| 圆角     | `rounded-lg` 小元素 / `rounded-2xl` 卡片气泡 / `rounded-full` 圆钮 | 一套固定搭配，新加元素直接对号入座                                                          |
| 状态管理 | 暂不引入，等跨组件需求出现再上 Zustand                             | 现在只有单组件内的临时状态，`useState` 够用                                                 |

---

## 九、更新日志

### 2026-12-04

**Zustand 迁移（阶段 8）**

- 新建 `src/store/chatStore.js`：`create((set, get) => ({...}))`，数据与动作放在同一个对象里
- 迁移 `conversations` / `messagesByChat` / `currentChatId` / `isStreaming` 四个状态
- 三个 `handle` 函数变成 `createChat` / `selectChat` / `sendMessage` 三个动作
- 关键差别：store 里函数只创建一次，读最新值必须 `get()`；一次 `set` 可同时改多个字段
- `activePage` 后来也搬进 store（`setActivePage`），所有组件变成零 props
- 迁移时踩的坑：文件先放成 `src/charStore.jsx`（目录和文件名都错），Vite 缓存 .js 解析报 `Failed to load url`

**Markdown 渲染**

- 装 `react-markdown` + `remark-gfm` + `@tailwindcss/typography`
- `index.css` 加 `@plugin '@tailwindcss/typography'`（必须在 `@import 'tailwindcss'` 之下）
- 助手消息改成 `<ReactMarkdown>` + `prose prose-sm prose-slate max-w-none` 容器
- `max-w-none` 必须加，否则 prose 默认限宽 `65ch`
- 行内代码用 `prose-code:bg-slate-100 prose-code:rounded prose-code:px-1 prose-code:py-0.5`
- 修副作用：`prose-code` 会作用到 `<pre><code>` 上，在 `index.css` 加 `.prose :where(pre code)` 还原透明

**代码块高亮 + 复制**

- 装 `prism-react-renderer`，新建 `components/CodeBlock.jsx`
- `MessageList` 用 `components={{ code, pre }}` 接管渲染：`/language-(\w+)/` 判断行内还是代码块
- 覆盖 `pre` 返回 `<>{children}</>`，避免 `<pre><pre>` 双层内边距
- 外层 `not-prose` 退出 typography 样式，避免与 `vsDark` 主题冲突
- 复制按钮：`navigator.clipboard.writeText` + `copied` 状态 1.5 秒恢复；`pre` 加 `pt-9` 防遮挡

**交互完善**

- 停止生成：`timerId` 存 store，新增 `stopStreaming`；定时器回调开头加 `if (!get().isStreaming)` 防御检查
- 光标：`isStreaming && 最后一条 && assistant` 时显示 `animate-pulse` 竖条
- 发送/停止同按钮：`onClick={isStreaming ? stopStreaming : handleSend}`，`disabled={!isStreaming && !text.trim()}`
- 删除会话：`deleteChat` 先 `stopStreaming`，再 filter 会话、删消息、必要时切到第一条或新建
- 侧栏会话项用 `group` + `group-hover:opacity-100` 显示 ×，`e.stopPropagation()` 防误触选中
- 技能按钮选中态：`activePage === item.key` 换样式；`chat` key 改 `assistant` 才能高亮
- 输入法：`isComposing` ref + `compositionstart/end`，回车前 `isComposing.current || e.nativeEvent.isComposing` 直接 return

**响应式**

- store 新增 `sidebarOpen` / `toggleSidebar` / `setSidebarOpen`
- 侧栏 `${sidebarOpen ? 'flex' : 'hidden'} absolute ... md:static`，窄屏浮层、桌面占一列
- App 加窄屏遮罩 `absolute inset-0 z-20 bg-slate-900/30 md:hidden`，点击收起
- 工具栏拆三段：固定 / `flex-1 min-w-0 overflow-x-auto` 技能区 / 固定右侧组，修掉"发送按钮被滚走"
- 「快速」文案 `hidden sm:inline`，小屏隐藏

**撤回与重做**

- Markdown 第一次接入后被要求撤回（用户想先理解概念），再按步骤重新接入
- 撤回时卸掉 3 个包 + `@plugin` + `ReactMarkdown`，恢复到 35 modules / 234 kB

**验证**：`npm run format` / `lint` / `build` 全通过，288 modules，产物 `index-KIz_qhv1.js` 488.33 kB（gzip 150.08 kB）

### 2026-12-02

**打字机效果（本地 mock）**

- 发消息时**一次追加两条**：用户消息 + `{ role: 'assistant', content: '' }` 的空消息
- `setInterval` 每 30ms 执行一次，用 `fullText.slice(0, i)` **覆盖同一条消息**的 `content`
- `i > fullText.length` 时 `clearInterval` 并 `return`（先停再退，避免多执行一次）
- `chatId` 在函数开头存成局部变量，防止中途切换会话把字写到别处
- 更新一律走 `setMessagesByChat(prev => ...)` 函数式更新 + `map` 按 `id` 定位

**`isStreaming`：生成中禁用发送**

- `App` 新增 `const [isStreaming, setIsStreaming] = useState(false)`
- `handleSend` 开头「先判断后开启」：`if (isStreaming) return` → `setIsStreaming(true)`
- 定时器结束处 `setIsStreaming(false)`，必须在 `return` 之前
- 经 `ChatPage` 转发到 `MessageInput`，三处拦截：按钮 `disabled`、回车条件、`handleSend` 兜底
- setter 由误写的 `setIstreaming` 统一改名 `setIsStreaming`

**本地持久化（localStorage）**

- 模块顶层 `const STORAGE_KEY = 'chatgpt-app'` + `loadState()` + `SAVED_STATE`，保证只读一次
- 两个 `useState` 改为函数式初始值：`() => SAVED_STATE?.xxx ?? INITIAL_xxx`
- `useEffect` 监听 `[conversations, messagesByChat]`，`JSON.stringify` 打包写入同一个 key
- 只存数据（会话 + 消息），不存界面状态（`activePage` / `currentChatId`）

**修掉的 4 个 bug**

- 重复 `import { useState }`（第 5 行与第 15 行冲突）→ 删掉多余一条
- 注释后留下悬空的 `const`，导致语法错误
- `lacalStorage` 拼写错误被 `try/catch` 静默吞掉，表现为「不报错但持久化永远不生效」
- `setItem` 用了 `'SAVED_STATE'` 当 key，读取却用 `STORAGE_KEY`，读写不是同一个抽屉

**验证**：`npm run format` / `lint` / `build` 全通过

### 2026-12-01

**第一批：体验优化（4 项）**

- 自动滚到底部：`bottomRef` + `useEffect(..., [messages])`，依赖整个数组（不用 `length`，否则切换等长会话不滚动）
- textarea 自动增高：`el.style.height = 'auto'` → `el.style.height = el.scrollHeight + 'px'`，依赖 `[text]`；高度由 `min-h-[72px] max-h-[200px]` 控制
- 发送按钮独立：圆形主操作按钮，`aria-label="发送"`，`disabled={!text.trim()}`
- 会话标题自动生成：首条消息取前 15 字，仅在标题为「新对话」时改

**第二批：代码整理（4 项）**

- 目录合并：`src/page2s/` 全部并入 `src/pages/`，12 个页面统一
- `Pages` 表 key 统一：`image` / `more-skills` / `music`，与 `SKILL_ITEMS` 一一对应
- `CurrentPage` 加兜底：`Pages[activePage] ?? ChatPage`（修掉 `Page2s is not defined` 构建错误）
- 技能按钮接跳转：`MessageInput` 定义 `SKILL_ITEMS`，`onClick={() => onNavigate(item.key)}`，经 `ChatPage` 转发到 App 的 `setActivePage`

**清理**

- 删掉误加的 `const [skills, setSkills] = useState(SKILL_ITEMS)` 与 `SKILL_ITEMS` 重复定义（`setskills` 未定义会白屏）
- 长串数字撑破气泡：用户气泡加 `min-w-0 break-words`，助手正文加 `break-words`

**两个坑**

- `useEffect` 依赖写 `messages.length`：切换两个消息数相同的会话时不会滚动，要用 `messages`
- 组件外常量不要塞进 `useState`：`SKILL_ITEMS` 永远不变，放模块顶层即可

**验证**：`npm run format` / `lint` / `build` 全通过，31 modules，产物 `index-BhVaNwdz.js` 232.33 kB

### 2026-11-30

**静态功能闭环跑通：点会话换内容 + 输入发送 + 会话置顶**

- `App.jsx` 新增 `INITIAL_MESSAGES`（c1 / c2 两组假数据，c3 / c4 故意留空）
- 新增状态 `messagesByChat`，按会话 id 分桶存放消息
- `const messages = messagesByChat[currentChatId] ?? []` —— `?? []` 兜住新建会话
- `<CurrentPage messages={messages} onSend={handleSend} />`，`Pages` 表未改动
- `ChatPage` 解构 `{ messages, onSend }`，分别转给 `MessageList` 与 `MessageInput`
- `MessageList` 按 `role` 分支渲染：`user` 右对齐气泡 / `assistant` 左对齐正文块
- `MessageList` 增加空状态：「还没有消息，发一条试试」
- `MessageInput` 改为受控组件：`value={text}` + `onChange`
- 回车发送：`onKeyDown` 里判断 `Enter && !shiftKey`，`preventDefault()` 阻止插入换行
- `handleSend`：`trim` 校验 → `onSend(text)` → `setText('')`
- App 的 `handleSend`：往当前会话追加消息 + 更新该会话 `updatedAt` 并按时间倒序重排（置顶）
- 新增七个功能页：`ImagePage` / `MoreSkillPage` / `MusicPage` / `ProjectPage` / `TranscribePage` / `VideoPage` / `WritePage`
- `App` 新增 `Page2s` 映射表，渲染改为 `Pages[activePage] ?? Page2s[activePage]`
- 目录修正：`src/page1s` → `src/pages`（拼写多了一个 `1`）
- 导入修正：4 个功能页的 `./pages/xxx` 改为 `./page2s/xxx`
- 文件重命名：`Write.jsx` → `WritePage.jsx`，import 路径同步更新

**今天踩的两个坑**

- `function ChatPage(onSend, messages)` 少了花括号，正确写法是 `({ messages, onSend })`。React 传进来的是一个 props 对象，不解构的话 `messages` 就是 `undefined`，`messages.length` 直接崩、整页白屏
- 目录名拼成 `page1s`，导致五个 import 全部 `Module not found`，构建直接失败

**验证结果**

- `npm run build` 通过（31 个模块）
- `npm run lint` 通过
- 点击 c1 / c2 显示不同历史；c3 / c4 显示空状态
- 发送后气泡出现、输入框清空、该会话跳到第一位、时间变「刚刚」；切走再切回，消息仍在

**遗留**

- 自动滚到底部、textarea 自动增高、持久化均未做
- 发送按钮暂借用工具条上的「麦」
- `Page2s` 的 key 风格未统一，七个功能页还没接跳转

### 2026-11-29

**侧栏从静态变成可交互**

- 新增 `src/pages/` 目录：`ChatPage` / `ExpertsPage` / `ScheduledPage` / `LibraryPage` / `DiscoverPage`
- `App.jsx` 加 `activePage` 状态 + `Pages` 映射表，用 `const CurrentPage = Pages[activePage]` + `<CurrentPage />` 切页
- `Sidebar` 改成接收 6 个 props：`activePage` / `onNavigate` / `conversations` / `currentChatId` / `onSelectChat` / `onCreateChat`
- 导航项数组化：`NAV_ITEMS` + `ICON_PATHS`，`isActive` 判断高亮，点击走 `onNavigate(item.key)`
- 会话列表数组化：`INITIAL_CONVERSATIONS` + `map`，`currentChatId` 判断高亮，点击走 `onSelectChat(conv.id)`
- 新建对话：`crypto.randomUUID()` 生成 id，函数式更新 `setConversations((prev) => [新项, ...prev])`，并自动选中
- 时间显示：新增 `formatTime`，**存时间戳、渲染时才算**「刚刚 / N 天前 / M 月 D 日」
- 导航图标：五个菜单项各自的 SVG 通过 `ICON_PATHS` 映射，外层 `<svg>` 属性只写一次
- 修 ESLint：`Date.now()` 从 `useState(...)` 里提到模块作用域（`INITIAL_CONVERSATIONS`），避免 `react-hooks/purity` 报错
- 修导入路径：`ChatPage.jsx` 里 `./components` → `../components`

**两个概念要点（今天才分清）**

- 导航切换的是「哪个组件被渲染」（`Pages[activePage]`）
- 会话切换的是「同一个组件拿到什么数据」，不经过 `Pages` 表

**遗留**

- 会话切换目前只改侧栏高亮，消息区内容不跟着变（缺 `messagesByChat`）
- 消息区仍是空容器
- 当日曾提前接入 `messagesByChat` 试跑，**已全部还原**；代码状态与 11-28 一致，当日实际新增的只有侧栏交互

### 2026-11-28

- 拆分组件：`App.jsx` 只留骨架，抽出 `Sidebar` / `MessageList` / `MessageInput`
- 侧栏完成：品牌行、5 项导航、BETA 标签、"最近"分组、5 条静态会话、底部用户区
- 侧栏美化：去掉 `bg-white` 让侧栏融入底色、选中态改白卡片 + 细环、字号收紧到 `text-[11px]`
- 消息区：加顶栏（三列网格），消息气泡暂空
- 输入区：改成卡片形态（`rounded-2xl` + `focus-within`），加分隔线和技能按钮行

### 2026-11-27（之前）

- 搭建三层 flex 骨架并验证 `shrink-0` / `min-w-0` / `min-h-0` 行为
- 完成 Tailwind v4 环境配置与 `@` 别名

---

## 十、常用命令速查

```bash
npm run dev       # 启动开发服务器
npm run build     # 打包到 dist/
npm run preview   # 本地预览打包结果
npm run lint      # ESLint 检查
npm run format    # Prettier 格式化
```
