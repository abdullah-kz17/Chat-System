import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import { App } from './modules/App'
import { LoginPage } from './modules/auth/LoginPage'
import { RoomsPage } from './modules/rooms/RoomsPage'
import { ChatPage } from './modules/chat/ChatPage'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <LoginPage /> },
      { path: 'rooms', element: <RoomsPage /> },
      { path: 'rooms/:roomName', element: <ChatPage /> },
    ],
  },
])

ReactDOM.createRoot(document.getElementById('root')).render(
  <RouterProvider router={router} />
)


