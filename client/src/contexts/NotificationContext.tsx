import React, { createContext, useContext } from "react";
import toast, { Toaster } from "react-hot-toast";

interface NotificationContextProps {
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showInfo: (message: string) => void;
}

const NotificationContext = createContext<NotificationContextProps | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const showSuccess = (message: string) => {
    toast.success(message, {
      iconTheme: {
        primary: "#10B981", // Success green
        secondary: "#0A0C10",
      },
    });
  };

  const showError = (message: string) => {
    toast.error(message, {
      iconTheme: {
        primary: "#EF4444", // Danger red
        secondary: "#0A0C10",
      },
    });
  };

  const showInfo = (message: string) => {
    toast(message, {
      icon: "ℹ️",
      style: {
        border: "1px solid #2563EB",
        color: "#F1F5F9",
      },
    });
  };

  return (
    <NotificationContext.Provider value={{ showSuccess, showError, showInfo }}>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#111318", // surface
            color: "#F1F5F9", // text-primary
            border: "1px solid #2A2D3A", // border
            borderRadius: "0.75rem", // rounded-xl
            fontFamily: "Inter, sans-serif",
            fontSize: "0.875rem",
          },
        }}
      />
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used inside a NotificationProvider");
  }
  return context;
};
