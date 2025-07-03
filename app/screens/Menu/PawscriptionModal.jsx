import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  SafeAreaView,
  Pressable,
} from "react-native";
import { colors } from "../../constants/colors";

const InfoRow = ({ label, value }) => (
  <Text style={styles.infoText}>
    <Text style={styles.infoLabel}>{label}: </Text>
    <Text style={styles.infoValue}>{value}</Text>
  </Text>
);

const PawscriptionModal = ({ isVisible, onClose }) => {
  const pawscriptionData = {
    issuedAt: "2025-06-20",
    pet: {
      name: "Buddy",
      species: "Dog",
      breed: "Golden Retriever",
      gender: "M, neut.",
      color: "Golden",
      age: "4Y 3M",
      weight: "30kg",
    },
    medication: {
      name: "Metronidazole @500mg",
      instructions: "1 tablet to be given twice a day with food.",
    },
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.modalContainer}>
          <SafeAreaView>
            <View style={styles.header}>
              <Text style={styles.title}>Pawscription</Text>
            </View>

            <Text style={styles.issuedText}>
              *issued at {pawscriptionData.issuedAt}
            </Text>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Pet Information</Text>
              <View style={styles.infoGrid}>
                <View style={styles.infoColumn}>
                  <InfoRow label="Name" value={pawscriptionData.pet.name} />
                  <InfoRow
                    label="Species"
                    value={pawscriptionData.pet.species}
                  />
                  <InfoRow label="Breed" value={pawscriptionData.pet.breed} />
                  <InfoRow label="Gender" value={pawscriptionData.pet.gender} />
                </View>
                <View style={styles.infoColumn}>
                  <InfoRow label="Color" value={pawscriptionData.pet.color} />
                  <InfoRow label="Age" value={pawscriptionData.pet.age} />
                  <InfoRow label="Weight" value={pawscriptionData.pet.weight} />
                </View>
              </View>

              <Text style={styles.sectionTitle}>Medication</Text>
              <Text style={styles.medicationName}>
                {pawscriptionData.medication.name}
              </Text>
              <InfoRow
                label="Instructions"
                value={pawscriptionData.medication.instructions}
              />
            </View>
          </SafeAreaView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: colors.appBackground,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    marginBottom: 10,
  },
  title: {
    fontFamily: "Besley_700Bold",
    fontSize: 32,
    color: colors.textBrown,
    textAlign: "center",
  },
  issuedText: {
    fontFamily: "Nunito_400Regular",
    fontStyle: "italic",
    color: colors.textSecondary,
    marginBottom: 15,
    textAlign: "center",
  },
  card: {
    backgroundColor: colors.appBackground,
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  sectionTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 22,
    color: colors.textPrimary,
    marginBottom: 15,
  },
  infoGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  infoColumn: {
    flex: 1,
  },
  infoText: {
    fontSize: 16,
    fontFamily: "Nunito_400Regular",
    marginBottom: 8,
    lineHeight: 24,
  },
  infoLabel: {
    color: colors.accent,
  },
  infoValue: {
    color: colors.textBrown,
    fontWeight: "600",
  },
  medicationName: {
    fontSize: 16,
    fontFamily: "Nunito_600SemiBold",
    color: colors.textPrimary,
    marginBottom: 8,
  },
});

export default PawscriptionModal;
