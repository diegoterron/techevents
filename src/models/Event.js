const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Por favor, añade un título'],
        unique: true,
        trim: true,
        maxlength: [100, 'El título no puede tener más de 100 caracteres']
    },
    description: {
        type: String,
        required: [true, 'Por favor, añade una descripción']
    },
    date: {
        type: Date,
        required: [true, 'Por favor, añade una fecha'],
        validate: {
            validator: function(value) {
                return value >= new Date();
            },
            message: 'La fecha del evento no puede estar en el pasado'
        }
    },
    location: {
        type: String,
        required: [true, 'Por favor, añade una ubicación']
    },
    capacity: {
        type: Number,
        required: [true, 'Por favor, añade la capacidad'],
        min: [1, 'La capacidad debe ser de al menos 1']
    },
    occupiedSeats: {
        type: Number,
        default: 0
    },
    price: {
        type: Number,
        required: [true, 'Por favor, añade un precio'],
        min: [0, 'El precio no puede ser negativo']
    },
    category: {
        type: String,
        enum: ['Tech', 'Networking', 'Workshop', 'Conference'],
        default: 'Tech'
    },
    tags: [String],
    organizer: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

eventSchema.index({ date: 1, category: 1 });
eventSchema.index({ title: 'text' });
eventSchema.index({ organizer: 1 });
eventSchema.virtual('availableSpots').get(function() {
    return this.capacity - this.occupiedSeats;
});

module.exports = mongoose.model('Event', eventSchema);