import React, { useRef, useCallback } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  Animated,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import TopBar from "../../components/TopBar/TopBar";
import ItemDetailView from "../../components/ItemDetailView";
import { colors } from "../../constants/colors";
import { useBookings } from "../../context/BookingContext";

const { width } = Dimensions.get("window");
const FULL_BUTTON_WIDTH = width - 40;
const ICON_BUTTON_WIDTH = 60;

const ServiceDetailScreen = ({ route, navigation }) => {
  const { service } = route.params;
  const { clearBookingStatus } = useBookings();
  const scrollY = useRef(new Animated.Value(0)).current;
  const isServiceInactive = !service.isActive;

  useFocusEffect(
    useCallback(() => {
      console.log("ServiceDetailScreen focused, clearing booking status.");
      clearBookingStatus();
    }, [clearBookingStatus])
  );

  const handleBooking = () => {
    navigation.navigate("BookService", {
      service: service,
    });
  };

  const serviceItem = {
    ...service,
    price: service.basePrice,
    stockQuantity: service.capacityPerDay,
    type: "service",
  };

  const animationRange = [0, 150];

  const buttonWidth = scrollY.interpolate({
    inputRange: animationRange,
    outputRange: [ICON_BUTTON_WIDTH, FULL_BUTTON_WIDTH],
    extrapolate: "clamp",
  });

  const buttonBorderRadius = scrollY.interpolate({
    inputRange: animationRange,
    outputRange: [30, 12],
    extrapolate: "clamp",
  });

  const textContainerWidth = scrollY.interpolate({
    inputRange: [75, 150],
    outputRange: [0, FULL_BUTTON_WIDTH - ICON_BUTTON_WIDTH - 20],
    extrapolate: "clamp",
  });

  const textOpacity = scrollY.interpolate({
    inputRange: [75, 150],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <TopBar
        leftComponent={
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.topBarButton}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        }
        title=""
        rightComponent={<View style={{ width: 40 }} />}
      />
      <ItemDetailView
        item={serviceItem}
        navigation={navigation}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
      />

      <View style={styles.footer}>
        <Animated.View
          style={{ width: buttonWidth, borderRadius: buttonBorderRadius }}
        >
          <TouchableOpacity
            style={[
              styles.ctaButton,
              isServiceInactive && styles.ctaButtonDisabled,
            ]}
            onPress={handleBooking}
            disabled={isServiceInactive}
            activeOpacity={0.8}
          >
            <View style={styles.buttonContentWrapper}>
              <Ionicons
                name="calendar-outline"
                size={24}
                color={
                  isServiceInactive
                    ? colors.textSecondary
                    : colors.buttonPrimaryText
                }
              />
              <Animated.View
                style={{ width: textContainerWidth, opacity: textOpacity }}
              >
                <Text style={styles.ctaButtonText} numberOfLines={1}>
                  {isServiceInactive ? "Not Available" : "Book Now"}
                </Text>
              </Animated.View>
            </View>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.appBackground },
  topBarButton: {
    backgroundColor: colors.buttonSecondaryBg,
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    right: 0,
    padding: 20,
    paddingBottom: 30,
    alignItems: "flex-end",
    pointerEvents: "box-none",
  },
  ctaButton: {
    backgroundColor: colors.accent,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    pointerEvents: "auto",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.iconBrown,
  },
  buttonContentWrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  ctaButtonDisabled: {
    backgroundColor: colors.buttonSecondaryBg,
  },
  ctaButtonText: {
    color: colors.buttonPrimaryText,
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    marginLeft: 0,
    textAlign: "center",
  },
});

export default ServiceDetailScreen;
