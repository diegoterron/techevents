import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Modal from '../components/Modal'
import Navbar from '../components/Navbar'
import '../styles/Home.css'

const API_URL = import.meta.env.VITE_API_URL || '/api/v1'

function Home() {
  const [events, setEvents] = useState([])
  const [user, setUser] = useState(null)
  const [reservations, setReservations] = useState([])
  const [eventDetails, setEventDetails] = useState(null)
  const [modal, setModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info'
  })
  const [modalDetails, setModalDetails] = useState(false)
  const [createEventModal, setCreateEventModal] = useState(false)
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    capacity: '',
    price: '',
    category: 'Tech',
    tags: ''
  })
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }
    loadUser()
    loadReservations()
    loadEvents()
  }, [navigate, token])

  const loadUser = async () => {
    try {
      const response = await fetch(`${API_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()
      if (data.success) {
        setUser(data.data)
      }
    } catch (err) {
      console.error('Error loading user:', err)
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
      console.error('Error loading reservations:', err)
    }
  }

  const loadEvents = async () => {
    try {
      const response = await fetch(`${API_URL}/events`)
      const data = await response.json()

      if (data.success) {
        setEvents(data.data)
      } else {
        setModal({
          isOpen: true,
          title: 'Error',
          message: 'No se pudieron cargar los eventos',
          type: 'error'
        })
      }
    } catch (err) {
      setModal({
        isOpen: true,
        title: 'Error',
        message: 'Error cargando eventos',
        type: 'error'
      })
    }
  }

  const loadEventDetails = async (eventId) => {
    try {
      const response = await fetch(`${API_URL}/events/${eventId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()
      if (data.success) {
        setEventDetails(data.data)
        setModalDetails(true)
      } else {
        setModal({
          isOpen: true,
          title: 'Error',
          message: 'No se pudieron cargar los detalles del evento',
          type: 'error'
        })
      }
    } catch (err) {
      setModal({
        isOpen: true,
        title: 'Error',
        message: 'Error cargando detalles del evento',
        type: 'error'
      })
    }
  }

  const closeModal = () => {
    setModal(prev => ({ ...prev, isOpen: false }))
  }

  const closeModalDetails = () => {
    setModalDetails(false)
    setEventDetails(null)
  }

  const openCreateEventModal = () => {
    setCreateEventModal(true)
  }

  const closeCreateEventModal = () => {
    setCreateEventModal(false)
    setNewEvent({
      title: '',
      description: '',
      date: '',
      location: '',
      capacity: '',
      price: '',
      category: 'Tech',
      tags: ''
    })
  }

  const handleCreateEvent = async () => {
    if (!newEvent.title || !newEvent.description || !newEvent.date || !newEvent.location || !newEvent.capacity || !newEvent.price) {
      setModal({
        isOpen: true,
        title: 'Campos requeridos',
        message: 'Por favor completa todos los campos obligatorios',
        type: 'error'
      })
      return
    }

    const eventData = {
      title: newEvent.title,
      description: newEvent.description,
      date: newEvent.date,
      location: newEvent.location,
      capacity: parseInt(newEvent.capacity),
      price: parseFloat(newEvent.price),
      category: newEvent.category,
      tags: newEvent.tags ? newEvent.tags.split(',').map(tag => tag.trim()) : []
    }

    try {
      const response = await fetch(`${API_URL}/events`, {
        method: 'POST',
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
          title: 'Evento creado',
          message: 'El evento ha sido creado correctamente',
          type: 'success'
        })
        closeCreateEventModal()
        loadEvents()
      } else {
        setModal({
          isOpen: true,
          title: 'Error',
          message: data.error || 'No se pudo crear el evento',
          type: 'error'
        })
      }
    } catch (err) {
      setModal({
        isOpen: true,
        title: 'Error de conexión',
        message: 'Error creando evento. Por favor, intenta de nuevo.',
        type: 'error'
      })
    }
  }

  const toggleReservation = async (eventId) => {
    const reservation = reservations.find(r => r.event._id === eventId)
    const isReserved = !!reservation

    // Check for date/time conflict if we are creating a new reservation
    if (!isReserved && eventDetails) {
      const eventDateStr = new Date(eventDetails.date).toISOString();
      const hasConflict = reservations.some(r => {
        if (!r.event || !r.event.date) return false;
        return new Date(r.event.date).toISOString() === eventDateStr;
      });

      if (hasConflict) {
        const proceed = window.confirm("Aviso: Ya tienes una reserva para otro evento exactamente en la misma fecha y hora. ¿Estás seguro de que deseas inscribirte a este también?");
        if (!proceed) {
          return;
        }
      }
    }

    try {
      const url = isReserved ? `${API_URL}/reservations/${reservation._id}` : `${API_URL}/reservations/${eventId}`
      const response = await fetch(url, {
        method: isReserved ? 'DELETE' : 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      const data = await response.json()

      if (data.success) {
        closeModalDetails() 
        setModal({
          isOpen: true,
          title: isReserved ? 'Cancelación exitosa' : '¡Reserva exitosa!',
          message: isReserved ? 'Tu reserva ha sido cancelada' : 'Tu reserva ha sido creada correctamente',
          type: 'success'
        })
        loadReservations()
        loadEvents()
        if (eventDetails && eventDetails._id === eventId) {
          loadEventDetails(eventId)
        }
      } else {
        setModal({
          isOpen: true,
          title: 'Error',
          message: data.error || (isReserved ? 'No se pudo cancelar la reserva' : 'No se pudo reservar el evento'),
          type: 'error'
        })
      }
    } catch (err) {
      setModal({
        isOpen: true,
        title: 'Error de conexión',
        message: 'Error en la operación. Por favor, intenta de nuevo.',
        type: 'error'
      })
    }
  }

  const isReserved = (eventId) => reservations.some(r => r.event._id === eventId)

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
          isOpen={modalDetails}
          onClose={closeModalDetails}
          title="Detalles del evento"
          size="lg"
        >
          {eventDetails && (
            <div className="event-details-modal">
              <div className="event-header-modal">
                <h4>{eventDetails.title}</h4>
                <p className="event-description">{eventDetails.description}</p>
              </div>
              <div className="event-info-grid">
                <div className="info-item">
                  <strong>Fecha:</strong> {new Date(eventDetails.date).toLocaleDateString('es-ES', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
                <div className="info-item">
                  <strong>Ubicación:</strong> {eventDetails.location}
                </div>
                <div className="info-item">
                  <strong>Plazas disponibles:</strong> {eventDetails.availableSpots}
                </div>
                <div className="info-item">
                  <strong>Precio:</strong> ${eventDetails.price}
                </div>
                {eventDetails.organizer && (
                  <div className="info-item">
                    <strong>Organizador:</strong> {eventDetails.organizer.name}
                  </div>
                )}
              </div>
              {user && user._id === eventDetails.organizer._id && eventDetails.attendees && (
                <div className="attendees-section">
                  <h5>Participantes:</h5>
                  <ul className="attendees-list">
                    {eventDetails.attendees.map(p => (
                      <li key={p._id}>{p.user.name} ({p.user.email})</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="modal-actions">
                {new Date(eventDetails.date) > new Date() && (
                  <button
                    className={`btn ${isReserved(eventDetails._id) ? 'btn-danger' : 'btn-primary'}`}
                    onClick={() => toggleReservation(eventDetails._id)}
                  >
                    {isReserved(eventDetails._id) ? 'Cancelar reserva' : 'Reservar plaza'}
                  </button>
                )}
                {new Date(eventDetails.date) <= new Date() && (
                  <p className="event-expired">Este evento ya ha comenzado</p>
                )}
              </div>
            </div>
          )}
        </Modal>

        <Modal
          isOpen={createEventModal}
          onClose={closeCreateEventModal}
          title="Crear nuevo evento"
          size="lg"
        >
          <div className="event-form">
            <div className="form-group">
              <label>Título *</label>
              <input
                type="text"
                value={newEvent.title}
                onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                placeholder="Título del evento"
                required
              />
            </div>
            <div className="form-group">
              <label>Descripción *</label>
              <textarea
                value={newEvent.description}
                onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
                placeholder="Descripción detallada del evento"
                required
              />
            </div>
            <div className="form-group">
              <label>Fecha y hora *</label>
              <input
                type="datetime-local"
                value={newEvent.date}
                onChange={(e) => setNewEvent({...newEvent, date: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>Ubicación *</label>
              <input
                type="text"
                value={newEvent.location}
                onChange={(e) => setNewEvent({...newEvent, location: e.target.value})}
                placeholder="Dirección del evento"
                required
              />
            </div>
            <div className="form-group">
              <label>Capacidad *</label>
              <input
                type="number"
                value={newEvent.capacity}
                onChange={(e) => setNewEvent({...newEvent, capacity: e.target.value})}
                placeholder="Número máximo de participantes"
                min="1"
                required
              />
            </div>
            <div className="form-group">
              <label>Precio *</label>
              <input
                type="number"
                value={newEvent.price}
                onChange={(e) => setNewEvent({...newEvent, price: e.target.value})}
                placeholder="Precio por persona"
                min="0"
                step="0.01"
                required
              />
            </div>
            <div className="form-group">
              <label>Categoría</label>
              <select
                value={newEvent.category}
                onChange={(e) => setNewEvent({...newEvent, category: e.target.value})}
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
                value={newEvent.tags}
                onChange={(e) => setNewEvent({...newEvent, tags: e.target.value})}
                placeholder="ej: javascript, react, frontend"
              />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={closeCreateEventModal}>
                Cancelar
              </button>
              <button className="btn btn-primary" onClick={handleCreateEvent}>
                Crear evento
              </button>
            </div>
          </div>
        </Modal>

        <section className="section">
          <div className="section-title">
            <div>
              <h2>Eventos disponibles</h2>
              <p>Reserva y revisa la capacidad restante.</p>
            </div>
            <button className="btn btn-primary" onClick={openCreateEventModal}>
              Crear evento
            </button>
          </div>
          <div className="events-list">
            {events.map((eventItem) => {
              const isPastEvent = new Date(eventItem.date) <= new Date();
              return (
                <article key={eventItem._id} className={`card event-card ${isPastEvent ? 'event-past' : ''}`}>
                  <div className="event-header">
                    <div className="event-title-section">
                      <h3 className="event-title">{eventItem.title}</h3>
                      {isPastEvent && <span className="event-status past">Finalizado</span>}
                    </div>
                    <div className="event-spots">
                      <span className="spots-badge">{eventItem.availableSpots} plazas</span>
                    </div>
                  </div>

                  <div className="event-description">
                    <p>{eventItem.description}</p>
                  </div>

                  <div className="event-details">
                    <div className="detail-item">
                      <span className="detail-text">Fecha:</span>
                      <span className="detail-text">{new Date(eventItem.date).toLocaleDateString('es-ES', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-text">Ubicación:</span>
                      <span className="detail-text">{eventItem.location}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-text">Precio:</span>
                      <span className="detail-text">${eventItem.price}</span>
                    </div>
                  </div>

                  <div className="event-actions">
                    <button
                      className="btn btn-secondary"
                      onClick={() => loadEventDetails(eventItem._id)}
                    >
                      Ver detalles
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  )
}

export default Home