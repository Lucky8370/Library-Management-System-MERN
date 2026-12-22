const express = require("express");
const bookControllers = require("../controllers/bookControllers");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRole = require("../middleware/authorizeRole");

const router = express.Router();

// create

router.post(
  "/",
  authMiddleware,
  authorizeRole("admin", "librarian"),
  bookControllers.addBook,
);

// update

router.put(
  "/:id",
  authMiddleware,
  authorizeRole("admin", "librarian"),
  bookControllers.updateBook,
);

// read

router.get("/", authMiddleware, bookControllers.getAllBooks);
router.get("/:id", authMiddleware, bookControllers.getBookById);

// delete

router.delete(
  "/:id",
  authMiddleware,
  authorizeRole("admin"),
  bookControllers.deleteBook,
);

module.exports = router;
