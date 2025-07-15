import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import SegmentedControl from "./SegmentedControl/SegmentedControl";
import { colors } from "../constants/colors";

const AddressSelector = ({
  deliveryType,
  setDeliveryType,
  selectedDeliveryLocationType,
  setSelectedDeliveryLocationType,
  deliveryAddressDetail,
  setDeliveryAddressDetail,
  displayAddress,
  isPickupAvailable,
  pickupBusiness,
  onUseCurrentGps,
  onEditAddress,
  isBookingService = false, // New prop
}) => {
  return (
    <View>
      <Text style={styles.cardTitleCombined}>{isBookingService ? "Service Options" : "Delivery Options"}</Text>
      <SegmentedControl
        segments={isBookingService ? [
          { label: "Service at Home", value: "DELIVERY" },
          {
            label: "Service at Store",
            value: "PICKUP",
            disabled: !isPickupAvailable,
          },
        ] : [
          { label: "Deliver to Home", value: "DELIVERY" },
          {
            label: "Pick up at Store",
            value: "PICKUP",
            disabled: !isPickupAvailable,
          },
        ]}
        activeSegment={deliveryType}
        onChange={setDeliveryType}
      />

      {deliveryType === "DELIVERY" ? (
        <>
          <View style={styles.addressCard}>
            <View style={styles.addressCardHeader}>
              <Text style={styles.addressCardTitle}>{isBookingService ? "Service at" : "Deliver to"}</Text>
              <TouchableOpacity onPress={onEditAddress}>
                <Ionicons
                  name="pencil-outline"
                  size={22}
                  color={colors.accent}
                />
              </TouchableOpacity>
            </View>
            <Text style={styles.addressText} numberOfLines={3}>
              {displayAddress}
            </Text>
            <View style={styles.addressActions}>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  selectedDeliveryLocationType === "CURRENT_GPS" &&
                    styles.actionButtonActive,
                ]}
                onPress={async () => {
                  setSelectedDeliveryLocationType("CURRENT_GPS");
                  if (onUseCurrentGps) await onUseCurrentGps();
                }}
              >
                <Ionicons
                  name="locate-outline"
                  size={18}
                  color={
                    selectedDeliveryLocationType === "CURRENT_GPS"
                      ? colors.buttonPrimaryText
                      : colors.accent
                  }
                />
                <Text
                  style={[
                    styles.actionButtonText,
                    selectedDeliveryLocationType === "CURRENT_GPS" &&
                      styles.actionButtonTextActive,
                  ]}
                >
                  Current GPS
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  selectedDeliveryLocationType === "HOME_ADDRESS" &&
                    styles.actionButtonActive,
                ]}
                onPress={() => setSelectedDeliveryLocationType("HOME_ADDRESS")}
              >
                <Ionicons
                  name="home-outline"
                  size={18}
                  color={
                    selectedDeliveryLocationType === "HOME_ADDRESS"
                      ? colors.buttonPrimaryText
                      : colors.accent
                  }
                />
                <Text
                  style={[
                    styles.actionButtonText,
                    selectedDeliveryLocationType === "HOME_ADDRESS" &&
                      styles.actionButtonTextActive,
                  ]}
                >
                  Home Address
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.detailLocationContainer}>
            <Ionicons
              name="information-circle-outline"
              size={24}
              color={colors.textSecondary}
              style={styles.detailIcon}
            />
            <TextInput
              style={styles.detailLocationInput}
              placeholder={isBookingService ? "Add service notes (e.g., pet behavior)" : "Add delivery notes (e.g., black gate)"}
              placeholderTextColor={colors.textSecondary}
              value={deliveryAddressDetail}
              onChangeText={setDeliveryAddressDetail}
              multiline
            />
          </View>
        </>
      ) : (
        <>
          <Text style={styles.currentAddressLabel}>Pickup Location:</Text>
          <View style={styles.addressDetailsCombined}>
            <Text style={styles.addressLineCombined} numberOfLines={3}>
              {pickupBusiness?.businessAddress || "Loading pickup address..."}
            </Text>
          </View>
          <Text style={styles.pickupInfoText}>
            You will pick up your order at{" "}
            {pickupBusiness?.businessName || "the selected store"}.
          </Text>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  cardTitleCombined: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 20,
    color: colors.textBrown,
    marginBottom: 15,
  },
  addressCard: {
    backgroundColor: colors.buttonSecondaryBg,
    borderRadius: 12,
    padding: 16,
    marginTop: 15,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  addressCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  addressCardTitle: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  addressText: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
    lineHeight: 20,
  },
  addressActions: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    flex: 1,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
    paddingVertical: 12, 
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    gap: 5, 
  },
  actionButtonActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  actionButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 13,
    color: colors.accent,
  },
  actionButtonTextActive: {
    color: "white",
  },
  detailLocationContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.buttonSecondaryBg,
    borderRadius: 12,
    marginTop: 12,
    marginBottom: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  detailIcon: {
    marginRight: 12,
  },
  detailLocationInput: {
    flex: 1,
    fontFamily: "Nunito_400Regular",
    fontSize: 15,
    color: colors.textPrimary,
    paddingVertical: 16,
    minHeight: 50,
  },
  pickupInfoText: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 10,
    marginBottom: 10,
    textAlign: "center",
  },
  currentAddressLabel: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
    marginTop: 15,
  },
  addressDetailsCombined: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    gap: 15,
  },
  addressLineCombined: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
    flex: 1,
  },
});

export default AddressSelector;
