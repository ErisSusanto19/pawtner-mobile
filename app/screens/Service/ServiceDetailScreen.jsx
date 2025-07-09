// pawtner-mobile-develop/app/screens/Service/ServiceDetailScreen.jsx
import React, { useRef } from "react";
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
import TopBar from "../../components/TopBar/TopBar";
import ItemDetailView from "../../components/ItemDetailView";
import { colors } from "../../constants/colors";

const { width } = Dimensions.get("window");
const FULL_BUTTON_WIDTH = width - 40;
const ICON_BUTTON_WIDTH = 60;

const ServiceDetailScreen = ({ route, navigation }) => {
  const { service } = route.params;
  const scrollY = useRef(new Animated.Value(0)).current;
  const isServiceInactive = !service.isActive;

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

  // --- Animation logic copied from ProductDetailScreen ---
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
        title={service.name}
        rightComponent={<View style={{ width: 40 }} />}
      />
      <ItemDetailView
        item={serviceItem}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
      />

      {/* --- Footer with animated button, matching ProductDetailScreen --- */}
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
