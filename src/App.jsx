import { useEffect } from 'react'
import Sidebar from './components/Sidebar'
import ChatPage from './pages/ChatPage'
import DiscoverPage from './pages/DiscoverPage'
import ExpertsPage from './pages/ExpertsPage'
import LibraryPage from './pages/LibraryPage'
import ScheduledPage from './pages/ScheduledPage'
import ImagePage from './pages/ImagePage'
import MoreSkillPage from './pages/MoreSkillPage'
import MusicPage from './pages/MusicPage'
import ProjectPage from './pages/ProjectPage'
import TranscribePage from './pages/TranscribePage'
import VideoPage from './pages/VideoPage'
import WritePage from './pages/WritePage'
import { STORAGE_KEY, useChatStore } from './store/chatStore'

// 页面映射表：导航 key → 组件
// key 必须和 Sidebar 的 NAV_ITEMS、MessageInput 的 SKILL_ITEMS 里的 key 对上
const Pages = {
  assistant: ChatPage,
  experts: ExpertsPage,
  scheduled: ScheduledPage,
  library: LibraryPage,
  discover: DiscoverPage,
  image: ImagePage,
  'more-skills': MoreSkillPage,
  music: MusicPage,
  project: ProjectPage,
  transcribe: TranscribePage,
  video: VideoPage,
  write: WritePage,
}

// App 现在只负责三件事：
//   ① 页面路由：activePage → Pages 表 → 渲染对应组件
//   ② 布局骨架：左边 Sidebar + 右边主内容区
//   ③ 持久化：把 store 的数据写进 localStorage
function App() {
  // ===== ① 当前页面（存在 store 里，多个组件共用）=====
  const activePage = useChatStore((s) => s.activePage)

  // ===== ② 订阅 store 的两份数据 =====
  // App 自己不用它们渲染，只是为了下面的 useEffect 能感知"数据变了"
  const conversations = useChatStore((s) => s.conversations)
  const messagesByChat = useChatStore((s) => s.messagesByChat)

  // 窄屏遮罩需要知道侧栏开没开，也要能点一下关掉
  const sidebarOpen = useChatStore((s) => s.sidebarOpen)
  const setSidebarOpen = useChatStore((s) => s.setSidebarOpen)

  // ===== ③ 持久化 =====
  // conversations 或 messagesByChat 一变，就把它们打包写回 localStorage
  // 读取在 chatStore.js 的 loadState() 里
  // 以后换成 zustand 的 persist 中间件，这两行订阅 + 这个 effect 都能删掉
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ conversations, messagesByChat }))
  }, [conversations, messagesByChat])

  // ===== ④ 查表：把 key 映射成组件 =====
  // ?? ChatPage 是兜底：key 不存在时显示聊天页，避免白屏
  const CurrentPage = Pages[activePage] ?? ChatPage

  return (
    // 布局骨架：h-screen 撑满窗口，flex 让左右并排
    // relative：让窄屏下的侧栏遮罩能相对这里定位
    <div className="relative h-screen flex bg-slate-100">
      {/* 窄屏遮罩：侧栏展开时盖住内容区，点一下收起侧栏（md 以上不显示） */}
      {sidebarOpen && (
        <div
          className="absolute inset-0 z-20 bg-slate-900/30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* 左侧固定宽度（w-64 写在 Sidebar 内部） */}
      {/* 不传任何 props：导航状态和动作都在 store 里 */}
      <Sidebar />

      {/* 右侧主内容区，渲染 Pages 表里对应的组件 */}
      {/* 不传任何 props：页面组件自己从 store 取需要的东西 */}
      <CurrentPage />
    </div>
  )
}

export default App
