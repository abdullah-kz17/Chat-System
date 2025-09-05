import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export function LoginPage() {
  const [userId, setUserId] = useState('')
  const navigate = useNavigate()

  const onSubmit = (e) => {
    e.preventDefault()
    const id = userId.trim()
    if (!id) return
    localStorage.setItem('userId', id)
    navigate('/rooms')
  }

  return (
    <div className="h-full grid place-items-center px-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="hidden md:block">
          <div className="relative overflow-hidden rounded-2xl border border-base-300 bg-base-200">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-secondary/20" />
            <div className="p-8 space-y-4 relative">
              <h1 className="text-3xl font-bold">Welcome to ChatSystem</h1>
              <p className="opacity-80">Fast, simple and delightful messaging across your rooms.</p>
              <ul className="space-y-2 text-sm opacity-80">
                <li className="flex items-center gap-2"><span className="badge badge-primary badge-sm" /> Real‑time chat</li>
                <li className="flex items-center gap-2"><span className="badge badge-secondary badge-sm" /> Create and explore rooms</li>
                <li className="flex items-center gap-2"><span className="badge badge-accent badge-sm" /> Send or Recieve Message</li>
                <li className="flex items-center gap-2"><span className="badge badge-accent badge-sm" /> Search for rooms</li>
              </ul>
            </div>
          </div>
        </div>
        <form onSubmit={onSubmit} className="card bg-base-100/60 backdrop-blur border border-base-300 shadow-xl">
          <div className="card-body gap-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="avatar placeholder">
                <div className="w-10 rounded-full bg-primary text-primary-content text-sm flex items-center justify-center">CS</div>
              </div>
              <div>
                <div className="font-semibold text-lg">Sign in</div>
                <div className="text-xs opacity-70">Use any ID to continue</div>
              </div>
            </div>
            <label className="form-control w-full">
              <div className="label"><span className="label-text">User ID</span></div>
              <input
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="e.g. user123"
                className="input input-bordered w-full"
              />
            </label>
            <button type="submit" className="btn btn-primary w-full">Continue</button>
            <div className="text-xs opacity-70 text-center">By continuing you agree to the terms</div>
          </div>
        </form>
      </div>
    </div>
  )
}



