import React, { createContext, useState, useContext } from "react";

const initialBookings = [
  {
    id: "1",
    bookingNumber: "#987654321",
    bookingDate: "July 20, 2024",
    bookingTime: "10:00 AM",
    status: "Confirmed",
    pet: "Buddy",
    clientAddress: "123 Maple Street, Anytown, CA 91234",
    paymentMethod: "Credit Card ending in 1234",
    service: {
      name: "Full Grooming",
      image: require("../../assets/full-grooming.png"),
      duration: "120 minutes",
      price: 75.0,
    },
    total: 75.0,
  },
];

const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
  const [bookings, setBookings] = useState(initialBookings);

  const addBooking = (newBooking) => {
    setBookings((prevBookings) => [newBooking, ...prevBookings]);
  };

  return (
    <BookingContext.Provider value={{ bookings, addBooking }}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBookings = () => {
  return useContext(BookingContext);
};
