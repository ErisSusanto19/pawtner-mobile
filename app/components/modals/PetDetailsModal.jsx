import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  Modal,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Pressable,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { colors } from "../../constants/colors";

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
  isFetchingPrescription = false,
  hasPrescription = false,
  onViewPrescription,
}) => {
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 7,
        useNativeDriver: true,
      }).start();
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 200,
        useNativeDriver: true,
      }).start();
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  if (!pet) {
    return null;
  }

  const isActionDisabled = isDeleting || isFetchingPrescription;

  return (
    <Modal
      animationType="none"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.modalOverlay, { opacity: opacityAnim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <Animated.View
          style={[styles.modalContainer, { transform: [{ scale: scaleAnim }] }]}
        >
          <Pressable activeOpacity={1}>
            {isDeleting && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color={colors.accent} />
                <Text style={styles.loadingText}>Deleting {pet.name}...</Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.closeButton}
              onPress={onClose}
              disabled={isActionDisabled}
            >
              <Icon
                name="close-circle"
                size={32}
                color={colors.textSecondary}
              />
            </TouchableOpacity>

            <View style={styles.headerSection}>
              <View style={styles.petImageContainer}>
                {pet.imageUrl ? (
                  <Image
                    source={{ uri: pet.imageUrl }}
                    style={styles.petImage}
                  />
                ) : (
                  <Icon name="paw" size={60} color={colors.textSecondary} />
                )}
              </View>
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
              {hasPrescription && (
                <TouchableOpacity
                  style={styles.prescriptionButton}
                  onPress={onViewPrescription}
                  disabled={isActionDisabled}
                >
                  <Icon
                    name="reader-outline"
                    size={20}
                    color={colors.alertPositive}
                  />
                  <Text
                    style={[styles.buttonText, { color: colors.alertPositive }]}
                  >
                    Pawscription
                  </Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.editButton}
                onPress={onEdit}
                disabled={isActionDisabled}
              >
                {isFetchingPrescription ? (
                  <ActivityIndicator size="small" color={colors.textPrimary} />
                ) : (
                  <Icon name="pencil" size={20} color={colors.textPrimary} />
                )}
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
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: colors.appBackground,
    borderRadius: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 10,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: colors.inputBorder,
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
  closeButton: {
    position: "absolute",
    top: 15,
    right: 15,
    zIndex: 1,
  },
  headerSection: {
    alignItems: "center",
    paddingTop: 30,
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
  petImage: {
    width: "100%",
    height: "100%",
  },
  petName: {
    fontSize: 28,
    fontFamily: "Besley_700Bold",
    color: colors.textBrown,
  },
  detailsSection: {
    width: "100%",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 12,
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
  detailTextContainer: {
    flex: 1,
  },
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
  prescriptionButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    borderRightWidth: 1,
    borderRightColor: colors.inputBorder,
  },
  editButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    borderRightWidth: 1,
    borderRightColor: colors.inputBorder,
  },
  deleteButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  buttonText: {
    marginLeft: 8,
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
  },
});

export default PetDetailsModal;
