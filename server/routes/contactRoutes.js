const express = require('express');
const { submitContactMessage } = require('../controllers/contactController');

const router = express.Router();

// Route for submitting contact messages
router.post('/', submitContactMessage);

module.exports = router;
