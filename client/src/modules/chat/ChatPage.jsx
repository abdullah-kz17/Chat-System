import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Sidebar } from './Sidebar'

const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost'
const apiBase = import.meta.env.VITE_API_URL || `http://${host}:8000`
const wsBase = import.meta.env.VITE_WS_URL || `ws://${host}:8000`

export function ChatPage() {
  const { roomName } = useParams()
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [isReady, setIsReady] = useState(false)
  const [typingUsers, setTypingUsers] = useState({})
  const userId = localStorage.getItem('userId') || 'guest'
  const listRef = useRef(null)
  const wsRef = useRef(null)
  const readyRef = useRef(false)
  const queueRef = useRef([])
  const reconnectTimerRef = useRef(null)

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const resRooms = await fetch(`${apiBase}/api/rooms/`)
        const rooms = await resRooms.json()
        const room = rooms.find(r => r.name === roomName)
        if (room) {
          const res = await fetch(`${apiBase}/api/rooms/${room.id}/messages/`)
          const data = await res.json()
          setMessages(data)
        }
      } catch {
        // network error; ignore and let realtime messages populate
      }
    }
    loadHistory()
  }, [roomName])

  useEffect(() => {
    let backoff = 500
    const connect = () => {
      const qs = `?userId=${encodeURIComponent(userId)}`
      const ws = new WebSocket(`${wsBase}/ws/chat/${encodeURIComponent(roomName)}/${qs}`)
      wsRef.current = ws

      ws.onopen = () => {
        readyRef.current = true
        setIsReady(true)
        backoff = 500
        // Flush queued messages
        while (queueRef.current.length > 0 && readyRef.current) {
          const data = queueRef.current.shift()
          try { ws.send(data) } catch { queueRef.current.unshift(data); break }
        }
      }

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)
          if (msg.__event === 'typing') {
            const uid = msg.user_id
            if (uid && uid !== userId) {
              setTypingUsers((prev) => ({ ...prev, [uid]: Date.now() }))
              // auto-clear after 2s
              setTimeout(() => {
                setTypingUsers((prev) => {
                  const copy = { ...prev }
                  delete copy[uid]
                  return copy
                })
              }, 2000)
            }
            return
          }
          if (msg.__event === 'presence') {
            // presence basic indicator handled in header (optional future)
            return
          }
          setMessages((prev) => [...prev, msg])
        } catch { /* noop */ }
      }

      ws.onclose = () => {
        readyRef.current = false
        setIsReady(false)
        // Attempt reconnect
        const delay = Math.min(backoff, 5000)
        backoff = Math.min(backoff * 2, 5000)
        reconnectTimerRef.current = setTimeout(connect, delay)
      }

      ws.onerror = () => {
        // let onclose handle reconnection; avoid double-closing during handshake
        void 0
      }
    }

    // small delay to avoid StrictMode-like double runs or immediate close
    reconnectTimerRef.current = setTimeout(connect, 200)
    return () => {
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current)
        reconnectTimerRef.current = null
      }
      if (wsRef.current) {
        try { wsRef.current.onopen = wsRef.current.onmessage = wsRef.current.onclose = wsRef.current.onerror = null } catch { /* noop */ }
        try { wsRef.current.close() } catch { /* noop */ }
        wsRef.current = null
      }
      readyRef.current = false
      setIsReady(false)
      queueRef.current = []
    }
  }, [roomName, userId])

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages])

  const sendMessage = (e) => {
    e.preventDefault()
    const content = text.trim()
    if (!content) return
    const payload = JSON.stringify({ userId, content })
    // no optimistic add; rely on server echo to avoid duplicates
    if (readyRef.current && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      try { wsRef.current.send(payload) } catch {
        queueRef.current.push(payload)
        // try reconnect sooner
        if (wsRef.current) { try { wsRef.current.close() } catch { /* noop */ } }
      }
    } else {
      queueRef.current.push(payload)
    }
    setText('')
  }

  // typing indicator
  const onTyping = (e) => {
    const value = e.target.value
    setText(value)
    if (!value) return
    const payload = JSON.stringify({ action: 'typing', userId })
    if (readyRef.current && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      try { wsRef.current.send(payload) } catch { /* noop */ }
    }
  }

  return (
    <div className="h-full grid grid-cols-[20rem_1fr] min-h-0">
      <Sidebar />
      <div className="h-full grid grid-rows-[auto_1fr_auto] min-h-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-base-300 flex items-center justify-between bg-base-100/80 backdrop-blur">
          <div className="flex items-center gap-3 min-w-0">
            <div className="avatar placeholder">
              <div className="w-9 rounded-xl bg-primary text-primary-content text-xs flex items-center justify-center">{roomName?.slice(0,2).toUpperCase()}</div>
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-lg truncate">{roomName}</div>
              <div className="text-[11px] opacity-70 truncate">{Object.keys(typingUsers).length > 0 ? `${Object.keys(typingUsers).join(', ')} typing...` : 'Connected'}</div>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs opacity-70">
            <span className={`w-2 h-2 rounded-full ${isReady ? 'bg-green-500' : 'bg-gray-400'}`} />
            {isReady ? 'Live' : 'Reconnecting…'}
          </div>
        </div>
        <div ref={listRef} className="overflow-y-auto p-6 space-y-3 bg-base-200 min-h-0">
          {messages.map((m, idx) => {
            const mine = m.user_id === userId
            return (
              <div key={(m.id || 'local') + ':' + (m.created_at || idx)} className={`chat ${mine ? 'chat-end' : 'chat-start'}`}>
                <div className="chat-image avatar">
                  <div className="w-8 rounded-xl bg-primary text-primary-content flex items-center justify-center text-xs">
                    {(m.user_id || '?').slice(0,2).toUpperCase()}
                  </div>
                </div>
                <div className="chat-header opacity-60 text-xs mb-1">
                  {m.user_id} <time className="ml-1">{m.created_at ? new Date(m.created_at).toLocaleTimeString() : ''}</time>
                </div>
                <div className={`chat-bubble ${mine ? 'chat-bubble-primary' : 'bg-base-100'}`}>{m.content}</div>
              </div>
            )
          })}
        </div>
        <form onSubmit={sendMessage} className="p-3 border-t border-base-300 bg-base-100">
          <div className="flex gap-2 items-end">
            <label className="input input-bordered flex items-center gap-2 flex-1">
              <input className="grow" placeholder={isReady ? 'Message' : 'Connecting…'} value={text} onChange={onTyping} disabled={!isReady} />
              <div className="text-xs opacity-60 pr-1">{text.length > 0 ? `${text.length}` : ''}</div>
            </label>
            <button disabled={!isReady} className={`btn ${isReady ? 'btn-primary' : 'btn-disabled'}`}>Send</button>
          </div>
        </form>
      </div>
    </div>
  )
}



