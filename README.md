# AI 聊天界面11

一个仿主流 AI 对话产品的三栏界面：左侧会话列表、中间消息区、底部输入卡片。

当前处于**静态界面阶段**——布局、配色、组件结构已完成，尚未接入状态管理和真实的流式输出。

> **2026-11-29 补注**：上面的定位已过时。侧栏现在可以切页、新建会话、切换会话；状态集中在 `App.jsx` 的 `useState`，仍未引入状态管理库，消息区仍是空的。
>
> **2026-11-30 补注**：消息区已按会话渲染，输入区可发送，发送后会话自动置顶。静态功能的完整闭环已跑通，接下来是体验优化与后端接入。
>
> **2026-12-04 补注**：前端部分已基本完成——Zustand 管理全局状态（所有组件零 props）、打字机可停止、Markdown + 代码高亮 + 复制、删除会话、中文输入法兼容、响应式侧栏。剩下的是接真后端（SSE）与部署上线。

## 技术栈

- React 19
- Vite 8
- Tailwind CSS v4（`@tailwindcss/vite` 插件）
- 纯 JavaScript + JSX，**不使用 TypeScript**
- 状态管理：Zustand 5（`src/store/chatStore.js`，2026-12-04 启用）

## 目录结构

```
src/
├── App.jsx                    仅负责「布局 + 页面路由」（12-04 起不再持有业务数据）
├── store/                     ← 2026-12-04 新增
│   └── chatStore.js           全局状态：会话 / 消息 / 当前会话 / 生成中 / 侧栏开合
├── components/
│   ├── Sidebar.jsx            侧栏：品牌行 / 导航 / 会话列表（含删除）/ 用户区
│   ├── MessageList.jsx        消息区：顶栏（☰）/ 消息列表（Markdown 渲染）/ 光标
│   ├── MessageInput.jsx       输入区：卡片外壳 + 工具栏 + 发送/停止
│   └── CodeBlock.jsx          ← 2026-12-04 新增：代码块高亮 + 复制按钮
├── pages/                     12 个页面（12-01 起 page2s 已并入）
│   ├── ChatPage.jsx           助理页 = MessageList + MessageInput
│   ├── ExpertsPage.jsx        占位
│   ├── ScheduledPage.jsx      占位
│   ├── LibraryPage.jsx        占位
│   ├── DiscoverPage.jsx       占位
│   ├── ImagePage.jsx          占位
│   ├── MoreSkillPage.jsx      占位
│   ├── MusicPage.jsx          占位
│   ├── ProjectPage.jsx        占位
│   ├── TranscribePage.jsx     占位
│   ├── VideoPage.jsx          占位
│   └── WritePage.jsx          占位
├── index.css                  Tailwind 入口 + typography 插件
└── main.jsx                   入口
```

## 本地运行

```bash
npm install
npm run dev
```

打开 http://localhost:5173

其他命令：

```bash
npm run build     # 打包到 dist/
npm run preview   # 本地预览打包结果
npm run lint      # ESLint 检查
npm run format    # Prettier 格式化
```

## 已完成

**布局与样式（11-27 ~ 11-28）**

- 三层 flex 布局，左栏固定 256px、右栏自适应
- 全页只在消息区和侧栏列表两处滚动
- 侧栏三段式结构（顶部固定 / 中间滚动 / 底部固定）
- 输入区卡片形态，聚焦时整张卡片响应
- 统一的灰阶体系与圆角规范

**侧栏交互（2026-11-29 新增）**

- 多页面切换：`App.jsx` 维护 `activePage`，用 `Pages` 映射表查表渲染，`const CurrentPage = Pages[activePage]` + `<CurrentPage />`
- 导航五项数组化：`NAV_ITEMS` + `ICON_PATHS`，每项独立 SVG 图标，`isActive` 判断高亮
- 会话列表数组化：`conversations.map`，`currentChatId` 判断高亮，点击走 `onSelectChat(conv.id)`
- 新建对话：`crypto.randomUUID()` 生成 id，函数式更新插到最前，自动选中并切回助理页
- 相对时间：新增 `formatTime`，存时间戳、渲染时才换算「刚刚 / N 分钟前 / N 小时前 / N 天前 / M 月 D 日」
- `Sidebar` 改为接收六个 props：`activePage` / `onNavigate` / `conversations` / `currentChatId` / `onSelectChat` / `onCreateChat`

**消息与发送（2026-11-30 新增）**

- 消息按会话隔离：`INITIAL_MESSAGES` 以会话 id 为键，`messagesByChat[currentChatId] ?? []` 取当前会话
- `MessageList` 按 `role` 分支：`user` 右对齐气泡，`assistant` 左对齐正文块；空数组显示提示语
- `MessageInput` 改为受控组件：`value` + `onChange`，回车发送（`Enter` 且非 Shift）
- `handleSend`：`trim` 校验 → 追加到当前会话 → 清空输入框
- 发送后更新该会话 `updatedAt` 并重排，自动置顶、时间变「刚刚」
- 新增 `page2s` 七个技能页，`App` 用 `Pages[activePage] ?? Page2s[activePage]` 查表渲染

