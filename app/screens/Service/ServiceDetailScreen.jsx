import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import TopBar from "../../components/TopBar/TopBar";
import ItemDetailView from "../../components/ItemDetailView";
import { colors } from "../../constants/colors";
import { apiGetBusinessById } from "../../services/api";

const ServiceDetailScreen = ({ route, navigation }) => {
  const { service } = route.params;
  const [businessName, setBusinessName] = useState(
    service.businessName || "Loading..."
  );

  useEffect(() => {
    if (!service.businessName && service.businessId) {
      apiGetBusinessById(service.businessId).then((business) => {
        if (business && business.businessName) {
          setBusinessName(business.businessName);
        } else {
          setBusinessName("Service Provider");
        }
      });
    }
  }, [service.businessId, service.businessName]);

  const handleBooking = () => {
    navigation.navigate("BookService", {
      service: { ...service, businessName },
    });
  };

  const ctaButton = (
    <TouchableOpacity style={styles.ctaButton} onPress={handleBooking}>
      <Ionicons
        name="calendar-outline"
        size={22}
        color={colors.buttonPrimaryText}
      />
      <Text style={styles.ctaButtonText}>Book Now</Text>
    </TouchableOpacity>
  );

  const serviceItem = {
    ...service,
    price: service.basePrice || service.price || 0,
    ratingCount: service.ratingCount || 0,
    rating: service.rating || 0,
    icon: service.icon || "star",
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* THIS IS THE FIX: Pass the `businessName` state variable to the title prop */}
      <TopBar
        leftComponent={
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.topBarButton}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        }
        title={businessName}
        rightComponent={<View style={{ width: 40 }} />}
      />
      <ItemDetailView item={serviceItem} ctaButton={ctaButton} />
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
  ctaButton: {
    flexDirection: "row",
    backgroundColor: colors.accent,
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    paddingHorizontal: 50,
    marginBottom: 20,
  },
  ctaButtonText: {
    color: colors.buttonPrimaryText,
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    marginLeft: 10,
  },
});

export default ServiceDetailScreen;
