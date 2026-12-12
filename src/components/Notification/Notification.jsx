import { useEffect } from 'react'
import './Notification.css'

export default function Notification({ type = 'success', message, onClose, duration = 4000 }) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [message, duration, onClose])

  return (
    <div className={`notification ${type}`} role="alert">
      <span>{message}</span>
      <button type="button" aria-label="Close" onClick={onClose}>
        ×
      </button>
    </div>
  )
}
