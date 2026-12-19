const express = require('express');
const  categoryControllers = require('../controllers/categoryControllers')

const router = express.Router();

router.get('/', categoryControllers.getAllCategories);




module.exports = router;