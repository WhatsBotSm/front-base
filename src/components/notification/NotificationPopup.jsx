// components/NotificationPopup.jsx
import React from "react";
import { useNotification } from "@/contexts/notification/NotificationContext";

const NotificationPopup = () => {
  const { notification, clearNotification } = useNotification();

  if (!notification) {
    return null;
  }

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <h4>{notification.title}</h4>
        <p>{notification.body}</p>
        <button onClick={clearNotification}>Close</button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    position: "fixed",
    bottom: "20px",
    right: "20px",
    backgroundColor: "#333",
    color: "#fff",
    padding: "10px",
    borderRadius: "8px",
    boxShadow: "0 2px 10px rgba(0, 0, 0, 0.2)",
  },
  content: {
    display: "flex",
    flexDirection: "column",
  },
};

export default NotificationPopup;
