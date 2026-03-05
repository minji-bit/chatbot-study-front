/** POST /api/chat/completions 요청 body */
export interface ChatCompletionRequestDto {
  message: string
  timestamp?: string
}

/** POST /api/chat/completions 응답 (백엔드 필드에 맞게 조정) */
export interface ChatCompletionResponseDto {
  content?: string
  message?: string
}
