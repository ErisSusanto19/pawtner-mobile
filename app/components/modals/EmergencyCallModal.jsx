// pawtner-mobile-develop/app/components/modals/EmergencyCallModal.jsx
import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
  Linking,
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { colors } from "../../constants/colors";
import ActionModal from "./ActionModal";
import { apiGetNearbyEmergencyBusinesses } from "../../services/api"; // Import the new API function

// DUMMY CONTACTS REMOVED

const getIconForType = (type) => {
  switch (type) {
    case "VETERINARY_CLINIC":
      return "storefront-outline";
    case "HYBRID":
      return "medkit-outline";
    default:
      return "location-outline";
  }
};

const ContactItem = ({ item }) => {
  const handleCallPress = () => {
    Alert.alert(item.name, item.phoneNumber, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Call Now",
        onPress: async () => {
          try {
            await Linking.openURL(`tel:${item.phoneNumber}`);
          } catch (error) {
            Alert.alert("Failed to make call.");
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.itemContainer}>
      <View style={styles.itemIconContainer}>
        <Ionicons
          name={getIconForType(item.type)}
          size={22}
          color={colors.textBrown}
        />
      </View>
      <View style={styles.infoContainer}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemDetail}>{item.detail}</Text>
      </View>
      <TouchableOpacity style={styles.callButton} onPress={handleCallPress}>
        <Text style={styles.callButtonText}>Call</Text>
      </TouchableOpacity>
    </View>
  );
};

const EmergencyCallModal = ({ isVisible, onClose }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [contacts, setContacts] = useState([]); // State to hold API data
  const [isLoading, setIsLoading] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState(null);
  const [isPermissionModalVisible, setPermissionModalVisible] = useState(false);

  const animation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isVisible) {
      Animated.timing(animation, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(animation, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible]);

  const fetchEmergencyContacts = async () => {
    setIsLoading(true);
    let { status } = await Location.requestForegroundPermissionsAsync();
    setPermissionStatus(status);

    if (status !== "granted") {
      setIsLoading(false);
      setPermissionModalVisible(true);
      return;
    }

    try {
      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      const fetchedBusinesses = await apiGetNearbyEmergencyBusinesses(
        latitude,
        longitude
      );

      // Map API response to the format expected by ContactItem
      const mappedContacts = fetchedBusinesses.map((biz) => ({
        id: biz.businessId,
        type: biz.businessType,
        name: biz.businessName,
        detail: biz.businessAddress,
        phoneNumber: biz.emergencyPhone || biz.businessPhone,
      }));
      setContacts(mappedContacts);
    } catch (error) {
      console.error("Failed to fetch emergency contacts:", error);
      Alert.alert(
        "Error",
        "Could not fetch nearby emergency contacts. Please try again later."
      );
      setContacts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseAllModals = () => {
    setPermissionModalVisible(false);
    onClose();
  };

  const filteredContacts = useMemo(() => {
    if (!searchQuery) return contacts;
    return contacts.filter((contact) =>
      contact.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, contacts]);

  const overlayStyle = { opacity: animation };
  const modalStyle = {
    opacity: animation,
    transform: [
      {
        scale: animation.interpolate({
          inputRange: [0, 1],
          outputRange: [0.95, 1],
        }),
      },
    ],
  };

  return (
    <>
      <Modal
        transparent={true}
        visible={isVisible && !isPermissionModalVisible}
        onShow={fetchEmergencyContacts}
        onRequestClose={onClose}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <Pressable style={styles.overlay} onPress={onClose}>
            <Animated.View style={[styles.modalContent, modalStyle]}>
              <Pressable>
                <View>
                  <View style={styles.header}>
                    <Text style={styles.title}>Emergency Contacts</Text>
                  </View>
                  <Text style={styles.subtitle}>
                    Available Pawtners for Immediate Help
                  </Text>
                  <View style={styles.searchContainer}>
                    <Ionicons
                      name="search"
                      size={20}
                      color={colors.textSecondary}
                      style={styles.searchIcon}
                    />
                    <TextInput
                      placeholder="Search for clinics or vets..."
                      style={styles.searchInput}
                      placeholderTextColor={colors.textSecondary}
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                    />
                  </View>
                </View>

                <View style={styles.listContainer}>
                  {isLoading ? (
                    <ActivityIndicator
                      size="large"
                      color={colors.accent}
                      style={{ marginTop: 40 }}
                    />
                  ) : (
                    <FlatList
                      data={filteredContacts}
                      renderItem={({ item }) => <ContactItem item={item} />}
                      keyExtractor={(item) => item.id}
                      showsVerticalScrollIndicator={false}
                      ListEmptyComponent={() => (
                        <View style={styles.emptyContainer}>
                          <Ionicons
                            name="sad-outline"
                            size={48}
                            color={colors.textSecondary}
                          />
                          <Text style={styles.emptyTitle}>
                            No Pawtners Nearby
                          </Text>
                          <Text style={styles.emptySubtitle}>
                            There are no available pawtners in a 15km radius.
                          </Text>
                        </View>
                      )}
                    />
                  )}
                </View>
              </Pressable>
            </Animated.View>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
      <ActionModal
        isVisible={isPermissionModalVisible}
        onClose={handleCloseAllModals}
        title="Location Permission Required"
        message="To find nearby emergency pawtners, Pawtner needs access to your device's location."
        buttons={[
          {
            text: "Cancel",
            style: "secondary",
            onPress: handleCloseAllModals,
            color: colors.alertNegative,
          },
          {
            text: "Open Settings",
            style: "primary",
            color: colors.accent,
            onPress: () => {
              Linking.openSettings();
              handleCloseAllModals();
            },
          },
        ]}
      />
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    maxHeight: "80%",
    backgroundColor: colors.appBackground,
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
    flexDirection: "column",
  },
  header: {
    alignItems: "center",
    marginBottom: 4,
  },
  title: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textPrimary,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: "center",
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.appBackground,
    borderRadius: 12,
    marginBottom: 15,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    height: 50,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    color: colors.textPrimary,
  },
  listContainer: {
    flex: 1,
  },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.buttonSecondaryBg,
  },
  itemIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.emergencyBackground,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  infoContainer: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontFamily: "Nunito_600SemiBold",
    color: colors.textPrimary,
  },
  itemDetail: {
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    color: colors.textSecondary,
    marginTop: 2,
  },
  callButton: {
    backgroundColor: colors.accent,
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  callButtonText: {
    color: "#FFFFFF",
    fontFamily: "Nunito_700Bold",
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.textPrimary,
    marginTop: 16,
    textAlign: "center",
  },
  emptySubtitle: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
    paddingHorizontal: 20,
  },
});

export default EmergencyCallModal;
