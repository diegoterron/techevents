const express = require('express');
const {
    getEvents,
    getEvent,
    createEvent,
    updateEvent,
    deleteEvent,
    getEventStats,
    getMyEvents,
    getOrganizerStats
} = require('../controllers/eventController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', getEvents);
router.get('/me', protect, getMyEvents);
router.get('/stats', protect, getEventStats);
router.get('/stats/organizers', protect, getOrganizerStats);
router.get('/:id', protect, getEvent);
router.post('/', protect, createEvent);
router.put('/:id', protect, updateEvent);
router.delete('/:id', protect, deleteEvent);

module.exports = router;