import styles from '../css/ResponseDisplay.module.css'
import type { ChatMessageDto } from '../dto'

type ResponseDisplayProps = {
  error: string | null
  messages: ChatMessageDto[]
  /** 스트리밍 중일 때 마지막 assistant 메시지 뒤에 커서 표시 */
  isStreaming?: boolean
}

export function ResponseDisplay({ error, messages, isStreaming = false }: ResponseDisplayProps) {
  return (
    <>
      {error && <div className={styles.error}>{error}</div>}

      {messages.length > 0 && (
        <div className={styles.messageList}>
          {messages.map((msg, i) => {
            const isLast = i === messages.length - 1
            const showCursor = isStreaming && isLast && msg.role === 'assistant'
            return (
              <div
                key={i}
                className={
                  msg.role === 'user' ? styles.messageUser : styles.messageAssistant
                }
              >
                <span className={styles.messageRole}>
                  {msg.role === 'user' ? '나' : 'Assistant'}
                </span>
                <pre className={styles.messageText}>
                  {msg.content}
                  {showCursor && <span className={styles.streamCursor} />}
                </pre>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
