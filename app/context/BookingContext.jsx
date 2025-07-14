import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import { apiGetMyBookings } from "../services/api";
import { mapDataToView } from "../utils/mappers";
import isEqual from "lodash.isequal";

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

      const sortedBookings = enrichedBookings.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

      if (!isEqual(bookings, sortedBookings)) {
        setBookings(sortedBookings);
      }
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
      setBookings([]);
    } finally {
      setIsLoading(false);
    }
  }, [token, user?.id]);

  useEffect(() => {
    if (user?.id) {
      fetchBookingsForUser();
    } else {
      setBookings([]);
    }
  }, [user?.id, fetchBookingsForUser]);

  const addBooking = (bookingPayload) => {
    if (!user) return null;
    setBookings((currentBookings) => [bookingPayload, ...currentBookings]);
    return bookingPayload;
  };

  const clearBookingStatus = useCallback(() => {
    console.log("Booking status cleared.");
  }, []);

  return (
    <BookingContext.Provider
      value={{
        bookings,
        addBooking,
        isLoading,
        fetchBookingsForUser,
        clearBookingStatus,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBookings = () => useContext(BookingContext);
