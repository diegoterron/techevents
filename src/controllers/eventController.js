const ErrorResponse = require('../middleware/errorResponse');
const Event = require('../models/Event');
const Reservation = require('../models/Reservation');

exports.getEvents = async (req, res, next) => {
    try {
        const events = await Event.find();
        res.status(200).json({
            success: true,
            count: events.length,
            data: events
        });
    } catch (err) {
        next(err);
    }
};

exports.getEvent = async (req, res, next) => {
    try {
        const event = await Event.findById(req.params.id).populate('organizer', 'name');

        if (!event) { return next(new ErrorResponse(`No se encontró un evento con el id ${req.params.id}`, 404)); }

        let data = event;
        if (req.user && event.organizer.toString() === req.user.id) {
            const reservations = await Reservation.find({ event: req.params.id }).populate('user', 'name email');
            data = { ...event.toObject(), attendees: reservations };
        }

        res.status(200).json({
            success: true,
            data: data
        });
    } catch (err) {
        next(err);
    }
};

exports.createEvent = async (req, res, next) => {
    try {
        const eventDate = new Date(req.body.date);
        const now = new Date();
        const hoursDiff = (eventDate - now) / (1000 * 60 * 60);

        if (hoursDiff < 72) {
            return next(new ErrorResponse('No se puede crear un evento con menos de 72 horas de antelación', 400));
        }

        req.body.organizer = req.user.id;
        const event = await Event.create(req.body);

        res.status(201).json({
            success: true,
            data: event
        });
    } catch (err) {
        next(err);
    }
};

exports.updateEvent = async (req, res, next) => {
    try {
        let event = await Event.findById(req.params.id);
        if (!event) { return next(new ErrorResponse(`No se encontró un evento con el id ${req.params.id}`, 404)); }
        if (event.organizer.toString() !== req.user.id && req.user.role !== 'admin') {
            return next(new ErrorResponse(`El usuario ${req.user.id} no tiene autorización para actualizar este evento`, 401));
        }

        const now = new Date();
        const eventTime = new Date(event.date);
        const hoursDiff = (eventTime - now) / (1000 * 60 * 60);
        if (hoursDiff < 48) { return next(new ErrorResponse('No se puede actualizar un evento con menos de 48 horas de antelación', 400)); }

        if (req.body.price !== undefined) {
            const reservationCount = await Reservation.countDocuments({ event: req.params.id });
            if (reservationCount > 0 && req.body.price !== event.price) {
                return next(new ErrorResponse('No se puede cambiar el precio cuando ya hay reservas hechas', 400));
            }
        }

        if (req.body.capacity !== undefined) {
            if (req.body.capacity < event.occupiedSeats) {
                return next(new ErrorResponse(`No se puede reducir la capacidad por debajo de las plazas ya ocupadas (${event.occupiedSeats})`, 400));
            }
        }

        event = await Event.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            data: event
        });
    } catch (err) {
        next(err);
    }
};

exports.deleteEvent = async (req, res, next) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) { return next(new ErrorResponse(`No se encontró un evento con el id ${req.params.id}`, 404)); }

        if (event.organizer.toString() !== req.user.id && req.user.role !== 'admin') {
            return next(new ErrorResponse(`El usuario ${req.user.id} no tiene autorización para eliminar este evento`, 401));
        }

        const now = new Date();
        const eventTime = new Date(event.date);
        const hoursDiff = (eventTime - now) / (1000 * 60 * 60);
        if (hoursDiff < 48) { return next(new ErrorResponse('No se puede eliminar un evento con menos de 48 horas de antelación', 400)); }

        await Reservation.deleteMany({ event: req.params.id });
        await event.deleteOne();

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (err) {
        next(err);
    }
};

exports.getMyEvents = async (req, res, next) => {
    try {
        let query = {};

        if (req.user.role !== 'admin') { query.organizer = req.user.id; }

        const events = await Event.find(query).populate('organizer', 'name email').sort('-createdAt');

        res.status(200).json({
            success: true,
            count: events.length,
            data: events
        });
    } catch (err) {
        next(err);
    }
};

exports.getEventStats = async (req, res, next) => {
    try {
        const stats = await Event.aggregate([
            {
                $group: {
                    _id: '$category',
                    numEvents: { $sum: 1 },
                    avgCapacity: { $avg: '$capacity' },
                    minPrice: { $min: '$price' },
                    maxPrice: { $max: '$price' }
                }
            },
            {
                $sort: { numEvents: -1 }
            }
        ]);

        res.status(200).json({
            success: true,
            data: stats
        });
    } catch (err) {
        next(err);
    }
};

exports.getOrganizerStats = async (req, res, next) => {
    try {
        const stats = await Event.aggregate([
            {
                $group: {
                    _id: '$organizer',
                    numEvents: { $sum: 1 },
                    totalCapacity: { $sum: '$capacity' }
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'organizerInfo'
                }
            },
            {
                $unwind: '$organizerInfo'
            },
            {
                $project: {
                    _id: 0,
                    organizerId: '$_id',
                    organizerName: '$organizerInfo.name',
                    organizerEmail: '$organizerInfo.email',
                    numEvents: 1,
                    totalCapacity: 1
                }
            },
            {
                $sort: { numEvents: -1 }
            }
        ]);

        res.status(200).json({
            success: true,
            data: stats
        });
    } catch (err) {
        next(err);
    }
};
