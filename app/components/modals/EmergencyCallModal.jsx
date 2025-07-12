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
import { apiGetNearbyEmergencyBusinesses } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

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
        <Text style={styles.itemDetail} numberOfLines={2}>
          {item.detail}
        </Text>
      </View>
      <TouchableOpacity style={styles.callButton} onPress={handleCallPress}>
        <Text style={styles.callButtonText}>Call</Text>
      </TouchableOpacity>
    </View>
  );
};

const EmergencyCallModal = ({ isVisible, onClose }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [contacts, setContacts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isPermissionModalVisible, setPermissionModalVisible] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [noResults, setNoResults] = useState(false);

  const { token } = useAuth();
  const animation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isVisible) {
      Animated.timing(animation, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(animation, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible]);

  const handleFindNow = async () => {
    setHasSearched(true);
    setNoResults(false);
    await fetchEmergencyContacts();
  };

  const fetchEmergencyContacts = async () => {
    setIsLoading(true);
    let { status } = await Location.requestForegroundPermissionsAsync();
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
        longitude,
        token
      );
      if (fetchedBusinesses && fetchedBusinesses.length > 0) {
        const mappedContacts = fetchedBusinesses.map((biz) => ({
          id: biz.businessId,
          type: biz.businessType,
          name: biz.businessName,
          detail: biz.businessAddress,
          phoneNumber: biz.emergencyPhone || biz.businessPhone,
        }));
        setContacts(mappedContacts);
        setNoResults(false);
      } else {
        setContacts([]);
        setNoResults(true);
      }
    } catch (error) {
      console.error("Failed to fetch emergency contacts:", error);
      Alert.alert("Error", "Could not fetch nearby emergency contacts.");
      setContacts([]);
      setNoResults(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseAllModals = () => {
    setPermissionModalVisible(false);
    onClose();
  };

  const resetState = () => {
    setContacts([]);
    setHasSearched(false);
    setSearchQuery("");
    setNoResults(false);
    setIsLoading(false);
  };

  const filteredContacts = useMemo(() => {
    if (!searchQuery) return contacts;
    return contacts.filter((contact) =>
      contact.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, contacts]);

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

  const renderListContent = () => {
    if (!hasSearched) {
      return (
        <View style={styles.centeredContent}>
          <Ionicons
            name="search-circle-outline"
            size={80}
            color={colors.accent}
          />
          <Text style={styles.initialTitle}>Find Help Fast</Text>
          <Text style={styles.initialSubtitle}>
            Press "Find Now" to locate the nearest emergency pawtners.
          </Text>
          <TouchableOpacity
            style={styles.findNowButton}
            onPress={handleFindNow}
          >
            <Text style={styles.findNowButtonText}>Find Now</Text>
          </TouchableOpacity>
        </View>
      );
    }
    if (isLoading) {
      return (
        <View style={styles.centeredContent}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      );
    }
    if (noResults) {
      return (
        <View style={styles.centeredContent}>
          <Ionicons name="sad-outline" size={48} color={colors.textSecondary} />
          <Text style={styles.emptyTitle}>No Pawtners Nearby</Text>
          <Text style={styles.emptySubtitle}>
            There are no available pawtners in a 15km radius.
          </Text>
        </View>
      );
    }

    // THE LIST ITSELF
    return (
      <FlatList
        // THIS IS THE MOST CRITICAL PROP. It tells the list to expand and fill the remaining space.
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }} // Ensures empty-list content can also fill the space and be centered.
        data={filteredContacts}
        renderItem={({ item }) => <ContactItem item={item} />}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.centeredContent}>
            <Ionicons
              name="search-outline"
              size={48}
              color={colors.textSecondary}
            />
            <Text style={styles.emptyTitle}>No Matching Pawtners</Text>
            <Text style={styles.emptySubtitle}>
              Try a different search term.
            </Text>
          </View>
        )}
      />
    );
  };

  return (
    <>
      <Modal
        transparent={true}
        visible={isVisible && !isPermissionModalVisible}
        onShow={resetState}
        onRequestClose={onClose}
        animationType="fade"
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <Pressable style={styles.overlay} onPress={onClose}>
            {/* The modal card. Its only job is to be the visual container. */}
            <Animated.View
              style={[styles.modalContent, modalStyle]}
              onStartShouldSetResponder={() => true}
            >
              {/*
                THE SOLUTION: A WRAPPER VIEW.
                This View has flex: 1, so it expands to fill the `modalContent`.
                It then acts as a STABLE flex container for the header and the list.
                This breaks the layout loop.
              */}
              <View style={styles.contentWrapper}>
                {/* 1. Header Area: This part has a natural height. */}
                <View>
                  <View style={styles.header}>
                    <Text style={styles.title}>Emergency Contacts</Text>
                  </View>
                  <Text style={styles.subtitle}>
                    Available Pawtners for Immediate Help
                  </Text>
                  {hasSearched && !noResults && !isLoading && (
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
                  )}
                </View>

                {/* 2. List Area: This part will expand to fill the rest of the space. */}
                {renderListContent()}
              </View>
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
    maxHeight: "85%", // Limits how tall the modal can get on large screens.
    backgroundColor: colors.appBackground,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
    flex: 1,
    overflow: "hidden",
  },
  contentWrapper: {
    flex: 1, // This makes the wrapper expand to fill the modalContent.
    flexDirection: "column", // This arranges the header and list vertically.
    padding: 24, // The padding is now here, inside the scrollable boundary.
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
    marginRight: 10,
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
  centeredContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
  initialTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 22,
    color: colors.textPrimary,
    marginTop: 16,
    textAlign: "center",
  },
  initialSubtitle: {
    fontFamily: "Nunito_400Regular",
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
    paddingHorizontal: 30,
    marginBottom: 24,
  },
  findNowButton: {
    backgroundColor: colors.accent,
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 30,
  },
  findNowButtonText: {
    color: "#FFFFFF",
    fontFamily: "Nunito_700Bold",
    fontSize: 18,
  },
});

export default EmergencyCallModal;
