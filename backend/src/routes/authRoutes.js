const express = require("express");
const authControllers = require("../controllers/authControllers");

const router = express.Router();

// create

router.post("/register", authControllers.registerUser);
router.post("/login", authControllers.loginUser);

// update

// read

// delete

module.exports = router;
