import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost'
const apiBase = import.meta.env.VITE_API_URL || `http://${host}:8000`

export function Sidebar() {
  const { roomName } = useParams()
  const [rooms, setRooms] = useState([])
  const [query, setQuery] = useState('')
  const [newRoom, setNewRoom] = useState('')
  const userId = localStorage.getItem('userId') || 'guest'

  const fetchRooms = async () => {
    try {
      const res = await fetch(`${apiBase}/api/rooms/`)
      const data = await res.json()
      setRooms(data)
    } catch {}
  }

  useEffect(() => { fetchRooms() }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rooms
    return rooms.filter(r => r.name.toLowerCase().includes(q))
  }, [rooms, query])

  const createRoom = async (e) => {
    e.preventDefault()
    const name = newRoom.trim()
    if (!name) return
    try {
      await fetch(`${apiBase}/api/rooms/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, created_by: userId })
      })
      setNewRoom('')
      fetchRooms()
    } catch {}
  }

  return (
    <aside className="w-80 bg-base-100 border-r border-base-300 h-full flex flex-col">
      <div className="p-4 border-b border-base-300 space-y-3">
        <form onSubmit={createRoom} className="join w-full">
          <input className="input input-bordered join-item w-full" placeholder="Create room" value={newRoom} onChange={(e) => setNewRoom(e.target.value)} />
          <button className="btn btn-primary join-item">Add</button>
        </form>
        <label className="input input-bordered flex items-center gap-2 w-full">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-5 h-5 opacity-60"><path d="M21 21l-3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.5" fill="none"/></svg>
          <input className="grow" placeholder="Search rooms" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>
      <div className="flex-1 overflow-y-auto">
        {filtered.map(r => (
          <Link key={r.id} to={`/rooms/${encodeURIComponent(r.name)}`} className={`group flex items-center gap-3 px-4 py-3 border-b border-base-200/60 hover:bg-base-200/60 ${r.name === roomName ? 'bg-base-200' : ''}`}>
            <div className="avatar placeholder">
              <div className="bg-primary text-primary-content w-10 rounded-xl text-xs flex items-center justify-center group-hover:scale-105 transition">
                {r.name.slice(0,2).toUpperCase()}
              </div>
            </div>
            <div className="min-w-0">
              <div className="font-medium truncate">{r.name}</div>
              <div className="text-xs opacity-60 truncate">by {r.created_by}</div>
            </div>
          </Link>
        ))}
        {filtered.length === 0 && <div className="p-4 text-sm opacity-60">No rooms found.</div>}
      </div>
      <div className="p-4 border-t border-base-300 text-xs opacity-70">Signed in as <span className="font-medium">{userId}</span></div>
    </aside>
  )
}


