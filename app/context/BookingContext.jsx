import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";

const initialBookingsDB = [
  {
    id: "1",
    userId: "d9b7a428-9d48-4e8c-a128-2c49a1d417a5",
    bookingNumber: "#987654321",
    bookingDate: "July 20, 2024",
    bookingTime: "10:00 AM",
    status: "Confirmed",
    pet: "Buddy",
    clientAddress: "123 Maple Street, Anytown, CA 91234",
    paymentMethod: "Credit Card ending in 1234",
    service: {
      name: "Full Grooming",
      duration: "120 minutes",
      price: 75.0,
      icon: "cut-outline",
    },
    total: 75.0,
  },
];

const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchBookingsForUser = useCallback((userId) => {
    setIsLoading(true);
    setTimeout(() => {
      const userBookings = initialBookingsDB.filter((b) => b.userId === userId);
      setBookings(userBookings);
      setIsLoading(false);
    }, 500);
  }, []);

  useEffect(() => {
    if (user?.id) {
      fetchBookingsForUser(user.id);
    } else {
      setBookings([]);
    }
  }, [user, fetchBookingsForUser]);

  const addBooking = (bookingPayload) => {
    if (!user) return null;

    const newBooking = {
      ...bookingPayload,
      id: Date.now().toString(),
      userId: user.id,
    };

    initialBookingsDB.unshift(newBooking);
    setBookings((currentBookings) => [newBooking, ...currentBookings]);
    return newBooking;
  };

  return (
    <BookingContext.Provider value={{ bookings, addBooking, isLoading }}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBookings = () => {
  return useContext(BookingContext);
};
