const express = require('express');
const bookControllers = require("../controllers/bookControllers");

const router = express.Router();

// create

router.post("/", bookControllers.addBook);

// update

router.put("/:id", bookControllers.updateBook);

// read

router.get("/", bookControllers.getAllBooks);
router.get("/:id", bookControllers.getBookById);

// delete

router.delete("/:id", bookControllers.deleteBook);


module.exports = router;