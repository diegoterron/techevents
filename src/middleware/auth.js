const jwt = require('jsonwebtoken');
const ErrorResponse = require('./errorResponse');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) { token = req.headers.authorization.split(' ')[1]; }

    if (!token) { return next(new ErrorResponse('No tienes autorización para acceder a esta ruta', 401)); }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = await User.findById(decoded.id);

        if (!req.user) { return next(new ErrorResponse('El usuario al que pertenece este token ya no existe', 401)); }

        next();
    } catch (err) {
        return next(new ErrorResponse('No tienes autorización para acceder a esta ruta', 401));
    }
};

exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return next(
                new ErrorResponse(
                    `El rol ${req.user.role} no tiene autorización para acceder a esta ruta`,
                    403
                )
            );
        }
        next();
    };
};
