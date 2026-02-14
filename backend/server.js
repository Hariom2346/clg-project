const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const sequelize = require("./config");
const apiRoutes = require("./api");
const socketHandler = require("./socket");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", apiRoutes);

const server = http.createServer(app);

// Initialize Socket.IO server
const io = new Server(server, {
  cors: {
    origin: "*", // Change this to your frontend URL in production
    methods: ["GET", "POST"],
  },
});

// Pass the io instance to socket handler
socketHandler(io);

const PORT = 80;
server.listen(PORT, async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connected");
    console.log(`Server running on http://localhost:${PORT}`);
  } catch (error) {
    console.error("Database connection error:", error);
  }
});
