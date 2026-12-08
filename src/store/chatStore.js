import { create } from 'zustand'

// ============================================================
// 全局状态仓库
// 文件分三部分：
//   一、初始数据：第一次打开时用的示例数据
//   二、读缓存  ：从 localStorage 取出上次保存的数据
//   三、store   ：数据 + 操作方法，各组件自己来取
//
// 谁在用哪些东西：
//   App.jsx          → conversations、messagesByChat（仅为持久化）
//   Sidebar.jsx      → conversations、currentChatId、createChat、selectChat
//   ChatPage.jsx     → currentChatId、messagesByChat（算出当前会话的消息）
//   MessageInput.jsx → sendMessage、isStreaming
// ============================================================

// 存储 key：App 写 localStorage 时也要用，所以 export
export const STORAGE_KEY = 'chatgpt-app'

// ===== 一、初始数据（只在第一次打开时使用）=====
// 会话列表：只存 id、标题、最后活跃时间，不存消息内容
const INITIAL_CONVERSATIONS = [
  { id: 'c1', title: '帮我写一个 React 聊天界面', updatedAt: Date.now() - 60 * 1000 },
  { id: 'c2', title: '这个布局为什么会溢出', updatedAt: Date.now() - 3 * 24 * 3600 * 1000 },
  { id: 'c3', title: '为什么 key 不能用数组下标', updatedAt: Date.now() - 13 * 24 * 3600 * 1000 },
  { id: 'c4', title: '一个塞满的行李箱', updatedAt: Date.now() - 14 * 24 * 3600 * 1000 },
]

// 消息：按会话 id 分桶存，{ c1: [消息...], c2: [消息...] }
const INITIAL_MESSAGES = {
  c1: [
    { id: 'm1', role: 'user', content: '帮我写一个 React 聊天界面' },
    {
      id: 'm2',
      role: 'assistant',
      content:
        '### 三层结构\n\n- **左边**：固定宽度 `w-64`\n- **中间**：吃掉剩余宽度 `flex-1`\n- **底部**：输入框固定在下方\n\n> 长内容记得加 `min-w-0`。\n\n```jsx\n<div className="flex h-screen">\n  <Sidebar />\n  <main className="flex-1 min-w-0" />\n</div>\n```',
    },
  ],
  c2: [
    { id: 'm3', role: 'user', content: '这个布局为什么会溢出' },
    {
      id: 'm4',
      role: 'assistant',
      content:
        '因为 `min-width` 默认是 `auto`，长内容一撑就破了。\n\n**解法**：给 flex 子项加 `min-w-0`。',
    },
  ],
}

// ===== 二、从 localStorage 读上次的数据 =====
// 三种情况：
//   有存档      → 返回解析后的对象
//   没存档      → 返回 null（首次打开）
//   数据损坏    → catch 兜底，返回 null
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
const SAVED_STATE = loadState()

