import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { colors } from "../../constants/colors";
import DynamicImage from "../DynamicImage";

const DetailRow = ({ icon, label, value }) => (
  <View style={styles.detailRow}>
    <Icon
      name={icon}
      size={24}
      color={colors.accent}
      style={styles.detailIcon}
    />
    <View style={styles.detailTextContainer}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value || "N/A"}</Text>
    </View>
  </View>
);

const PetDetailsModal = ({
  visible,
  onClose,
  pet,
  onEdit,
  onDelete,
  isDeleting = false,
}) => {
  const slideAnim = useRef(new Animated.Value(500)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 500,
        duration: 250,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  if (!pet) {
    return null;
  }

  const isActionDisabled = isDeleting;

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Animated.View
          style={[
            styles.modalContainer,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Pressable activeOpacity={1}>
            {isDeleting && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color={colors.accent} />
                <Text style={styles.loadingText}>Deleting {pet.name}...</Text>
              </View>
            )}

            <View style={styles.headerSection}>
              <DynamicImage
                imageUrl={pet.imageUrl}
                fallbackIcon="paw"
                style={styles.petImageContainer}
                iconSize={60}
              />
              <Text style={styles.petName}>{pet.name}</Text>
            </View>

            <View style={styles.detailsSection}>
              <DetailRow
                icon="paw-outline"
                label="Species"
                value={pet.species}
              />
              <DetailRow
                icon="pricetag-outline"
                label="Breed"
                value={pet.breed}
              />
              <DetailRow
                icon="male-female-outline"
                label="Gender"
                value={pet.gender}
              />
              <DetailRow
                icon="calendar-outline"
                label="Age"
                value={pet.age ? `${pet.age} years old` : "N/A"}
              />
            </View>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.editButton}
                onPress={onEdit}
                disabled={isActionDisabled}
              >
                <Icon name="pencil" size={20} color={colors.textPrimary} />
                <Text style={styles.buttonText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={onDelete}
                disabled={isActionDisabled}
              >
                <Icon
                  name="trash-outline"
                  size={20}
                  color={colors.alertNegative}
                />
                <Text
                  style={[styles.buttonText, { color: colors.alertNegative }]}
                >
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  modalContainer: {
    width: "100%",
    backgroundColor: colors.appBackground,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
    paddingTop: 30,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  loadingText: {
    marginTop: 15,
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  headerSection: {
    alignItems: "center",
    paddingBottom: 20,
  },
  petImageContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    marginBottom: 15,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.buttonSecondaryBg,
    overflow: "hidden",
  },
  petName: {
    fontSize: 28,
    fontFamily: "Besley_700Bold",
    color: colors.textBrown,
  },
  detailsSection: {
    width: "100%",
    paddingHorizontal: 30,
    paddingTop: 10,
    paddingBottom: 10,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 24,
  },
  detailIcon: {
    marginRight: 20,
    width: 24,
    textAlign: "center",
  },
  detailTextContainer: { flex: 1 },
  detailLabel: {
    fontSize: 14,
    fontFamily: "Nunito_600SemiBold",
    color: colors.textSecondary,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 17,
    fontFamily: "Nunito_700Bold",
    color: colors.textPrimary,
    textTransform: "capitalize",
  },
  buttonContainer: {
    flexDirection: "row",
    width: "100%",
    borderTopWidth: 1,
    borderTopColor: colors.inputBorder,
  },
  editButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    borderRightWidth: 1,
    borderRightColor: colors.inputBorder,
  },
  deleteButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  buttonText: {
    marginLeft: 8,
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
  },
});

export default PetDetailsModal;
