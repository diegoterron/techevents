const ErrorResponse = require('./errorResponse');

const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;

    // log consola para errores
    console.log(err.stack.red || err.stack);

    if (err.name === 'CastError') {
        const message = `Recurso no encontrado con el id ${err.value}`;
        error = new ErrorResponse(message, 404);
    }

    if (err.code === 11000) {
        let message = 'Se ha introducido un valor de campo duplicado';
        if (err.keyPattern) {
            if (err.keyPattern.email) { message = 'Ya existe un usuario con este email'; }
            else if (err.keyPattern.event && err.keyPattern.user) { message = 'Ya tienes una reserva para este evento'; }
            else if (err.keyPattern.title) { message = 'Ya existe un evento con este título, por favor elige otro'; }
        }
        error = new ErrorResponse(message, 400);
    }

    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(val => val.message);
        error = new ErrorResponse(message, 400);
    }

    res.status(error.statusCode || 500).json({
        success: false,
        error: error.message || 'Error del servidor'
    });
};

module.exports = errorHandler;