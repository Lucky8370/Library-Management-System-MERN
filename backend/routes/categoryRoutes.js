const express = require('express');
const  categoryControllers = require('../controllers/categoryControllers')

const router = express.Router();

// post - create
router.post('/', categoryControllers.createCategory);

// put - update
router.put('/:id', categoryControllers.updateCategory)

// get - read
router.get('/', categoryControllers.getAllCategories);
router.get('/:id', categoryControllers.getCategoryById);

// delete - delete
router.delete('/:id', categoryControllers.deleteCategory)



module.exports = router;