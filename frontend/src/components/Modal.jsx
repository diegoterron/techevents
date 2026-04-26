import React from 'react'
import '../styles/Modal.css'

const Modal = ({ isOpen, onClose, title, message, type = 'info', children, priority = 'normal', size = 'md' }) => {
  if (!isOpen) return null

  const getButtonClass = () => {
    switch (type) {
      case 'success':
        return 'btn btn-success'
      case 'error':
        return 'btn btn-danger'
      case 'warning':
        return 'btn btn-warning'
      default:
        return 'btn btn-primary'
    }
  }

  const overlayClass = priority === 'high' ? 'modal-overlay modal-overlay-high' : 'modal-overlay'

  return (
    <div className={overlayClass} onClick={onClose}>
      <div className={`modal-content modal-${size}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        <div className="modal-body">
          {children ? children : <p className="modal-message">{message}</p>}
        </div>

        {!children && (
          <div className="modal-footer">
            <button className={getButtonClass()} onClick={onClose}>
              Aceptar
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Modal