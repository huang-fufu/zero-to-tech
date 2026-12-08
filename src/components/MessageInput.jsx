import { useEffect, useRef, useState } from 'react'
import { useChatStore } from '../store/chatStore'

const SKILL_ITEMS = [
  // key 必须和 App.jsx 的 Pages 表对上
  // 第一个用 'assistant' 而不是 'chat'，这样在聊天页时它能正确高亮
  { key: 'assistant', label: '对话' },
  { key: 'project', label: '项目' },
  { key: 'video', label: '视频生成' },
  { key: 'write', label: '帮我写作' },
  { key: 'image', label: '图片生成' },
  { key: 'music', label: '音乐生成' },
  { key: 'transcribe', label: '录音转写' },
  { key: 'more-skills', label: '更多技能' },
]

// 不需要 props：发送、生成状态、导航都从 store 取
function MessageInput() {
  // ↓↓↓ 从 store 取 ↓↓↓
  const sendMessage = useChatStore((s) => s.sendMessage)
  const stopStreaming = useChatStore((s) => s.stopStreaming)
  const isStreaming = useChatStore((s) => s.isStreaming)
  const activePage = useChatStore((s) => s.activePage) // 用于技能按钮高亮
  const setActivePage = useChatStore((s) => s.setActivePage)

  const [text, setText] = useState('') // 输入框内容仍是组件自己的状态
  const textareaRef = useRef(null)

  // 输入法是否正在「组词」中（打拼音还没选字时）
  // 用 ref 而不是 useState：这里只是给事件回调看，不需要触发重渲染
  const isComposing = useRef(false)

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [text])

  function handleSend() {
    if (isStreaming) return
    if (!text.trim()) return
    sendMessage(text) // 以前是 onSend(text)
    setText('')
  }

  return (
    <div className="shrink-0 bg-white px-6 pb-5 pt-2">
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-sm transition-colors focus-within:border-slate-300">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onCompositionStart={() => {
            isComposing.current = true // 开始打拼音
          }}
          onCompositionEnd={() => {
            isComposing.current = false // 选完字，组词结束
          }}
          onKeyDown={(e) => {
            // 组词期间的回车是用来「选字」的，不能当成发送
            if (isComposing.current || e.nativeEvent.isComposing) return

            if (e.key === 'Enter' && !e.shiftKey && !isStreaming) {
              e.preventDefault()
              handleSend()
            }
          }}
          placeholder="发消息或按住空格说话..."
          className="block w-full resize-none bg-transparent px-4 pt-3 text-sm leading-6 text-slate-700 outline-none placeholder:text-slate-400"
        />

        <div className="h-px bg-slate-200/70" />

        <div className="flex items-center gap-1 overflow-x-auto px-2 pb-2 pt-1.5">
          <button
            type="button"
            aria-label="更多"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100"
          >
            +
          </button>

          <div className="mx-1 h-4 w-px shrink-0 bg-slate-200" />

          {/* 技能按钮单独包一层：窄屏时可以横向滚动，不影响右侧发送按钮 */}
          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
            {SKILL_ITEMS.map((item) => {
              // 当前页和按钮 key 相同 → 高亮
              const isActive = activePage === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActivePage(item.key)}
                  className={`flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[13px] transition-colors ${
                    isActive
                      ? 'bg-slate-100 font-medium text-slate-900'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          <div className="flex shrink-0 items-center gap-1 pl-2">
            <span className="hidden px-1 text-[13px] text-slate-500 sm:inline">快速</span>
            <button
              type="button"
              aria-label="语音输入"
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100"
            >
              麦
            </button>
            <button
              type="button"
              // 生成中点是「停止」，否则是「发送」
              onClick={isStreaming ? stopStreaming : handleSend}
              // 生成中永远可点（用来停止）；没生成时必须有内容才能点
              disabled={!isStreaming && !text.trim()}
              aria-label={isStreaming ? '停止生成' : '发送'}
              className="ml-1 flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isStreaming ? '■' : '↑'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MessageInput
