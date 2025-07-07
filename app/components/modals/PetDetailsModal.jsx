import React from "react";
import {
  View,
  Text,
  Modal,
  StyleSheet,
  Image,
  TouchableOpacity,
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

const PetDetailsModal = ({ visible, onClose, pet, onEdit, onDelete }) => {
  if (!pet) {
    return null;
  }

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity activeOpacity={1} style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Icon name="close-circle" size={32} color={colors.textSecondary} />
          </TouchableOpacity>

          {/* MODIFIED: headerSection styling for a more compact and integrated look */}
          <View style={styles.headerSection}>
            <View style={styles.petImageContainer}>
              {pet.imageUrl ? (
                <Image source={{ uri: pet.imageUrl }} style={styles.petImage} />
              ) : (
                <Icon name="paw" size={60} color={colors.textSecondary} />
              )}
            </View>
            <Text style={styles.petName}>{pet.name}</Text>
          </View>

          <View style={styles.detailsSection}>
            <DetailRow icon="paw-outline" label="Species" value={pet.species} />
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
            <TouchableOpacity style={styles.editButton} onPress={onEdit}>
              <Icon name="pencil" size={20} color={colors.textPrimary} />
              <Text style={styles.buttonText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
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
        </TouchableOpacity>
      </TouchableOpacity>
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
    backgroundColor: colors.appBackground, // Uses the app background color
    borderRadius: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 10,
    overflow: "hidden",
  },
  closeButton: {
    position: "absolute",
    top: 15,
    right: 15,
    zIndex: 1,
  },
  headerSection: {
    // REMOVED: backgroundColor property here, letting it blend with modalContainer
    width: "100%",
    alignItems: "center",
    paddingTop: 30, // Reduced padding
    paddingBottom: 20, // Reduced padding
    // Removed borderBottomWidth to make it less like a separate strip
    // borderBottomWidth: 1,
    // borderBottomColor: colors.inputBorder,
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
    backgroundColor: colors.buttonSecondaryBg, // Changed to a subtle background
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