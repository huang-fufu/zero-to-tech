import MessageList from '../components/MessageList'
import MessageInput from '../components/MessageInput'
import { useChatStore } from '../store/chatStore'

// 不需要 props：消息和导航都从 store 取
function ChatPage() {
  // ↓↓↓ 新增：消息从 store 推导出来，不再从 props 收 ↓↓↓
  const currentChatId = useChatStore((s) => s.currentChatId)
  const messagesByChat = useChatStore((s) => s.messagesByChat)
  const messages = messagesByChat[currentChatId] ?? []

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <MessageList messages={messages} />
      <MessageInput />
    </div>
  )
}

export default ChatPage
