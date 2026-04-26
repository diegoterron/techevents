import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import '../styles/Stats.css'

const API_URL = import.meta.env.VITE_API_URL || '/api/v1'

function Stats() {
  const [stats, setStats] = useState([])
  const [organizerStats, setOrganizerStats] = useState([])
  const [message, setMessage] = useState('')
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }

    loadStats()
  }, [navigate, token])

  const loadStats = async () => {
    try {
      const response = await fetch(`${API_URL}/events/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()

      const orgResponse = await fetch(`${API_URL}/events/stats/organizers`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const orgData = await orgResponse.json()

      if (data.success && orgData.success) {
        setStats(data.data)
        setOrganizerStats(orgData.data)
      } else {
        setMessage('No se pudieron cargar las estadísticas')
      }
    } catch (err) {
      setMessage('Error cargando estadísticas')
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <Navbar />

      <div className="page-container">

        {message && <div className="alert">{message}</div>}

        <section className="section">
          <h2>Estadísticas por Categoría</h2>
          <div className="stats-dashboard">
            {stats.map((item) => (
              <div key={item._id} className="stat-modern-card">
                <h3>{item._id}</h3>
                <div className="stat-number-wrapper">
                  <span className="stat-modern-number">{item.numEvents}</span>
                </div>
                <div className="stat-modern-footer">
                  <span><strong>Media de capacidad:</strong> {Math.round(item.avgCapacity)} personas</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="section" style={{ marginTop: '3rem' }}>
          <h2>Estadísticas por Organizador</h2>
          <div className="stats-dashboard">
            {organizerStats.map((item) => (
              <div key={item.organizerId} className="stat-modern-card organizer-card">
                <h3>{item.organizerName}</h3>
                <div className="stat-number-wrapper">
                  <span className="stat-modern-number">{item.numEvents}</span>
                </div>
                <div className="stat-modern-footer">
                  <span><strong>Eventos creados en total</strong></span>
                  <span><strong>Capacidad global:</strong> {item.totalCapacity} plazas</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default Stats