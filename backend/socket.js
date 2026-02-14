const { Message } = require("./models");

module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    // Join a room (e.g., unique room for doctor-patient chat)
    socket.on("joinRoom", ({ roomId }) => {
      socket.join(roomId);
      console.log(`Socket ${socket.id} joined room: ${roomId}`);
    });

    // Handle sending message
    socket.on("sendMessage", async (data) => {
      const {
        roomId,
        senderId,       // Changed from sender_id
        senderRole,     // Changed from sender_role
        receiverId,     // Changed from receiver_id
        receiverRole,   // Changed from receiver_role
        message,
      } = data;

      console.log("Received message data:", data);

      // Save message in DB only if it is not already in the database
      try {
        // Check if the message already exists in the DB (avoid duplicates)
        const existingMessage = await Message.findOne({
          where: {
            sender_id: senderId,
            sender_role: senderRole,
            receiver_id: receiverId,
            message: message, // You can also add more conditions here if needed
          },
        });

        if (existingMessage) {
          console.log("Message already exists. Not saving again.");
          return; // Prevents saving and emitting the same message again
        }

        // Save message to the database
        const newMsg = await Message.create({
          sender_id: senderId,
          sender_role: senderRole,
          receiver_id: receiverId,
          receiver_role: receiverRole,
          message,
        });

        // Emit message to room only after saving it
        io.to(roomId).emit("receiveMessage", {
          ...newMsg.toJSON(),
          created_at: new Date().toISOString(),
        });
      } catch (err) {
        console.error("Error saving message:", err);
      }
    });

    socket.on("disconnect", () => {
      console.log("A user disconnected:", socket.id);
    });
  });
};
