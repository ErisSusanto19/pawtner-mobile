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
      size={22}
      color={colors.accent}
      style={styles.detailIcon}
    />
    <View>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value || "N/A"}</Text>
    </View>
  </View>
);

const PetDetailsModal = ({ visible, onClose, pet }) => {
  if (!pet) {
    return null;
  }

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Icon name="close-circle" size={30} color={colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.petImageContainer}>
            {pet.image_url ? (
              <Image source={{ uri: pet.image_url }} style={styles.petImage} />
            ) : (
              <Icon name="paw" size={60} color={colors.textSecondary} />
            )}
          </View>

          <Text style={styles.petName}>{pet.name}</Text>

          <DetailRow icon="paw-outline" label="Species" value={pet.species} />
          <DetailRow icon="pricetag-outline" label="Breed" value={pet.breed} />
          <DetailRow
            icon="male-female-outline"
            label="Gender"
            value={pet.gender}
          />
          <DetailRow
            icon="calendar-outline"
            label="Birth Date"
            value={pet.birthDate}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "85%",
    backgroundColor: colors.appBackground,
    borderRadius: 20,
    padding: 20,
    paddingTop: 40,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
  },
  petImageContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: colors.accent,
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
    fontWeight: "bold",
    color: colors.textPrimary,
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 15,
    paddingLeft: 10,
  },
  detailIcon: {
    marginRight: 15,
  },
  detailLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
  },
});

export default PetDetailsModal;
