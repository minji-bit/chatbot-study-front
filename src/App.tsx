import { useState, useCallback } from 'react'
import { SearchInput, ResponseDisplay, type ChatMessageDto } from './components'
import { sendChatMessageStream } from './logic'
import './App.css'

function App() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessageDto[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loadedAt, setLoadedAt] = useState<Date | null>(null)

  const handleSubmit = useCallback(async () => {
    if (!input.trim()) return

    const userContent = input.trim()
    setInput('')
    setLoading(true)
    setError(null)

    setMessages((prev) => [
      ...prev,
      { role: 'user', content: userContent },
      { role: 'assistant', content: '' },
    ])

    const appendToLastAssistant = (chunk: string) => {
      setMessages((prev) => {
        const next = [...prev]
        const last = next[next.length - 1]
        if (last?.role === 'assistant') {
          next[next.length - 1] = { ...last, content: last.content + chunk }
        }
        return next
      })
    }

    try {
      await sendChatMessageStream(
        userContent,
        loadedAt ?? undefined,
        appendToLastAssistant
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : '요청 중 오류가 발생했습니다.')
      setMessages((prev) => {
        const next = [...prev]
        if (next[next.length - 1]?.role === 'assistant' && next[next.length - 1].content === '') {
          next[next.length - 1] = { role: 'assistant', content: '(응답을 받지 못했습니다.)' }
        }
        return next
      })
    } finally {
      setLoading(false)
    }
  }, [input, loadedAt])

  const isStreaming = loading && messages[messages.length - 1]?.role === 'assistant'

  return (
    <div className="app">
      <h1 className="appTitle">AI Chatbot</h1>
      
      <div className="appMessages">
        <ResponseDisplay error={error} messages={messages} isStreaming={isStreaming} />
      </div>

      <div className="appInput">
        <SearchInput
          value={input}
          onChange={setInput}
          onSubmit={handleSubmit}
          loading={loading}
          onLoadTimeCapture={setLoadedAt}
        />
      </div>
    </div>
  )
}

export default App
