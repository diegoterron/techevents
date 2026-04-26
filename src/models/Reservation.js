const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
    event: {
        type: mongoose.Schema.ObjectId,
        ref: 'Event',
        required: true
    },
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    bookingDate: {
        type: Date,
        default: Date.now
    }
});

reservationSchema.index({ event: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('Reservation', reservationSchema);
