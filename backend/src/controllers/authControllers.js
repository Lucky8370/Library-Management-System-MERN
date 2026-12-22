const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const usersModel = require("../models/User");

async function registerUser(req, res) {
  try {
    const { name, phone, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "name, email and password are required",
      });
    }

    const emailExists = await usersModel.findOne({ email });
    if (!emailExists) {
      const hash = await bcrypt.hash(password, 12);
      const userData = {
        name,
        phone,
        email,
        password: hash,
        isActive: true,
        role: "student",
      };
      const user = await usersModel.create(userData);
      res.status(201).json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      });
    } else {
      res.status(409).json({
        message: "credential already exists ",
      });
    }
  } catch (error) {
    console.error("error in registerUserController", error);
    res.status(500).json({ message: "error in userControllers" });
  }
}

async function loginUser(req, res) {
  try {
    const { email, password } = req.body;

    const user = await usersModel.findOne({ email });
    if (!user) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }

    const accessToken = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "1d" },
    );

    res.status(200).json({ message: "Successfully logged in", accessToken });
  } catch (error) {
    console.error("error in loginUserController", error);
    res.status(500).json({ message: "error in userControllers" });
  }
}

const authControllers = {
  registerUser,
  loginUser,
};

module.exports = authControllers;
