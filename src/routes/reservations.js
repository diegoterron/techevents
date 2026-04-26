const express = require('express');
const {
    createReservation,
    getMyReservations,
    cancelReservation,
    getEventAttendees
} = require('../controllers/reservationController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // All reservation routes are protected

router.post('/:eventId', createReservation);
router.get('/me', getMyReservations);
router.delete('/:id', cancelReservation);
router.get('/event/:eventId', authorize('admin'), getEventAttendees);

module.exports = router;