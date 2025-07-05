import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  SafeAreaView,
  Pressable,
  ScrollView,
} from "react-native";
import { colors } from "../../constants/colors";

const InfoRow = ({ label, value }) => (
  <Text style={styles.infoText}>
    <Text style={styles.infoLabel}>{label}: </Text>
    <Text style={styles.infoValue}>{value}</Text>
  </Text>
);

const MedicationItem = ({ item }) => (
  <View style={styles.medicationItem}>
    <Text style={styles.medicationName}>{item.medication_name}</Text>
    <InfoRow label="Dosage" value={item.dosage} />
    <InfoRow label="Frequency" value={item.frequency} />
    <InfoRow label="Duration" value={`${item.duration_days} days`} />
    {item.instructions && (
      <InfoRow label="Instructions" value={item.instructions} />
    )}
  </View>
);

const PawscriptionModal = ({ isVisible, onClose, prescriptionData }) => {
  if (!prescriptionData) {
    return null;
  }

  const { pet } = prescriptionData;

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
              *issued at {prescriptionData.issue_date}
            </Text>

            <ScrollView style={styles.card}>
              <Text style={styles.sectionTitle}>Pet Information</Text>
              <View style={styles.infoGrid}>
                <View style={styles.infoColumn}>
                  <InfoRow label="Name" value={pet.name} />
                  <InfoRow label="Species" value={pet.species} />
                  <InfoRow label="Breed" value={pet.breed} />
                  <InfoRow label="Gender" value={pet.gender} />
                </View>
              </View>

              <Text style={styles.sectionTitle}>Medications</Text>
              {prescriptionData.items.map((item) => (
                <MedicationItem key={item.id} item={item} />
              ))}

              {prescriptionData.notes && (
                <>
                  <Text style={styles.sectionTitle}>Notes from Vet</Text>
                  <Text style={styles.notesText}>{prescriptionData.notes}</Text>
                </>
              )}
            </ScrollView>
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
    maxHeight: "85%",
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  header: { alignItems: "center", marginBottom: 10 },
  title: {
    fontFamily: "Besley_700Bold",
    fontSize: 32,
    color: colors.textBrown,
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
  infoGrid: { marginBottom: 20 },
  infoColumn: {},
  infoText: {
    fontSize: 16,
    fontFamily: "Nunito_400Regular",
    marginBottom: 8,
    lineHeight: 24,
  },
  infoLabel: { color: colors.accent, fontFamily: "Nunito_700Bold" },
  infoValue: { color: colors.textBrown, fontWeight: "600" },
  medicationItem: {
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.buttonSecondaryBg,
  },
  medicationName: {
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  notesText: {
    fontSize: 16,
    fontFamily: "Nunito_400Regular",
    color: colors.textPrimary,
    lineHeight: 22,
  },
});

export default PawscriptionModal;
