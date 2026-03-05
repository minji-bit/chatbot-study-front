import { useEffect } from 'react'
import styles from '../css/SearchInput.module.css'

type SearchInputProps = {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  loading?: boolean
  placeholder?: string
  submitLabel?: string
  /** 마운트(새로고침) 시점 시간을 부모에게 전달하는 콜백 */
  onLoadTimeCapture?: (loadedAt: Date) => void
}

export function SearchInput({
  value,
  onChange,
  onSubmit,
  loading = false,
  placeholder = '메시지를 입력하세요...',
  submitLabel = 'Submit',
  onLoadTimeCapture,
}: SearchInputProps) {
  useEffect(() => {
    onLoadTimeCapture?.(new Date())
    console.log('현재 시간 전달:', new Date())
  }, [])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSubmit()
    }
  }

  return (
    <div className={styles.inputRow}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={loading}
        className={styles.textField}
      />
      <button
        type="button"
        onClick={onSubmit}
        disabled={loading || !value.trim()}
        className={styles.submitBtn}
      >
        {loading ? '전송 중...' : submitLabel}
      </button>
    </div>
  )
}
