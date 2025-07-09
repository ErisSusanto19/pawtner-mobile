import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Animated,
  Easing,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";

const generateCalendarDays = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days = [];
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(year, month, i));
  }
  return days;
};

const DateTimePickerModal = ({
  isVisible,
  onClose,
  onConfirm,
  initialDate,
  initialTime,
  operatingHours,
  serviceDuration,
}) => {
  const [currentMonthDate, setCurrentMonthDate] = useState(
    initialDate || new Date()
  );
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [selectedTime, setSelectedTime] = useState(initialTime);

  const slideAnim = useRef(new Animated.Value(800)).current;

  useEffect(() => {
    if (isVisible) {
      setSelectedDate(initialDate);
      setSelectedTime(initialTime);
      setCurrentMonthDate(initialDate || new Date());
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 800,
        duration: 250,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible, initialDate, initialTime]);

  const calendarDays = useMemo(
    () => generateCalendarDays(currentMonthDate),
    [currentMonthDate]
  );

  const timeSlots = useMemo(() => {
    if (!selectedDate || !operatingHours) return [];
    const dayOfWeek = selectedDate.toLocaleDateString("en-US", {
      weekday: "long",
    });
    const dayKey = dayOfWeek.toLowerCase();
    const dayHoursString = operatingHours[dayKey];

    if (!dayHoursString || dayHoursString.toLowerCase() === "closed") return [];

    const [openStr, closeStr] = dayHoursString.split("-");
    const [openHour, openMinute] = openStr.split(":").map(Number);
    const [closeHour, closeMinute] = closeStr.split(":").map(Number);

    const slots = [];
    let currentTime = new Date(selectedDate);
    currentTime.setHours(openHour, openMinute, 0, 0);
    const closeTime = new Date(selectedDate);
    closeTime.setHours(closeHour, closeMinute, 0, 0);

    while (currentTime < closeTime) {
      slots.push(new Date(currentTime));
      currentTime.setMinutes(
        currentTime.getMinutes() + (serviceDuration || 60)
      );
    }
    return slots;
  }, [selectedDate, operatingHours, serviceDuration]);

  const changeMonth = (amount) => {
    setCurrentMonthDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + amount, 1)
    );
  };

  const handleConfirm = () => {
    onConfirm(selectedDate, selectedTime);
  };

  return (
    <Modal
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}
      animationType="none"
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Animated.View
          style={[
            styles.modalContainer,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Pressable>
            <View style={styles.header}>
              <Text style={styles.headerTitle}>Select Date & Time</Text>
            </View>

            {/* Calendar Header */}
            <View style={styles.calendarHeader}>
              <TouchableOpacity
                onPress={() => changeMonth(-1)}
                style={styles.arrowButton}
              >
                <Ionicons
                  name="chevron-back"
                  size={24}
                  color={colors.textPrimary}
                />
              </TouchableOpacity>
              <Text style={styles.monthText}>
                {currentMonthDate.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </Text>
              <TouchableOpacity
                onPress={() => changeMonth(1)}
                style={styles.arrowButton}
              >
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={colors.textPrimary}
                />
              </TouchableOpacity>
            </View>

            {/* Day Names */}
            <View style={styles.dayNamesContainer}>
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <Text key={day} style={styles.dayNameText}>
                  {day}
                </Text>
              ))}
            </View>

            {/* Calendar Grid */}
            <FlatList
              data={calendarDays}
              keyExtractor={(item, index) => index.toString()}
              numColumns={7}
              renderItem={({ item }) => {
                if (!item) return <View style={styles.dayCell} />;
                const isSelected =
                  selectedDate?.toDateString() === item.toDateString();
                const isPast =
                  item < new Date(new Date().setDate(new Date().getDate() - 1));
                return (
                  <TouchableOpacity
                    style={styles.dayCell}
                    disabled={isPast}
                    onPress={() => {
                      setSelectedDate(item);
                      setSelectedTime(null);
                    }}
                  >
                    <View
                      style={[
                        styles.dayTextWrapper,
                        isSelected && styles.daySelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          isPast && styles.dayPast,
                          isSelected && styles.dayTextSelected,
                        ]}
                      >
                        {item.getDate()}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              }}
            />

            <Text style={styles.timeTitle}>Available Slots</Text>
            {selectedDate ? (
              timeSlots.length > 0 ? (
                <FlatList
                  data={timeSlots}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => item.toISOString()}
                  renderItem={({ item }) => {
                    const isSelected =
                      selectedTime?.getTime() === item.getTime();
                    return (
                      <TouchableOpacity
                        style={[
                          styles.timeChip,
                          isSelected && styles.timeChipSelected,
                        ]}
                        onPress={() => setSelectedTime(item)}
                      >
                        <Text
                          style={[
                            styles.timeChipText,
                            isSelected && styles.timeChipTextSelected,
                          ]}
                        >
                          {item.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </Text>
                      </TouchableOpacity>
                    );
                  }}
                />
              ) : (
                <Text style={styles.noSlotsText}>
                  No available slots for this day.
                </Text>
              )
            ) : (
              <Text style={styles.noSlotsText}>
                Please select a date to see available times.
              </Text>
            )}

            <TouchableOpacity
              style={[
                styles.confirmButton,
                !selectedTime && styles.disabledButton,
              ]}
              disabled={!selectedTime}
              onPress={handleConfirm}
            >
              <Text style={styles.confirmButtonText}>Confirm</Text>
            </TouchableOpacity>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  modalContainer: {
    backgroundColor: colors.appBackground,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
    maxHeight: "90%",
  },
  header: { alignItems: "center", marginBottom: 15 },
  headerTitle: {
    fontFamily: "Besley_700Bold",
    fontSize: 22,
    color: colors.textBrown,
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  arrowButton: { padding: 5 },
  monthText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 18,
    color: colors.textPrimary,
  },
  dayNamesContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 10,
  },
  dayNameText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.textSecondary,
    width: "14.2%",
    textAlign: "center",
  },
  dayCell: {
    width: "14.2%",
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  dayTextWrapper: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 18,
  },
  daySelected: { backgroundColor: colors.accent },
  dayText: { fontFamily: "Nunito_600SemiBold", fontSize: 16 },
  dayTextSelected: { color: "white" },
  dayPast: { color: colors.textSecondary, opacity: 0.5 },
  timeTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.textPrimary,
    marginTop: 20,
    marginBottom: 10,
  },
  timeChip: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    backgroundColor: colors.buttonSecondaryBg,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  timeChipSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  timeChipText: { fontFamily: "Nunito_600SemiBold", color: colors.textPrimary },
  timeChipTextSelected: { color: "white", fontFamily: "Nunito_700Bold" },
  noSlotsText: {
    textAlign: "center",
    fontFamily: "Nunito_400Regular",
    color: colors.textSecondary,
    paddingVertical: 15,
  },
  confirmButton: {
    backgroundColor: colors.accent,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },
  confirmButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: "white",
  },
  disabledButton: { backgroundColor: colors.buttonSecondaryBg },
});

export default DateTimePickerModal;
