const bcrypt = require("bcryptjs");
const usersModel = require("../models/User");

async function registerUser(req, res) {
  try {
    const { name, phone, email, password } = req.body;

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

const authControllers = {
  registerUser,
};

module.exports = authControllers;
