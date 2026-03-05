/** 대화 목록에 쓰이는 메시지 (UI) */
export interface ChatMessageDto {
  role: 'user' | 'assistant'
  content: string
}
