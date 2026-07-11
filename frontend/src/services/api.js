import axios from 'axios'

const api = axios.create({
  // Ensure this matches your backend port!
  baseURL: 'http://localhost:8000', 
  
  // 🔥 MANDATORY: Tells the browser to attach the HttpOnly cookies
  withCredentials: true 
})

// If you have an interceptor in this file, update it to just reject the error 
// so AuthContext can handle it quietly, OR delete the interceptor entirely.
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    // ❌ REMOVE ANY window.location.href = '/login' from here!
    // Just pass the error down to the component that made the request.
    return Promise.reject(error)
  }
)

export default api