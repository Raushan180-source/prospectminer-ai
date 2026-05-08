import { useEffect, useRef, useCallback } from "react";
import socket from "../socket/socket.js";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Manages socket connection lifecycle and event subscriptions.
 * Connects on mount, joins user room, disconnects on unmount.
 */
const useSocket = (eventHandlers = {}) => {
  const { user } = useAuth();
  const handlersRef = useRef(eventHandlers);
  handlersRef.current = eventHandlers;

  useEffect(() => {
    if (!user) return;

    socket.connect();
    socket.emit("join", user._id);

    // Register all event handlers
    const entries = Object.entries(handlersRef.current);
    entries.forEach(([event, handler]) => socket.on(event, handler));

    return () => {
      entries.forEach(([event, handler]) => socket.off(event, handler));
      socket.disconnect();
    };
  }, [user]);

  return socket;
};

export default useSocket;
