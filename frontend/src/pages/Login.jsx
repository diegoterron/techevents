import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../styles/Login.css'

const API_URL = import.meta.env.VITE_API_URL || '/api/v1'

function Login() {
  const [email, setEmail] = useState('admin@example.com')
  const [password, setPassword] = useState('password123')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (localStorage.getItem('token')) {
      navigate('/home')
    }
  }, [navigate])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    try {
      const response = await fetch(`${API_URL}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await response.json()

      if (data.success) {
        localStorage.setItem('token', data.token)
        navigate('/home')
      } else {
        setError(data.error || 'No se pudo iniciar sesión')
      }
    } catch (err) {
      setError('Error en la conexión con el servidor')
    }
  }

  return (
    <div className="auth-page">
        <div className="auth-card">
          <h1>Iniciar sesión</h1>
          <form onSubmit={handleSubmit} className="form-group">
            <input
              className="input-field"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
            />
            <input
              className="input-field"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña"
              required
            />
            <button className="btn btn-primary" type="submit">
              Entrar
            </button>
          </form>
          <div className="auth-footer">
            <p>¿No tienes cuenta? <Link to="/register">Crear cuenta</Link></p>
          </div>
          {error && <div className="alert">{error}</div>}
        </div>
    </div>
  )
}

export default Login
