import { useState, useEffect } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { Send, MessageSquare, Search, User, Users } from "lucide-react";

const socket = io("http://localhost:80");

function ChatPage() {
  const [chatList, setChatList] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const userID = localStorage.getItem("userID");
  const role = localStorage.getItem("role");

  // Fetch existing chats (when no search)
  useEffect(() => {
    if (searchQuery.trim() === "") {
      axios
        .get(`http://localhost:80/api/getChatList/${userID}/${role}`)
        .then((response) => {
          console.log('Chat List Response:', response.data);
          setChatList(response.data);
        })
        .catch((err) => console.error("Error fetching chat list:", err));
    }
  }, [searchQuery, userID, role]);

  // Fetching doctors when search query changes
  useEffect(() => {
    if (searchQuery.trim() === "") return;
  
    const endpoint = role === "patient" 
      ? "http://localhost:80/api/chat/doctors"
      : "http://localhost:80/api/chat/patients";
  
    axios
      .get(endpoint)
      .then((res) => {
        const filtered = res.data.filter((user) =>
          (user.doctor_name || user.patient_name).toLowerCase().includes(searchQuery.toLowerCase()) ||
          (user.doctor_email || user.patient_email).toLowerCase().includes(searchQuery.toLowerCase())
        );
  
        const newFormat = filtered.map((user) => {
          const isPatient = role === "doctor";  // because doctor searches patients
          return {
            chatPartnerId: isPatient ? user.patient_id : user.doctor_id,
            chatPartnerName: isPatient ? user.patient_name : user.doctor_name,
            receiver_id: isPatient ? user.patient_id : user.doctor_id,
            receiver_role: isPatient ? "patient" : "doctor",
            sender_id: userID,
            sender_role: role,
          };
        });
        
  
        setChatList(newFormat);
      })
      .catch((err) => console.error("Error fetching chat partners:", err));
  }, [searchQuery, userID, role]);
  

  useEffect(() => {
    socket.on("receiveMessage", (msg) => {
      if (selectedChat && selectedChat.roomId === msg.roomId) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => {
      socket.off("receiveMessage");
    };
  }, [selectedChat]);

  useEffect(() => {
    if (!selectedChat) return;

    axios
      .get(`http://localhost:80/api/messages/getMessages/${selectedChat.roomId}`)
      .then((res) => {
        setMessages(res.data);
      })
      .catch((err) => console.error("Error fetching messages:", err));

    socket.emit("joinRoom", { roomId: selectedChat.roomId });
  }, [selectedChat]);

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleChatSelect = (chat) => {
    const roomId = `chat-${chat.sender_id}-${chat.receiver_id}`;
    setSelectedChat({ ...chat, roomId });
  };
  
  const sendMessage = () => {
    if (input.trim() === "") return;
  
    const messagePayload = {
      roomId: selectedChat.roomId,
      senderId: userID,
      senderRole: role,
      receiverId: selectedChat.receiver_id,
      receiverRole: selectedChat.receiver_role,
      message: input,
    };
  
    // Add the message to state before sending it
    const newMessage = {
      ...messagePayload,
      created_at: new Date(),
      sender_role: role,
      message: input,
    };
    setMessages((prev) => [...prev, newMessage]);
  
    axios
      .post("http://localhost:80/api/messages/sendMessage", messagePayload)
      .then(() => {
        socket.emit("sendMessage", messagePayload);
      })
      .catch((err) => console.error("Error sending message:", err));
  
    setInput(""); // Clear input after sending
  };
  

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  // Auto-scroll to the latest message
  useEffect(() => {
    const chatContainer = document.getElementById("chatContainer");
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    console.log(chatList, "__________________");
  }, [chatList]);

  return (
    <div className="min-vh-100 bg-light py-4">
      <div className="container-fluid">
        <div className="row g-4">
          {/* Sidebar */}
          <div className="col-md-4 col-lg-3">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-header bg-success bg-opacity-10 border-0 py-3 d-flex align-items-center">
                <div className="bg-success bg-opacity-25 rounded-circle p-2 me-3">
                  <Users className="text-success" size={20} />
                </div>
                <h2 className="h5 mb-0 fw-bold">Conversations</h2>
              </div>
              
              <div className="p-3 border-bottom">
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <Search size={16} className="text-muted" />
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0 ps-0"
                    placeholder="Search doctor by name or email"
                    value={searchQuery}
                    onChange={handleSearch}
                  />
                </div>
              </div>
              
              <div className="overflow-auto" style={{ maxHeight: "calc(100vh - 200px)" }}>
                {chatList.length === 0 ? (
                  <div className="text-center text-muted py-5">
                    <p>No conversations found</p>
                  </div>
                ) : (
                  <div className="list-group list-group-flush">
                    {chatList.map((chat) => (
                      <button
                        key={chat.chatPartnerId + chat.receiver_id}
                        className={`list-group-item list-group-item-action d-flex align-items-center ${
                          selectedChat && selectedChat.chatPartnerId === chat.chatPartnerId
                            ? "active bg-success bg-opacity-10 text-success"
                            : ""
                        }`}
                        onClick={() => handleChatSelect(chat)}
                      >
                        <div className="bg-light rounded-circle p-2 me-3">
                          <User size={16} className={`${
                            selectedChat && selectedChat.chatPartnerId === chat.chatPartnerId
                              ? "text-success" 
                              : "text-muted"
                          }`} />
                        </div>
                        <div className="d-flex flex-column flex-grow-1">
                          <span className="fw-medium">{chat.chatPartnerName}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Chat Area */}
          <div className="col-md-8 col-lg-9">
            <div className="card border-0 shadow-sm h-100">
              {selectedChat ? (
                <>
                  <div className="card-header bg-success bg-opacity-10 border-0 py-3 d-flex align-items-center">
                    <div className="bg-success bg-opacity-25 rounded-circle p-2 me-3">
                      <MessageSquare className="text-success" size={20} />
                    </div>
                    <div>
                      <h2 className="h5 mb-0 fw-bold">{selectedChat.chatPartnerName}</h2>
                    </div>
                  </div>

                  <div 
                    id="chatContainer"
                    className="card-body p-3 d-flex flex-column" 
                    style={{ 
                      height: "calc(100vh - 260px)", 
                      overflowY: "auto" 
                    }}
                  >
                    {messages.length === 0 ? (
                      <div className="text-center text-muted my-auto py-5">
                        <MessageSquare size={40} className="text-muted mb-3 opacity-50" />
                        <p>No messages yet. Start the conversation!</p>
                      </div>
                    ) : (
                      messages.map((msg, i) => (
                        <div
                          key={i}
                          className={`mb-2 p-3 rounded-3 ${
                            msg.sender_role === role
                              ? "bg-success bg-opacity-10 text-dark ms-auto"
                              : "bg-light me-auto"
                          }`}
                          style={{
                            maxWidth: "75%",
                            alignSelf: msg.sender_role === role ? "flex-end" : "flex-start",
                          }}
                        >
                          <div className="small text-muted mb-1">
                            {msg.sender_role === role ? "You" : selectedChat.chatPartnerName} · {" "}
                            {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </div>
                          <div>{msg.message}</div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="card-footer bg-white p-3 border-top">
                    <div className="input-group">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Type your message..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                      />
                      <button
                        className="btn btn-success"
                        type="button"
                        onClick={sendMessage}
                        disabled={input.trim() === ""}
                      >
                        <Send size={18} />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="d-flex flex-column align-items-center justify-content-center h-100 text-center p-4">
                  <MessageSquare size={60} className="text-muted mb-3 opacity-25" />
                  <h3 className="h5 fw-bold">No conversation selected</h3>
                  <p className="text-muted">Select a conversation from the sidebar or search for a doctor to start chatting.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChatPage;