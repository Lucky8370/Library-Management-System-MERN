const express = require("express");
const categoryControllers = require("../controllers/categoryControllers");

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRole = require("../middleware/authorizeRole");

const router = express.Router();

// post - create
router.post(
  "/",
  authMiddleware,
  authorizeRole("admin", "librarian"),
  categoryControllers.createCategory,
);

// put - update
router.put(
  "/:id",
  authMiddleware,
  authorizeRole("admin"),
  categoryControllers.updateCategory,
);

// get - read
router.get("/", authMiddleware, categoryControllers.getAllCategories);
router.get("/:id", authMiddleware, categoryControllers.getCategoryById);

// delete - delete
router.delete(
  "/:id",
  authMiddleware,
  authorizeRole("admin"),
  categoryControllers.deleteCategory,
);

module.exports = router;
