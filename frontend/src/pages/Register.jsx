import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../styles/Login.css' // We can reuse Login.css as the layout is identical

const API_URL = import.meta.env.VITE_API_URL || '/api/v1'

function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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
      const response = await fetch(`${API_URL}/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role: 'user' })
      })
      const data = await response.json()

      if (data.success) {
        localStorage.setItem('token', data.token)
        navigate('/home')
      } else {
        setError(data.error || 'No se pudo crear la cuenta')
      }
    } catch (err) {
      setError('Error en la conexión con el servidor')
    }
  }

  return (
    <div className="auth-page">
        <div className="auth-card">
          <h1>Crear cuenta</h1>
          <p>Únete a nuestra plataforma.</p>
          <form onSubmit={handleSubmit} className="form-group">
            <input
              className="input-field"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre completo"
              required
            />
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
              Registrarse
            </button>
          </form>
          <div className="auth-footer">
            <p>¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link></p>
          </div>
          {error && <div className="alert">{error}</div>}
        </div>
    </div>
  )
}

export default Register
