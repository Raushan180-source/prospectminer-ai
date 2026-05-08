import { io } from "socket.io-client";

// Single socket instance shared across the app
const socket = io(import.meta.env.VITE_API_URL || "http://localhost:5000", {
  autoConnect: false, // Connect manually after login
  transports: ["websocket"],
});

export default socket;