// ===== 三、store 本体 =====
// create((set, get) => ({...}))：
//   传进去的函数返回一个对象，这个对象就是全局仓库
//   set → 改数据（相当于 setState）
//   get → 读当前最新数据（相当于读到最新的 state）
export const useChatStore = create((set, get) => ({
  // ========== 数据区（谁要谁自己取）==========

  // 会话列表：侧栏渲染用
  // 谁在用：Sidebar（渲染列表）、App（持久化）
  // 什么时候变：新建会话、发消息（改时间+标题）
  conversations: SAVED_STATE?.conversations ?? INITIAL_CONVERSATIONS,

  // 所有会话的消息，按会话 id 分桶
  // 谁在用：ChatPage（取出当前会话的）、App（持久化）
  // 什么时候变：发消息追加两条、打字机每 30ms 改一次
  messagesByChat: SAVED_STATE?.messagesByChat ?? INITIAL_MESSAGES,

  // 当前打开哪个会话（存 id，不是整个对象）
  // 谁在用：Sidebar（高亮哪条）、ChatPage（决定显示哪份消息）
  // 什么时候变：切换会话、新建会话
  currentChatId: 'c1',

  // 是否正在生成回复（true 时禁止再发消息）
  // 谁在用：MessageInput（禁用按钮和回车）、MessageList（显示光标）
  // 什么时候变：sendMessage 开始设 true，打字结束或停止时设 false
  isStreaming: false,

  // 打字机定时器的 id（null 表示没有在跑）
  // 谁在用：stopStreaming（拿它来 clearInterval）
  // 为什么存这里：setInterval 的返回值原本是局部变量，函数结束就丢了，
  //              存进 store 后，别的动作也能拿到它
  timerId: null,

  // 当前显示哪个页面（值是 Pages 表的 key）
  // 谁在用：App（查表渲染）、Sidebar（导航高亮）、MessageInput（技能按钮高亮）
  // 不持久化：刷新后回到默认的 assistant
  activePage: 'assistant',

  // 侧栏是否展开
  // 谁在用：Sidebar（决定显示还是隐藏）、MessageList（☰ 按钮切换它）
  // 不持久化：每次打开默认展开
  sidebarOpen: true,

  // ========== 动作区（给组件调用的方法）==========

  // 新建会话
  // 谁调用：Sidebar 的「新建对话」按钮
  // 改了什么：会话列表头部加一条 + 把 currentChatId 指向它
  createChat: () => {
    const id = crypto.randomUUID()
    set((state) => ({
      conversations: [{ id, title: '新对话', updatedAt: Date.now() }, ...state.conversations],
      currentChatId: id,
    }))
  },

  // 切换会话
  // 谁调用：Sidebar 的会话列表项
  // 改了什么：只把 currentChatId 指向新的 id
  selectChat: (id) => set({ currentChatId: id }),

  // 删除会话
  // 谁调用：Sidebar 会话项右侧的 × 按钮
  // 改了什么：删掉这条会话 + 它的消息；如果删的是当前会话，自动切到第一条
  // 特殊处理：全删完了就新建一个空会话，保证永远有会话可选
  deleteChat: (id) => {
    const { conversations, currentChatId, messagesByChat, isStreaming } = get()

    // 正在生成时先停下，避免定时器继续往已删除的会话里写
    if (isStreaming) get().stopStreaming()

    const remaining = conversations.filter((c) => c.id !== id)
    const nextMessages = { ...messagesByChat }
    delete nextMessages[id]

    // 全删完：补一个「新对话」，防止界面上没有任何会话
    if (remaining.length === 0) {
      const newId = crypto.randomUUID()
      set({
        conversations: [{ id: newId, title: '新对话', updatedAt: Date.now() }],
        messagesByChat: nextMessages,
        currentChatId: newId,
      })
      return
    }

    set({
      conversations: remaining,
      messagesByChat: nextMessages,
      // 删的是当前会话才换指针，否则保持不动
      currentChatId: currentChatId === id ? remaining[0].id : currentChatId,
    })
  },

  // 切换页面
  // 谁调用：Sidebar 导航、MessageInput 技能按钮
  // 改了什么：只改 activePage，右侧就会换成对应组件
  setActivePage: (page) => set({ activePage: page }),

  // 展开 / 收起侧栏
  // 谁调用：MessageList 的 ☰ 按钮、窄屏遮罩
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  // 直接设定侧栏开合（窄屏选中会话后要自动收起）
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  // 停止生成
  // 谁调用：MessageInput 的「■」按钮
  // 改了什么：清掉定时器 + 解锁；已输出的部分保留
  stopStreaming: () => {
    const { timerId } = get()
    if (timerId) clearInterval(timerId)
    set({ timerId: null, isStreaming: false })
  },

  // 发消息（整个流程分四步）
  // 谁调用：MessageInput 的 handleSend
  // 改了什么：追加两条消息 + 更新会话时间标题 + 打字机逐字填充
  sendMessage: (text) => {
    // ---- 第 1 步：校验输入 ----
    const content = text.trim()
    if (!content) return

    // ---- 第 2 步：读当前状态 + 上锁 ----
    // 注意：这里必须用 get()，不能用外部变量
    // 因为 store 里这个函数只创建一次，闭包拿不到最新值
    const { currentChatId, isStreaming } = get()
    if (isStreaming) return // 正在生成，拒绝新的发送

    set({ isStreaming: true }) // 上锁：按钮变灰、回车失效

    const userId = crypto.randomUUID()
    const replyId = crypto.randomUUID()

    // ---- 第 3 步：一次更新两处 ----
    // ① messagesByChat：往当前会话末尾追加 [用户消息, 空的助手消息]
    // ② conversations ：更新时间（用于置顶）和标题（首次发言时改名）
    set((state) => ({
      messagesByChat: {
        ...state.messagesByChat,
        [currentChatId]: [
          ...(state.messagesByChat[currentChatId] ?? []),
          { id: userId, role: 'user', content },
          { id: replyId, role: 'assistant', content: '' },
        ],
      },
      conversations: state.conversations
        .map((c) =>
          c.id === currentChatId
            ? {
                ...c,
                updatedAt: Date.now(),
                title: c.title === '新对话' ? content.slice(0, 15) : c.title,
              }
            : c,
        )
        .sort((a, b) => b.updatedAt - a.updatedAt),
    }))

    // 第 4 步：打字机 ----
    // 每 30ms 让 i 加 1，把助手消息的 content 换成「完整文本的前 i 个字」
    // i 超过总字数 → 关闭定时器 + 解锁 isStreaming
    // 演示文本故意写成 Markdown，用来观察渲染效果
    const fullText =
      '### 三层结构\n\n- **左边**：固定宽度 `w-64`\n- **中间**：吃掉剩余宽度 `flex-1`\n- **底部**：输入框固定在下方\n\n> 提示：长内容记得加 `min-w-0`，否则会把容器撑破。\n\n```jsx\n<div className="flex h-screen">\n  <Sidebar />\n  <main className="flex-1 min-w-0" />\n</div>\n```'
    let i = 0
    const timer = setInterval(() => {
      // 防御检查：如果这段时间里被 stopStreaming 停掉了，就别再改数据
      if (!get().isStreaming) {
        clearInterval(timer)
        return
      }

      i += 1
      if (i > fullText.length) {
        clearInterval(timer)
        set({ timerId: null, isStreaming: false })
        return
      }
      set((state) => ({
        messagesByChat: {
          ...state.messagesByChat,
          [currentChatId]: (state.messagesByChat[currentChatId] ?? []).map((m) =>
            m.id === replyId ? { ...m, content: fullText.slice(0, i) } : m,
          ),
        },
      }))
    }, 30)

    // 把定时器 id 存进 store，好让 stopStreaming 能拿到它
    set({ timerId: timer })
  },
}))
