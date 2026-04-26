const ErrorResponse = require('../middleware/errorResponse');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

exports.register = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;

        const user = await User.create({ name, email, password, role });

        sendTokenResponse(user, 201, res);
    } catch (err) {
        next(err);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) { return next(new ErrorResponse('Por favor, proporciona un email y contraseña', 400)); }

        const user = await User.findOne({ email }).select('+password');
        if (!user) { return next(new ErrorResponse('Credenciales inválidas', 401)); }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) { return next(new ErrorResponse('Credenciales inválidas', 401)); }

        sendTokenResponse(user, 200, res);
    } catch (err) {
        next(err);
    }
};

exports.getProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);

        res.status(200).json({
            success: true,
            data: {
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (err) {
        next(err);
    }
};

const sendTokenResponse = (user, statusCode, res) => {
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.status(statusCode).json({
        success: true,
        token
    });
};
