import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Modal from '../components/Modal'
import Navbar from '../components/Navbar'
import '../styles/Profile.css'

const API_URL = import.meta.env.VITE_API_URL || '/api/v1'

function Profile() {
  const [user, setUser] = useState(null)
  const [reservations, setReservations] = useState([])
  const [events, setEvents] = useState([])
  const [message, setMessage] = useState('')
  const [loadingReservation, setLoadingReservation] = useState(null)
  const [loadingEvent, setLoadingEvent] = useState(null)
  const [editingEvent, setEditingEvent] = useState(null)
  const [activeTab, setActiveTab] = useState('data')
  const [confirmCancel, setConfirmCancel] = useState(null)
  const [modal, setModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info'
  })
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }

    loadProfile()
    loadReservations()
    loadEvents()
  }, [navigate, token])

  const loadProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()
      if (data.success) {
        setUser(data.data)
      }
    } catch (err) {
      setMessage('No se pudo cargar el perfil')
    }
  }

  const loadReservations = async () => {
    try {
      const response = await fetch(`${API_URL}/reservations/me`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()
      if (data.success) {
        setReservations(data.data)
      }
    } catch (err) {
      setMessage('No se pudieron cargar las reservas')
    }
  }

  const loadEvents = async () => {
    try {
      const response = await fetch(`${API_URL}/events/me`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()
      if (data.success) {
        setEvents(data.data)
      }
    } catch (err) {
      setMessage('No se pudieron cargar los eventos')
    }
  }

  const cancelReservation = async (reservationId) => {
    setLoadingReservation(reservationId)
    setConfirmCancel(null)
    try {
      const response = await fetch(`${API_URL}/reservations/${reservationId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()
      if (data.success) {
        setModal({
          isOpen: true,
          title: 'Cancelación exitosa',
          message: 'Tu reserva ha sido cancelada',
          type: 'success'
        })
        loadReservations()
      } else {
        setModal({
          isOpen: true,
          title: 'Error',
          message: data.error || 'No se pudo cancelar la reserva',
          type: 'error'
        })
      }
    } catch (err) {
      setModal({
        isOpen: true,
        title: 'Error de conexión',
        message: 'Error cancelando reserva. Por favor, intenta de nuevo.',
        type: 'error'
      })
    } finally {
      setLoadingReservation(null)
    }
  }

  const handleCancelClick = (reservationId) => {
    setConfirmCancel(reservationId)
  }

  const deleteEvent = async (eventId) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este evento?')) return

    setLoadingEvent(eventId)
    try {
      const response = await fetch(`${API_URL}/events/${eventId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()
      if (data.success) {
        setModal({
          isOpen: true,
          title: 'Evento eliminado',
          message: 'El evento ha sido eliminado correctamente',
          type: 'success'
        })
        loadEvents()
      } else {
        setModal({
          isOpen: true,
          title: 'Error',
          message: data.error || 'No se pudo eliminar el evento',
          type: 'error'
        })
      }
    } catch (err) {
      setModal({
        isOpen: true,
        title: 'Error de conexión',
        message: 'Error eliminando evento. Por favor, intenta de nuevo.',
        type: 'error'
      })
    } finally {
      setLoadingEvent(null)
    }
  }

  const startEditEvent = (event) => {
    setEditingEvent({
      _id: event._id,
      title: event.title,
      description: event.description,
      date: new Date(event.date).toISOString().slice(0, 16),
      location: event.location,
      capacity: event.capacity,
      price: event.price,
      category: event.category,
      tags: event.tags ? event.tags.join(', ') : ''
    })
  }

  const cancelEdit = () => {
    setEditingEvent(null)
  }

  const saveEvent = async () => {
    if (!editingEvent.title || !editingEvent.description || !editingEvent.date || !editingEvent.location || !editingEvent.capacity || (!editingEvent.price && editingEvent.price !== 0)) {
      setModal({
        isOpen: true,
        title: 'Campos requeridos',
        message: 'Por favor completa todos los campos obligatorios',
        type: 'error'
      })
      return
    }

    const eventData = {
      title: editingEvent.title,
      description: editingEvent.description,
      date: editingEvent.date,
      location: editingEvent.location,
      capacity: editingEvent.capacity,
      price: parseFloat(editingEvent.price),
      category: editingEvent.category,
      tags: editingEvent.tags ? editingEvent.tags.split(',').map(tag => tag.trim()) : []
    }

    try {
      const response = await fetch(`${API_URL}/events/${editingEvent._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(eventData)
      })
      const data = await response.json()
      if (data.success) {
        setModal({
          isOpen: true,
          title: 'Evento actualizado',
          message: 'El evento ha sido actualizado correctamente',
          type: 'success'
        })
        setEditingEvent(null)
        loadEvents()
      } else {
        setModal({
          isOpen: true,
          title: 'Error',
          message: data.error || 'No se pudo actualizar el evento',
          type: 'error'
        })
      }
    } catch (err) {
      setModal({
        isOpen: true,
        title: 'Error de conexión',
        message: 'Error actualizando evento. Por favor, intenta de nuevo.',
        type: 'error'
      })
    }
  }

  const closeModal = () => {
    setModal(prev => ({ ...prev, isOpen: false }))
  }

  const logout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <Navbar />

      <div className="page-container">
        <Modal
          isOpen={modal.isOpen}
          onClose={closeModal}
          title={modal.title}
          message={modal.message}
          type={modal.type}
          priority="high"
        />

        <Modal
          isOpen={!!confirmCancel}
          onClose={() => setConfirmCancel(null)}
          title="Confirmar cancelación"
          type="warning"
        >
          <div className="modal-body">
            <p>¿Estás seguro de que deseas cancelar esta reserva?</p>
          </div>
          <div className="modal-actions">
            <button className="btn btn-secondary" onClick={() => setConfirmCancel(null)}>No, mantener</button>
            <button className="btn btn-danger" onClick={() => cancelReservation(confirmCancel)}>Sí, cancelar</button>
          </div>
        </Modal>

        <Modal
          isOpen={!!editingEvent}
          onClose={cancelEdit}
          title="Editar evento"
          size="lg"
        >
          {editingEvent && (
            <div className="event-form">
              <div className="form-group">
                <label>Título *</label>
                <input
                  type="text"
                  value={editingEvent.title}
                  onChange={(e) => setEditingEvent({...editingEvent, title: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Descripción *</label>
                <textarea
                  value={editingEvent.description}
                  onChange={(e) => setEditingEvent({...editingEvent, description: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Fecha y hora *</label>
                <input
                  type="datetime-local"
                  value={editingEvent.date}
                  onChange={(e) => setEditingEvent({...editingEvent, date: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Ubicación *</label>
                <input
                  type="text"
                  value={editingEvent.location}
                  onChange={(e) => setEditingEvent({...editingEvent, location: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Capacidad *</label>
                <input
                  type="number"
                  value={editingEvent.capacity}
                  onChange={(e) => setEditingEvent({...editingEvent, capacity: e.target.value})}
                  required
                  min="1"
                />
              </div>
              <div className="form-group">
                <label>Precio *</label>
                <input
                  type="number"
                  value={editingEvent.price}
                  onChange={(e) => setEditingEvent({...editingEvent, price: e.target.value})}
                  required
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="form-group">
                <label>Categoría</label>
                <select
                  value={editingEvent.category}
                  onChange={(e) => setEditingEvent({...editingEvent, category: e.target.value})}
                >
                  <option value="Tech">Tech</option>
                  <option value="Networking">Networking</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Conference">Conference</option>
                </select>
              </div>
              <div className="form-group">
                <label>Etiquetas (separadas por coma)</label>
                <input
                  type="text"
                  value={editingEvent.tags}
                  onChange={(e) => setEditingEvent({...editingEvent, tags: e.target.value})}
                  placeholder="ej: javascript, react, frontend"
                />
              </div>
              <div className="modal-actions">
                <button className="btn btn-secondary" onClick={cancelEdit}>
                  Cancelar
                </button>
                <button className="btn btn-primary" onClick={saveEvent}>
                  Guardar cambios
                </button>
              </div>
            </div>
          )}
        </Modal>

        {message && <div className="alert">{message}</div>}

        <div className="profile-content" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="profile-top-grid">
            <div className="card profile-card fade-in">
              <h2>Datos del usuario</h2>
              {user ? (
                <div className="profile-info">
                  <p>
                    <strong>Nombre:</strong> {user.name}
                  </p>
                  <p>
                    <strong>Email:</strong> {user.email}
                  </p>
                  <p>
                    <strong>Rol:</strong> {user.role}
                  </p>
                </div>
              ) : (
                <p>Cargando perfil...</p>
              )}
            </div>

            <div className="card reservations-card fade-in">
              <h2>Mis reservas</h2>
              <div className="reservations-list">
                {reservations.length > 0 ? (
                  reservations.map((reservation) => (
                    <div key={reservation._id} className="reservation-item simple-card">
                      <h3>{reservation.event?.title || 'Evento no disponible'}</h3>
                      <p className="item-desc">{reservation.event?.description}</p>
                      <div className="item-details">
                        <span><strong>Fecha:</strong> {reservation.event?.date ? new Date(reservation.event.date).toLocaleDateString() : 'N/A'}</span>
                        <span><strong>Ubicación:</strong> {reservation.event?.location || 'N/A'}</span>
                        <span><strong>Precio:</strong> {reservation.event?.price !== undefined && reservation.event?.price !== null ? `$${reservation.event.price}` : 'Gratis / No info'}</span>
                      </div>
                      <div className="item-actions">
                        <button
                          className="btn btn-danger"
                          onClick={() => handleCancelClick(reservation._id)}
                          disabled={loadingReservation === reservation._id}
                        >
                          {loadingReservation === reservation._id ? 'Cancelando...' : 'Cancelar reserva'}
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="no-reservations">No tienes reservas activas.</p>
                )}
              </div>
            </div>
          </div>

          <div className="card events-card fade-in">
            <h2>Mis eventos</h2>
            <div className="events-list">
              {events.length > 0 ? (
                events.map((event) => (
                  <div key={event._id} className="event-item large-card">
                    <h3>{event.title}</h3>
                    <p className="item-desc">{event.description}</p>
                    <div className="item-details-grid">
                      <p><strong>Fecha:</strong> {new Date(event.date).toLocaleDateString()}</p>
                      <p><strong>Ubicación:</strong> {event.location}</p>
                      <p><strong>Categoría:</strong> {event.category}</p>
                      <p><strong>Precio:</strong> ${event.price}</p>
                      <p><strong>Capacidad:</strong> {event.capacity} (Ocupadas: {event.occupiedSeats})</p>
                    </div>
                    <div className="event-actions">
                      <button
                        className="btn btn-primary"
                        onClick={() => startEditEvent(event)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => deleteEvent(event._id)}
                        disabled={loadingEvent === event._id}
                      >
                        {loadingEvent === event._id ? 'Eliminando...' : 'Eliminar'}
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="no-events">No tienes eventos creados.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
