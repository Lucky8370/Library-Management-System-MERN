const express = require('express');
const authControllers = require('../controllers/authControllers')

const router = express.Router();


// create

router.post('/', authControllers.registerUser);

// update

// read

// delete

module.exports = router