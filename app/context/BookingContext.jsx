import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import { apiGetMyBookings } from "../services/api"; // Import the real API function
import { mapDataToView } from "../utils/mappers";

const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchBookingsForUser = useCallback(async () => {
    if (!user || !token) {
      setBookings([]);
      return;
    }
    setIsLoading(true);
    try {
      const fetchedBookingsPage = await apiGetMyBookings(token);
      const enrichedBookings = (fetchedBookingsPage.content || []).map(
        (booking) => ({
          ...booking,
          service: {
            ...booking.service,
            ...mapDataToView(booking.service),
          },
        })
      );
      if (
        bookings.length !== enrichedBookings.length ||
        !bookings.every((b, i) => b.id === enrichedBookings[i].id)
      ) {
        setBookings(enrichedBookings);
      }
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
      setBookings([]);
    } finally {
      setIsLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    if (user?.id) {
      fetchBookingsForUser();
    } else {
      setBookings([]);
    }
  }, [user, fetchBookingsForUser]);

  const addBooking = (bookingPayload) => {
    if (!user) return null;
    // Optimistically add the new booking to the UI before a full refetch
    setBookings((currentBookings) => [bookingPayload, ...currentBookings]);
    return bookingPayload;
  };

  return (
    <BookingContext.Provider
      value={{ bookings, addBooking, isLoading, fetchBookingsForUser }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBookings = () => {
  return useContext(BookingContext);
};
