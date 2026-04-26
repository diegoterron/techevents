import { Link, useNavigate } from 'react-router-dom'
import '../styles/Navbar.css'

const Navbar = () => {
  const navigate = useNavigate()

  const logout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <header className="navbar">
      <div className="brand">
        <h4>TechEvents</h4>
      </div>
      <nav className="nav-links">
        <Link to="/" className="nav-link">
          Eventos
        </Link>
        <Link to="/stats" className="nav-link">
          Estadísticas
        </Link>
        <Link to="/profile" className="nav-link">
          Perfil
        </Link>
        <button className="nav-link logout-btn" onClick={logout}>
          Salir
        </button>
      </nav>
    </header>
  )
}

export default Navbar