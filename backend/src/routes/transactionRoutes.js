const express = require("express");
const transactionControllers = require("../controllers/transactionControllers");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRole = require("../middleware/authorizeRole");

const router = express.Router();

// create
router.post(
  "/issue",
  authMiddleware,
  authorizeRole("admin", "librarian"),
  transactionControllers.issueBook,
);

// update
router.put(
  "/:id/return",
  authMiddleware,
  authorizeRole("admin", "librarian"),
  transactionControllers.returnBook,
);

// read
router.get(
  "/",
  authMiddleware,
  authorizeRole("admin", "librarian"),
  transactionControllers.getAllTransactions,
);
router.get(
  "/my",
  authMiddleware,
  transactionControllers.getMyTransactions,
);

// delete

module.exports = router;
