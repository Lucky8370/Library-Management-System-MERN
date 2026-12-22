// ECONNREFUSED error solution -
// Normally, Node.js uses your system's configured DNS resolver.
// We're explicitly telling Node.js to use Google's public DNS servers instead:
// - 8.8.8.8
// - 8.8.4.4
// This can bypass problems with your default DNS resolver.
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// code starts from here
require("dotenv").config({
  path: require("node:path").join(__dirname, ".env"),
});

const connectDB = require("./config/db.js");
const express = require("express");
const cors = require("cors");
const categoryRoutes = require("./routes/categoryRoutes.js");
const bookRoutes = require("./routes/bookRouters.js");
const authRoutes = require("./routes/authRoutes.js");
const transactionRoutes = require("./routes/transactionRoutes.js");

const app = express();

// Middlewares

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// APIs
app.use("/api/categories", categoryRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);

// test route
app.get("/", (req, res) => {
  res.send("library management system test API is running");
});

async function startServer() {
  await connectDB();

  // Server
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`server is running on port: ${PORT}`);
  });
}
startServer().catch((error) => {
  console.error("error in starting the server: ", error)
  process.exit(1);
});
