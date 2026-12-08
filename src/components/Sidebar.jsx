import { useChatStore } from '../store/chatStore'

const NAV_ITEMS = [
  { key: 'assistant', label: '助理', badge: 'BETA' },
  { key: 'experts', label: '专家·技能·连接器' },
  { key: 'scheduled', label: '定时任务' },
  { key: 'library', label: '资料库' },
  { key: 'discover', label: '发现' },
]

const ICON_PATHS = {
  assistant: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />,
  experts: <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" />,
  scheduled: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5l3 2" />
    </>
  ),
  library: (
    <>
      <path d="M4 4h6v16H4z" />
      <path d="M14 4h6v16h-6z" />
    </>
  ),
  discover: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2.2 5-5 2.2 2.2-5z" />
    </>
  ),
}

function formatTime(ts) {
  const diff = Date.now() - ts
  const min = 60 * 1000
  const hour = 60 * min
  const day = 24 * hour

  if (diff < min) return '刚刚'
  if (diff < hour) return `${Math.floor(diff / min)} 分钟前`
  if (diff < day) return `${Math.floor(diff / hour)} 小时前`
  if (diff < 7 * day) return `${Math.floor(diff / day)} 天前`

  const d = new Date(ts)
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日`
}

// 不需要任何 props：导航状态和动作都从 store 取
function Sidebar() {
  // ↓↓↓ 从 store 取：数据 + 动作 ↓↓↓
  const activePage = useChatStore((s) => s.activePage) // 当前页（导航高亮）
  const setActivePage = useChatStore((s) => s.setActivePage) // 切换页面
  const conversations = useChatStore((s) => s.conversations) // 会话列表
  const currentChatId = useChatStore((s) => s.currentChatId) // 当前选中
  const createChat = useChatStore((s) => s.createChat) // 新建动作
  const selectChat = useChatStore((s) => s.selectChat) // 切换动作
  const deleteChat = useChatStore((s) => s.deleteChat) // 删除动作
  const sidebarOpen = useChatStore((s) => s.sidebarOpen) // 侧栏是否展开
  const setSidebarOpen = useChatStore((s) => s.setSidebarOpen) // 收起侧栏

  return (
    <aside
      className={`${
        sidebarOpen ? 'flex' : 'hidden'
      } absolute inset-y-0 left-0 z-30 w-64 shrink-0 flex-col border-r border-slate-200 bg-slate-50 md:static md:z-auto`}
    >
      <div className="shrink-0 px-3 pt-3 pb-2">
        <div className="mb-3 flex items-center gap-2 px-1">
          <div className="h-5 w-5 rounded-md bg-slate-900" />
          <span className="text-sm font-semibold text-slate-800">AI Chat</span>
        </div>

        <button
          type="button"
          // 以前是调 props 的 onCreateChat，现在自己调 store + 切回助理页
          onClick={() => {
            createChat()
            setActivePage('assistant')
            setSidebarOpen(false) // 窄屏下选完就收起，把空间让给内容区
          }}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200/60"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          新建对话
        </button>
      </div>

      <div className="shrink-0 px-2 pb-1">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.key
            return (
              <li key={item.key}>
                <button
                  type="button"
                  onClick={() => setActivePage(item.key)}
                  className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/70'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {ICON_PATHS[item.key]}
                  </svg>

                  {item.label}

                  {item.badge && (
                    <span className="ml-auto rounded bg-slate-200/80 px-1.5 text-[11px] font-medium text-slate-500">
                      {item.badge}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="flex-1 overflow-y-auto min-h-0 px-2 pb-2">
        <div className="px-2 pt-3 pb-1 text-[11px] font-medium tracking-wide text-slate-400">
          最近
        </div>

        <ul className="space-y-0.5">
          {conversations.map((conv) => {
            const isActive = conv.id === currentChatId

            return (
              <li key={conv.id}>
                {/* group：鼠标悬停在这一行时，让内部的 × 按钮显形 */}
                <div className="group relative">
                  <button
                    type="button"
                    // 以前调 props 的 onSelectChat，现在自己调 store
                    onClick={() => {
                      selectChat(conv.id)
                      setActivePage('assistant')
                      setSidebarOpen(false) // 窄屏下选完就收起
                    }}
                    className={`flex w-full items-center gap-2 rounded-lg py-2 pl-2 pr-8 text-left transition-colors ${
                      isActive
                        ? 'bg-white shadow-sm ring-1 ring-slate-200/70'
                        : 'hover:bg-slate-200/60'
                    }`}
                  >
                    <span
                      className={`min-w-0 flex-1 truncate text-sm ${
                        isActive ? 'font-medium text-slate-900' : 'text-slate-600'
                      }`}
                    >
                      {conv.title}
                    </span>

                    <span className="shrink-0 text-[11px] text-slate-400">
                      {formatTime(conv.updatedAt)}
                    </span>
                  </button>

                  {/* 删除按钮：平时透明，悬停才出现；z-10 保证盖在时间文字上方 */}
                  <button
                    type="button"
                    aria-label={`删除会话 ${conv.title}`}
                    onClick={(e) => {
                      e.stopPropagation() // 防止冒泡触发父级的选择会话
                      deleteChat(conv.id)
                    }}
                    className="absolute right-1 top-1/2 z-10 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-xs text-slate-400 opacity-0 transition-opacity hover:bg-slate-200 hover:text-slate-700 focus:opacity-100 group-hover:opacity-100"
                  >
                    ×
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="shrink-0 flex items-center gap-2 border-t border-slate-200/70 p-3">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-300 text-[11px] font-medium text-slate-700">
          王
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-slate-800">元神大王</p>
          <p className="text-[11px] text-slate-400">免费</p>
        </div>
        <button className="shrink-0 rounded-md px-1.5 py-0.5 text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-600">
          ···
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
