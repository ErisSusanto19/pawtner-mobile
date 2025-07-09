// pawtner-mobile-develop/app/context/NotificationContext.jsx
import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useRef,
} from "react";
import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";

const NOTIFICATION_STORAGE_KEY = "@PawtnerNotificationStore";

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notificationListener = useRef();

  // Load notifications from storage on app start
  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const storedNotifications = await AsyncStorage.getItem(
          NOTIFICATION_STORAGE_KEY
        );
        if (storedNotifications) {
          const parsed = JSON.parse(storedNotifications);
          setNotifications(parsed);
          setUnreadCount(parsed.filter((n) => !n.isRead).length);
          console.log(
            `[NotificationContext] Loaded ${parsed.length} notifications.`
          );
        }
      } catch (error) {
        console.error(
          "[NotificationContext] Failed to load notifications from storage",
          error
        );
      }
    };
    loadNotifications();
  }, []);

  const saveNotifications = async (items) => {
    try {
      await AsyncStorage.setItem(
        NOTIFICATION_STORAGE_KEY,
        JSON.stringify(items)
      );
    } catch (error) {
      console.error(
        "[NotificationContext] Failed to save notifications to storage",
        error
      );
    }
  };

  useEffect(() => {
    // This listener only handles what happens when a notification is received
    // while the app is in the foreground.
    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        console.log(
          "[NotificationContext] Foreground notification received:",
          JSON.stringify(notification, null, 2)
        );
        const newNotification = {
          id: notification.request.identifier,
          ...notification.request.content,
          isRead: false,
        };
        setNotifications((prev) => {
          const updated = [newNotification, ...prev];
          saveNotifications(updated);
          setUnreadCount(updated.filter((n) => !n.isRead).length);
          return updated;
        });
      });

    // The navigation response listener is moved to RootNavigator
    return () => {
      if (notificationListener.current) notificationListener.current.remove();
    };
  }, []);

  const markAsRead = (notificationId) => {
    setNotifications((prev) => {
      const updated = prev.map((n) =>
        n.id === notificationId ? { ...n, isRead: true } : n
      );
      saveNotifications(updated);
      setUnreadCount(updated.filter((n) => !n.isRead).length);
      return updated;
    });
  };

  const markAllAsRead = () => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, isRead: true }));
      saveNotifications(updated);
      setUnreadCount(0);
      return updated;
    });
  };

  const value = { notifications, unreadCount, markAsRead, markAllAsRead };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  return useContext(NotificationContext);
};
