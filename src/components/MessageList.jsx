import { useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import CodeBlock from './CodeBlock'
import { useChatStore } from '../store/chatStore'

// 自定义 Markdown 渲染规则（放组件外，避免每次渲染重建）
const markdownComponents = {
  // 行内代码和代码块都走这里，靠 className 里的 language-xxx 区分
  code({ className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || '')

    // 没有语言标记 → 行内代码，保持原样
    if (!match) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      )
    }

    // 有语言标记 → 代码块，交给 CodeBlock 高亮
    // 末尾的换行要去掉，否则会多出一个空行
    return <CodeBlock language={match[1]} code={String(children).replace(/\n$/, '')} />
  },
  // ReactMarkdown 默认会给代码块套一层 <pre>，这里拆掉，避免嵌套两层
  pre({ children }) {
    return <>{children}</>
  },
}

function MessageList({ messages }) {
  const isStreaming = useChatStore((s) => s.isStreaming) // 生成中才显示光标
  const toggleSidebar = useChatStore((s) => s.toggleSidebar) // ☰ 按钮用
  const bottomRef = useRef(null)
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages])
  return (
    <div className="flex-1 flex flex-col min-h-0 bg-white">
      <header className="shrink-0 grid grid-cols-3 items-center border-b border-slate-200/70 px-4 py-2">
        {/*左*/}
        <div className="flex gap-1">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="展开或收起侧栏"
            className="rounded-md px-1 text-slate-500 hover:bg-slate-100"
          >
            ☰
          </button>
        </div>
        {/*中*/}
        <div className="min-w-0 text-center">
          <h1 className="truncate text-sm font-medium text-slate-900">功能用途</h1>
          <p className="truncate text-[11px] text-slate-400">AI 生成可能有误 请核实</p>
        </div>
        {/*右*/}
        <div className="flex justify-end gap-1">
          <button
            type="button"
            aria-label="更多"
            className="rounded-md px-1 text-slate-400 hover:bg-slate-100"
          >
            ···
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto min-h-0 px-6 py-5">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            还没有消息，发一条试试
          </div>
        ) : (
          <div className="mx-auto flex max-w-3xl flex-col gap-6">
            {messages.map((msg, idx) =>
              msg.role === 'user' ? (
                <div key={msg.id} className="flex justify-end">
                  <p className="max-w-[80%] min-w-0 break-words rounded-2xl rounded-br-md bg-slate-100 px-4 py-2.5 text-sm leading-6 text-slate-800">
                    {msg.content}
                  </p>
                </div>
              ) : (
                <div key={msg.id} className="min-w-0">
                  {/* 助手消息按 Markdown 渲染：
                      prose 自动处理标题/列表/代码块排版
                      prose-sm 小一号字号，prose-slate 用 slate 色系
                      max-w-none 解除 prose 自带的宽度限制（不加会挤成窄条）
                      remarkGfm 支持表格、删除线、任务列表 */}
                  <div className="prose prose-sm prose-slate max-w-none break-words prose-code:rounded prose-code:bg-slate-100 prose-code:px-1 prose-code:py-0.5">
                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                      {msg.content}
                    </ReactMarkdown>
                    {/* 光标：只有「正在生成」且「是最后一条」才显示 */}
                    {isStreaming && idx === messages.length - 1 && (
                      <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse rounded-sm bg-slate-400 align-middle" />
                    )}
                  </div>
                </div>
              ),
            )}
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}

export default MessageList
