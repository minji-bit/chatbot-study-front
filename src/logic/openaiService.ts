import axios from 'axios'
import type { ChatCompletionRequestDto, ChatCompletionResponseDto } from '../dto'

function getApiBaseUrl(): string {
  const url = import.meta.env.VITE_API_BASE_URL
  if (!url) {
    throw new Error('API 서버 주소가 설정되지 않았습니다. .env 파일에 VITE_API_BASE_URL를 추가하세요.')
  }
  return url.replace(/\/$/, '')
}

function buildRequestBody(userMessage: string, loadedAt?: Date): ChatCompletionRequestDto {
  const body: ChatCompletionRequestDto = {
    message: userMessage.trim(),
  }
  if (loadedAt != null) {
    body.timestamp = loadedAt.toISOString()
  }
  return body
}

export async function sendChatMessage(
  userMessage: string,
  loadedAt?: Date
): Promise<string> {
  const baseUrl = getApiBaseUrl()
  const url = `${baseUrl}/openai/rag`
  const body = buildRequestBody(userMessage, loadedAt)

  const res = await axios.post<ChatCompletionResponseDto>(url, body)

  if (res.status !== 200) {
    throw new Error(`API 오류: ${res.status}`)
  }

  const data = res.data
  return data.content ?? data.message ?? '(응답 없음)'
}

/** 스트리밍 응답: onChunk가 각 텍스트 조각마다 호출됨 */
export async function sendChatMessageStream(
  userMessage: string,
  loadedAt: Date | undefined,
  onChunk: (text: string) => void
): Promise<void> {
  const baseUrl = getApiBaseUrl()
  const url = `${baseUrl}/openai/rag/stream`
  const body = buildRequestBody(userMessage, loadedAt)

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}))
    const msg = errData.message ?? errData.error ?? `API 오류: ${res.status}`
    throw new Error(typeof msg === 'string' ? msg : String(msg))
  }

  const reader = res.body?.getReader()
  if (!reader) throw new Error('스트리밍을 지원하지 않습니다.')

  const decoder = new TextDecoder()
  let buffer = ''

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })

      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed) continue
        // SSE: "data: {...}"
        const dataMatch = trimmed.startsWith('data:') ? trimmed.slice(5).trim() : trimmed
        if (dataMatch === '[DONE]') continue
        try {
          const obj = JSON.parse(dataMatch) as {
            content?: string
            text?: string
            delta?: string
            choices?: Array<{ delta?: { content?: string } }>
          }
          const chunk =
            obj.choices?.[0]?.delta?.content ??
            obj.content ??
            obj.text ??
            obj.delta ??
            ''
          if (chunk) onChunk(chunk)
        } catch {
          // JSON 아님 무시
        }
      }
    }
    if (buffer.trim()) {
      try {
        const obj = JSON.parse(buffer.trim()) as {
          content?: string
          text?: string
          delta?: string
          choices?: Array<{ delta?: { content?: string } }>
        }
        const chunk =
          obj.choices?.[0]?.delta?.content ??
          obj.content ??
          obj.text ??
          obj.delta ??
          ''
        if (chunk) onChunk(chunk)
      } catch {
        // ignore
      }
    }
  } finally {
    reader.releaseLock()
  }
}
