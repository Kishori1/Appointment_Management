// const express = require('express');
// const router = express.Router();
// const adminAppointmentController = require('../controllers/adminAppointmentController');

// router.get('/', adminAppointmentController.getAllAppointments);


// router.put('/:id', adminAppointmentController.updateAppointmentStatus);

// module.exports = router;

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const adminAppointmentController = require('../controllers/adminAppointmentController');

// Route to get all users
router.get('/users', adminController.getAllUsers);

// Other appointment-related routes
router.get('/', adminAppointmentController.getAllAppointments);
router.put('/:id', adminAppointmentController.updateAppointmentStatus);

module.exports = router;

