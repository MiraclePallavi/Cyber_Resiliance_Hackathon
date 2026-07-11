import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Login    from './pages/Login'
import Dashboard from './pages/Dashboard'

const qc = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 15000 } }
})

const PrivateRoute = ({ children }) =>
  localStorage.getItem('token') ? children : <Navigate to="/login" replace />

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={
            <PrivateRoute><Dashboard /></PrivateRoute>
          } />
        </Routes>
      </Router>
    </QueryClientProvider>
  )
}