**体验优化与页面整合（2026-12-01 新增）**

- 自动滚到底部：`bottomRef` + `useEffect(..., [messages])`，新消息和切换会话都会滚到末尾
- textarea 自动增高：先置 `height = 'auto'` 再取 `scrollHeight`；用 `min-h-[72px] max-h-[200px]` 限高，超出才出滚动条
- 发送按钮独立：圆形主操作按钮 `↑`，`aria-label="发送"`、`disabled={!text.trim()}`
- 会话标题自动生成：首条消息取前 15 字，仅在标题为「新对话」时替换
- 长串文字不再撑破布局：用户气泡加 `min-w-0 break-words`，助手正文加 `break-words`
- 目录合并：`src/page2s/` 全部并入 `src/pages/`，12 个页面统一
- `Pages` 表 key 统一：`image` / `more-skills` / `music`，与 `SKILL_ITEMS` 一一对应
- `CurrentPage` 加兜底：`Pages[activePage] ?? ChatPage`，避免白屏
- 技能按钮接跳转：`MessageInput` 内 `SKILL_ITEMS` + `onClick={() => onNavigate(item.key)}`，经 `ChatPage` 转发到 App 的 `setActivePage`

**打字机与持久化（2026-12-02 新增）**

- 打字机效果（mock）：发消息时一次追加「用户消息 + 空助手消息」，`setInterval` 每 30ms 用 `slice(0, i)` 覆盖同一条 assistant 消息的 `content`，到末尾 `clearInterval`
- 定时器内用局部 `chatId`，切换会话不会把字写到别的会话；更新一律走函数式 `prev`
- `isStreaming`：生成中按钮置灰、回车失效，`handleSend` 内还有一层兜底
- 本地持久化：`STORAGE_KEY = 'chatgpt-app'`，模块顶层 `loadState()` 只读一次
- 两个 `useState` 用函数式初始值：`() => SAVED_STATE?.xxx ?? INITIAL_xxx`
- `useEffect` 监听 `[conversations, messagesByChat]`，`JSON.stringify` 打包后整份覆盖写入
- 只持久化数据，不持久化 `activePage` / `currentChatId`

**Zustand 与交互完善（2026-12-04 新增）**

- 新建 `src/store/chatStore.js`：`create((set, get) => ({...}))`，数据与动作放在同一个对象
- 迁移后所有组件零 props：`<Sidebar />` / `<CurrentPage />`，各组件用 `useChatStore((s) => s.xxx)` 自取
- `App.jsx` 只剩三件事：布局骨架、`Pages` 查表、持久化 `useEffect`
- 停止生成：`timerId` 存 store + `stopStreaming`；定时器回调开头用 `get().isStreaming` 做防御检查
- 发送按钮双形态：`isStreaming` 时变 `■` 可点停止；`disabled={!isStreaming && !text.trim()}`
- 生成中光标：`isStreaming && 最后一条 && assistant` 时显示 `animate-pulse` 竖条
- 删除会话：`deleteChat` 先停流、再删会话与消息、必要时切到第一条或新建「新对话」；侧栏 `group-hover` 显示 ×
- Markdown：`react-markdown` + `remark-gfm` + `prose prose-sm prose-slate max-w-none`；行内代码用 `prose-code:*` 加灰底
- 代码块：`prism-react-renderer` 的 `Highlight` + 自定义 `CodeBlock`，`vsDark` 主题 + 复制按钮（`navigator.clipboard`）
- 中文输入法：`isComposing` ref + `compositionstart/end`，组词期间的回车不发送
- 响应式：`sidebarOpen` 控制侧栏；窄屏 `absolute` 浮层 + 遮罩，`md:static` 回到正常布局
- 工具栏拆三段（固定 / 可横向滚动 / 固定），修掉窄屏下发送按钮被滚走的问题

## 待完成

