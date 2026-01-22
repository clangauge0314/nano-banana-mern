interface Chat {
  id: string
  title: string
  lastMessage: string
  timestamp: string
}

interface ChatListProps {
  chats: Chat[]
  selectedChatId: string | null
  onSelectChat: (chatId: string) => void
  onNewChat: () => void
  onDeleteChat: (chatId: string) => void
}

function ChatList({ chats, selectedChatId, onSelectChat, onNewChat, onDeleteChat }: ChatListProps) {
  return (
    <div className="h-full flex flex-col bg-black border-r border-gray-900">
      <div className="p-3 md:p-4 border-b border-gray-900 hidden md:block">
        <button
          onClick={onNewChat}
          className="w-full px-3 md:px-4 py-2 bg-white text-black rounded-lg font-semibold hover:bg-gray-200 transition-colors text-sm md:text-base"
        >
          + 새 채팅
        </button>
      </div>
      <div className="p-3 md:p-4 border-b border-gray-900 md:hidden">
        <button
          onClick={onNewChat}
          className="w-full px-3 py-2 bg-white text-black rounded-lg font-semibold hover:bg-gray-200 transition-colors text-sm"
        >
          + 새 채팅
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {chats.length === 0 ? (
          <div className="p-4 text-center text-gray-500 text-sm">
            채팅이 없습니다
          </div>
        ) : (
          chats.map((chat) => (
            <div
            key={chat.id}
              className={`group relative flex items-center border-b border-gray-900 hover:bg-gray-900 transition-colors ${
              selectedChatId === chat.id ? 'bg-gray-900' : ''
            }`}
          >
              <button
                onClick={() => onSelectChat(chat.id)}
                className="flex-1 text-left p-3 md:p-4 min-w-0"
              >
                <div className="text-white font-medium mb-1 text-sm md:text-base truncate" title={chat.title}>
                  {chat.title || '제목 없음'}
                </div>
                <div className="text-gray-400 text-xs md:text-sm truncate" title={chat.lastMessage}>
                  {chat.lastMessage || '메시지가 없습니다'}
                </div>
                <div className="text-gray-500 text-xs mt-1 truncate">{chat.timestamp}</div>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  if (confirm('이 채팅을 삭제하시겠습니까?')) {
                    onDeleteChat(chat.id)
                  }
                }}
                className={`p-2 md:p-3 text-gray-500 hover:text-red-400 transition-colors flex-shrink-0 ${
                  selectedChatId === chat.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                }`}
                title="채팅 삭제"
              >
                <svg
                  className="w-4 h-4 md:w-5 md:h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
          </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default ChatList

