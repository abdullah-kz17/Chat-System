import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'

export function App() {
  const navigate = useNavigate()
  useEffect(() => {
    const userId = localStorage.getItem('userId')
    if (!userId) navigate('/')
  }, [navigate])

  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-base-200/60 to-base-100">
      <header className="sticky top-0 z-30 backdrop-blur border-b border-base-300/70 bg-base-100/60">
        <div className="max-w-7xl mx-auto px-3 md:px-6 h-16 flex items-center gap-3">
          <Link to="/rooms" className="flex items-center gap-2 btn btn-ghost px-2">
            <div className="avatar placeholder">
              <div className="w-8 rounded-full bg-primary text-primary-content text-xs flex items-center justify-center">CS</div>
            </div>
            <span className="font-semibold text-lg">ChatSystem</span>
          </Link>
          <div className="flex-1 hidden md:flex">
            <label className="input input-bordered flex items-center gap-2 w-full max-w-md">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-5 h-5 opacity-60"><path d="M21 21l-3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.5" fill="none"/></svg>
              <input type="text" className="grow" placeholder="Search" />
            </label>
          </div>
          <div className="flex items-center gap-2">
            <label className="swap swap-rotate">
              <input type="checkbox" onChange={(e) => {
                document.documentElement.setAttribute('data-theme', e.target.checked ? 'light' : 'chatsystem')
              }} />
              <svg className="swap-off fill-current w-6 h-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M5.64,17l-.71.71a1,1,0,0,0,0,1.41,1,1,0,0,0,1.41,0L7.05,18.4A1,1,0,1,0,5.64,17ZM5,12a1,1,0,0,0-1-1H3a1,1,0,0,0,0,2H4A1,1,0,0,0,5,12Zm7-7a1,1,0,0,0,1-1V3a1,1,0,0,0-2,0V4A1,1,0,0,0,12,5ZM5.64,7A1,1,0,0,0,7.05,5.64L6.34,4.93A1,1,0,1,0,4.93,6.34Zm12,.36a1,1,0,0,0,.7-.29l.71-.71a1,1,0,1,0-1.41-1.41L17,5.64A1,1,0,0,0,18.36,7.36ZM21,11H20a1,1,0,0,0,0,2h1a1,1,0,0,0,0-2Zm-9,8a1,1,0,0,0-1,1v1a1,1,0,0,0,2,0V20A1,1,0,0,0,12,19ZM18.36,17A1,1,0,0,0,17,18.36l.71.71a1,1,0,0,0,1.41-1.41Z"/></svg>
              <svg className="swap-on fill-current w-6 h-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M21.64,13a1,1,0,0,0-1.05-.14,8.05,8.05,0,0,1-3.37.73A8.15,8.15,0,0,1,9.08,5.49,8.59,8.59,0,0,1,9.81,2.3,1,1,0,0,0,8.5,1,10.14,10.14,0,1,0,22,14.5,1,1,0,0,0,21.64,13Z"/></svg>
            </label>
            <div className="badge badge-outline">{localStorage.getItem('userId') || 'Guest'}</div>
            <button className="btn btn-primary btn-sm" onClick={() => { localStorage.removeItem('userId'); navigate('/'); }}>Logout</button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="max-w-7xl mx-auto h-full px-3 md:px-6 py-4">
          <Outlet />
        </div>
      </main>
    </div>
  )
}