- ~~消息气泡静态排版~~ → **已完成（11-30，数据驱动）**
- ~~会话切换时消息内容跟着换~~ → **已完成（11-30）**
- ~~会话列表与消息列表改为数组渲染~~ → **已完成（11-29 / 11-30）**
- ~~发送后自动滚到底部~~ → **已完成（12-01）**
- ~~textarea 自动增高~~ → **已完成（12-01）**
- ~~发送按钮改成独立样式~~ → **已完成（12-01）**
- ~~七个技能页接进导航~~ → **已完成（12-01）**
- ~~新会话首条消息自动改标题~~ → **已完成（12-01）**
- ~~流式输出（打字机效果）~~ → **已完成（12-02，本地 mock）**
- ~~会话持久化~~ → **已完成（12-02，localStorage）**
- ~~生成中光标闪烁、停止生成~~ → **已完成（12-04）**
- ~~引入 Zustand 管理跨组件状态~~ → **已完成（12-04，全部组件零 props）**
- ~~Markdown 渲染 + 代码高亮~~ → **已完成（12-04，含复制按钮）**
- ~~删除会话~~ → **已完成（12-04）**
- ~~中文输入法兼容~~ → **已完成（12-04）**
- ~~响应式 + 侧栏折叠~~ → **已完成（12-04）**
- 接真 SSE 流式接口（需要后端）
- 部署上线 —— **下一步**

## 已知限制（2026-11-30 更新）

- 发送按钮暂时借用工具条上的「麦」，点击是发送但图标语义不对
- 消息超过一屏后不会自动滚到底部
- textarea 固定两行高，长文会出现内部滚动条
- 新会话标题永远是「新对话」，不会取首条消息
- `Page2s` 的 key 风格不统一（`imagepage` 与驼峰混用），接工具栏前需统一
- `CurrentPage` 无兜底，传入两边都不存在的 key 会白屏
- `☰` 按钮无功能，将来控制侧栏折叠
- 技能按钮行有 8 个按钮，窄屏会溢出，暂未处理换行
- `App.jsx` 里 `const [conversations, setConversation]` 命名不完整，setter 少了个 s
- `src/App.css` 是 Vite 模板残留，未被使用

## 已知限制（2026-12-01 更新）

- 发消息后没有任何回复，打字机效果尚未实现（需求清单的核心难点）
- 状态仍是 `App.jsx` 的 `useState` + props 传参，未引入 Zustand
- 刷新页面数据全丢，没有持久化
- 技能按钮没有选中态，跳到技能页后看不出当前位置
- 技能页只有占位内容，且没有返回入口
- `☰` 按钮无功能，将来控制侧栏折叠
- 技能按钮行有 8 个按钮，窄屏会溢出，暂未处理换行
- `src/App.css` 是 Vite 模板残留，未被使用

## 已知限制（2026-12-02 更新）

- 状态仍是 `App.jsx` 的 `useState` + props 传参，未引入 Zustand
- 打字机不能中途停止，生成中也没有闪烁光标
- `isStreaming` 是全局开关：一个会话生成时，所有会话都不能发
- 技能按钮没有选中态，跳到技能页后看不出当前位置
- 技能页只有占位内容，且没有返回入口
- `☰` 按钮无功能，将来控制侧栏折叠
- 技能按钮行有 8 个按钮，窄屏会溢出，暂未处理换行
- `localStorage` 的 key 是 `chatgpt-app`，按域名隔离，开发 / 预览 / 线上各一套数据
- `src/App.css` 是 Vite 模板残留，未被使用

## 已知限制（2026-12-04 更新）

- 回复内容是写死的演示 Markdown，尚未接真实 AI 接口
- `isStreaming` 仍是全局开关：一个会话生成时，所有会话都不能发
- 删除会话没有二次确认，点了立即删除且不可撤销
- 打包体积 488 kB（gzip 150 kB），主要来自 Prism 的全量语言包
- `navigator.clipboard` 只在 https 或 localhost 下可用，局域网 IP 访问时复制会静默失败
- 七个技能页只有占位内容，且没有返回入口
- `src/App.css` 是 Vite 模板残留，未被使用

## 更新记录

| 日期       | 内容                                                                                                           |
| ---------- | -------------------------------------------------------------------------------------------------------------- |
| 11-27 之前 | 搭三层 flex 骨架，Tailwind v4 环境                                                                             |
| 11-28      | 拆出 Sidebar / MessageList / MessageInput，侧栏与输入区静态完成                                                |
| 2026-11-29 | 新增 `pages/`，切页 + 会话新建/切换 + 数组化 + 相对时间                                                        |
| 2026-11-30 | 消息按会话渲染 + 输入发送 + 会话置顶；新增 `page2s` 七个技能页                                                 |
| 2026-12-01 | 自动滚底 + 输入框自适应 + 发送按钮独立 + 标题自动生成；目录合并到 `pages`，12 页统一，技能按钮接通跳转         |
| 2026-12-02 | 打字机效果（mock 逐字输出）+ `isStreaming` 禁用发送 + localStorage 持久化                                      |
| 2026-12-04 | Zustand 迁移（零 props）+ 停止生成与光标 + Markdown 渲染 + 代码高亮与复制 + 删除会话 + 输入法兼容 + 响应式侧栏 |

详细进度、技术债和关键决策见 [PROGRESS.md](./PROGRESS.md)。
<!---git练习111--1111111111111111111111111->