import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export function RoomsPage() {
  const [rooms, setRooms] = useState([])
  const [name, setName] = useState('')
  const userId = localStorage.getItem('userId') || 'guest'

  const fetchRooms = async () => {
    const res = await fetch(`${API_URL}/api/rooms/`)
    const data = await res.json()
    setRooms(data)
  }

  useEffect(() => { fetchRooms() }, [])

  const createRoom = async (e) => {
    e.preventDefault()
    const roomName = name.trim()
    if (!roomName) return
    await fetch(`${API_URL}/api/rooms/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: roomName, created_by: userId })
    })
    setName('')
    fetchRooms()
  }

  return (
    <div className="h-full py-6 space-y-6">
      <div className="rounded-2xl border border-base-300 bg-base-200/60 backdrop-blur overflow-hidden">
        <div className="px-6 py-6 flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex-1">
            <h1 className="text-3xl font-bold">Discover Rooms</h1>
            <p className="opacity-70">Create a new room or jump back into conversations.</p>
          </div>
          <form onSubmit={createRoom} className="join w-full md:w-auto">
            <input className="input input-bordered join-item w-full md:w-80" placeholder="New room name" value={name} onChange={(e) => setName(e.target.value)} />
            <button className="btn btn-primary join-item">Create</button>
          </form>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {rooms.map((r) => (
          <Link key={r.id} to={`/rooms/${encodeURIComponent(r.name)}`} className="group rounded-xl border border-base-300 bg-base-100 hover:bg-base-200/60 transition overflow-hidden">
            <div className="p-5 flex items-start gap-4">
              <div className="avatar placeholder">
                <div className="w-12 rounded-xl bg-primary text-primary-content text-sm flex items-center justify-center group-hover:scale-105 transition">{r.name.slice(0,2).toUpperCase()}</div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold truncate text-lg">{r.name}</div>
                <div className="text-xs opacity-70 truncate">by {r.created_by} • {new Date(r.created_at).toLocaleString()}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
      {rooms.length === 0 && (
        <div className="rounded-xl border border-base-300 bg-base-200/60 p-6 text-sm">No rooms yet. Create one!</div>
      )}
    </div>
  )
}



