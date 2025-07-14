import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  SafeAreaView,
  Pressable,
  ScrollView,
  Animated,
  Easing,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { colors } from "../../constants/colors";
import { Ionicons } from "@expo/vector-icons";

const MedicationItem = ({ item }) => (
  <View style={styles.medicationItem}>
    <Text style={styles.medicationName}>{item.medicationName}</Text>
    <Text style={styles.medicationDetail}>Dosage: {item.dosage}</Text>
    <Text style={styles.medicationDetail}>Frequency: {item.frequency}</Text>
    <Text style={styles.medicationDetail}>
      Duration: {item.durationDays} days
    </Text>
    {item.instructions && (
      <Text style={styles.medicationDetail}>Notes: {item.instructions}</Text>
    )}
  </View>
);

const PrescriptionCard = ({ prescription }) => (
  <View style={styles.prescriptionCard}>
    <View style={styles.prescriptionCardHeader}>
      <Text style={styles.prescriptionDate}>
        Issued on: {new Date(prescription.issueDate).toLocaleDateString()}
      </Text>
      <Text style={styles.prescriptionClinic}>
        by {prescription.issuingBusiness.businessName}
      </Text>
    </View>
    {prescription.notes && (
      <Text style={styles.prescriptionNotes}>{prescription.notes}</Text>
    )}

    <View style={styles.medicationsContainer}>
      {prescription.prescriptionItems.map((item) => (
        <MedicationItem key={item.id} item={item} />
      ))}
    </View>
  </View>
);

const PawscriptionModal = ({ isVisible, onClose, prescriptions }) => {
  const slideAnim = useRef(new Animated.Value(800)).current;

  useEffect(() => {
    if (isVisible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 800,
        duration: 250,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible]);

  if (!prescriptions || prescriptions.length === 0) {
    return null;
  }

  const { pet } = prescriptions[0];

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Animated.View
          style={[
            styles.modalContainer,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Pressable>
            <View style={styles.header}>
              <Text style={styles.title}>Pawscription for {pet.name}</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Ionicons
                  name="close-circle"
                  size={28}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <FlatList
              data={prescriptions}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <PrescriptionCard prescription={item} />
              )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 40 }}
              ListEmptyComponent={<Text>No prescriptions found.</Text>}
            />
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  modalContainer: {
    backgroundColor: colors.appBackground,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    height: "85%",
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  title: {
    fontFamily: "Besley_700Bold",
    fontSize: 24,
    color: colors.textBrown,
    textAlign: "center",
  },
  closeButton: { position: "absolute", right: 0, top: -5 },

  prescriptionCard: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  prescriptionCardHeader: {
    borderBottomWidth: 1,
    borderColor: colors.buttonSecondaryBg,
    paddingBottom: 10,
    marginBottom: 10,
  },
  prescriptionDate: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  prescriptionClinic: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  prescriptionNotes: {
    fontFamily: "Nunito_400Regular",
    fontStyle: "italic",
    fontSize: 15,
    color: colors.textPrimary,
    marginBottom: 15,
    backgroundColor: `${colors.cream}50`,
    padding: 10,
    borderRadius: 6,
  },
  medicationsContainer: {},
  medicationItem: {
    marginBottom: 10,
  },
  medicationName: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  medicationDetail: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});

export default PawscriptionModal;
