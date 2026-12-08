import { useState } from 'react'
import { Highlight, themes } from 'prism-react-renderer'

// 代码块：语法高亮 + 右上角复制按钮
// language 来自 Markdown 里的 ```jsx 标记
function CodeBlock({ code, language }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500) // 1.5 秒后恢复成「复制」
    } catch {
      // 浏览器不允许访问剪贴板时（非 https 或没授权），静默失败
    }
  }

  return (
    // not-prose：告诉 prose 别管这一块，样式完全由这里控制
    <div className="not-prose relative my-4">
      <button
        type="button"
        onClick={handleCopy}
        aria-label="复制代码"
        className="absolute right-2 top-2 z-10 rounded-md bg-white/10 px-2 py-1 text-[11px] text-slate-200 transition-colors hover:bg-white/20"
      >
        {copied ? '已复制' : '复制'}
      </button>

      <Highlight theme={themes.vsDark} code={code} language={language}>
        {({ style, tokens, getLineProps, getTokenProps }) => (
          <pre
            // pt-9 给顶部按钮留出空间，避免遮住第一行代码
            className="overflow-x-auto rounded-lg p-4 pt-9 text-[13px] leading-6"
            style={{ ...style, margin: 0 }}
          >
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                {line.map((token, key) => (
                  <span key={key} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  )
}

export default CodeBlock
