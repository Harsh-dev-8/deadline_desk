import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { GoogleOAuthProvider } from "@react-oauth/google"
import { initializeAuth } from './features/auth/api/apiClient'
import { useState, useEffect } from 'react'

function AppWrapper() {
  const [authed, setAuthed] = useState(null)

  useEffect(() => {
    initializeAuth().then((ok) => setAuthed(ok))
  }, [])

  if (authed === null) {
    return null // or a spinner
  }

  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <App />
    </GoogleOAuthProvider>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppWrapper />
    </BrowserRouter>
  </StrictMode>
)
