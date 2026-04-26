const mongoose = require('mongoose');
const ErrorResponse = require('../middleware/errorResponse');
const Event = require('../models/Event');
const Reservation = require('../models/Reservation');

exports.createReservation = async (req, res, next) => {
    try {
        const event = await Event.findById(req.params.eventId);

        if (!event) { return next(new ErrorResponse(`No se encontró un evento con el id ${req.params.eventId}`, 404)); }

        const now = new Date();
        const eventTime = new Date(event.date);
        if (eventTime <= now) { return next(new ErrorResponse('No se puede reservar plaza para un evento que ya ha comenzado', 400)); }
        if (event.availableSpots <= 0) { return next(new ErrorResponse('No quedan plazas disponibles para este evento', 400)); }

        const reservation = await Reservation.create({ event: req.params.eventId, user: req.user.id });

        await Event.findByIdAndUpdate(req.params.eventId, { $inc: { occupiedSeats: 1 } });

        res.status(201).json({
            success: true,
            data: reservation
        });
    } catch (err) {
        next(err);
    }
};

exports.getMyReservations = async (req, res, next) => {
    try {
        const reservations = await Reservation.find({ user: req.user.id })
            .populate({ path: 'event', select: 'title description date location price' });

        res.status(200).json({
            success: true,
            count: reservations.length,
            data: reservations
        });
    } catch (err) {
        next(err);
    }
};

exports.getEventAttendees = async (req, res, next) => {
    try {
        const reservations = await Reservation.find({ event: req.params.eventId }).populate('user', 'name email');

        res.status(200).json({
            success: true,
            count: reservations.length,
            data: reservations
        });
    } catch (err) {
        next(err);
    }
};

exports.cancelReservation = async (req, res, next) => {
    try {
        const reservation = await Reservation.findById(req.params.id);

        if (!reservation) { return next(new ErrorResponse(`No se encontró una reserva con el id ${req.params.id}`, 404)); }
        if (reservation.user.toString() !== req.user.id) {
             return next(new ErrorResponse(`El usuario no tiene autorización para cancelar esta reserva`, 401)); }

        const event = await Event.findById(reservation.event);
        const now = new Date();
        const eventTime = new Date(event.date);
        const hoursDiff = (eventTime - now) / (1000 * 60 * 60);
        if (hoursDiff < 24) {
            return next(new ErrorResponse('No se puede cancelar la reserva con menos de 24 horas de antelación al evento', 400));
        }

        await Reservation.findByIdAndDelete(req.params.id);

        await Event.findByIdAndUpdate(reservation.event, { $inc: { occupiedSeats: -1 } });

        res.status(200).json({
            success: true,
            message: 'Reservation cancelled successfully'
        });
    } catch (err) {
        next(err);
    }
};
