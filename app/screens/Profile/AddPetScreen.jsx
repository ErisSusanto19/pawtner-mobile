import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { colors } from "../../constants/colors";
import { usePets } from "../../context/PetContext";

const AddPetScreen = ({ navigation }) => {
  const { addPet } = usePets();

  const [name, setName] = useState("");
  const [species, setSpecies] = useState("");
  const [breed, setBreed] = useState("");
  const [gender, setGender] = useState(null);
  const [birth_date, setBirthDate] = useState("");

  const handleSave = () => {
    if (!name.trim() || !species.trim()) {
      Alert.alert(
        "Missing Info",
        "Please provide at least a name and species for your pet."
      );
      return;
    }

    const newPetData = {
      name,
      species,
      breed,
      gender,
      birth_date,
    };
    addPet(newPetData);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add New Pet</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <TouchableOpacity style={styles.imageUploader}>
            <View style={styles.imagePlaceholder}>
              <Icon name="camera" size={48} color={colors.textSecondary} />
              <Text style={styles.imagePlaceholderText}>Add Photo</Text>
            </View>
          </TouchableOpacity>

          <Text style={styles.label}>Pet Name</Text>
          <TextInput
            placeholder="Enter pet's name"
            style={styles.input}
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Species</Text>
          <TextInput
            placeholder="e.g., Dog, Cat, Bird"
            style={styles.input}
            value={species}
            onChangeText={setSpecies}
          />

          <Text style={styles.label}>Breed</Text>
          <TextInput
            placeholder="e.g., Golden Retriever"
            style={styles.input}
            value={breed}
            onChangeText={setBreed}
          />

          <Text style={styles.label}>Gender</Text>
          <View style={styles.genderContainer}>
            <TouchableOpacity
              style={[
                styles.genderButton,
                gender === "Male" && styles.genderButtonActive,
              ]}
              onPress={() => setGender("Male")}
            >
              <Text
                style={[
                  styles.genderButtonText,
                  gender === "Male" && styles.genderButtonTextActive,
                ]}
              >
                Male
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.genderButton,
                gender === "Female" && styles.genderButtonActive,
              ]}
              onPress={() => setGender("Female")}
            >
              <Text
                style={[
                  styles.genderButtonText,
                  gender === "Female" && styles.genderButtonTextActive,
                ]}
              >
                Female
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Birth Date</Text>
          <TextInput
            placeholder="YYYY-MM-DD"
            style={styles.input}
            value={birth_date}
            onChangeText={setBirthDate}
          />

          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Save Pet</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.appBackground,
    paddingTop: 10,
  },
  container: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.inputBorder,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.textPrimary,
  },
  imageUploader: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: "center",
    marginBottom: 30,
    marginTop: 20,
    overflow: "hidden",
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    borderRadius: 60,
    backgroundColor: colors.buttonSecondaryBg,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.inputBorder,
    borderStyle: "dashed",
  },
  imagePlaceholderText: {
    marginTop: 4,
    color: colors.textSecondary,
    fontSize: 12,
  },
  label: {
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 8,
    fontWeight: "600",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    fontSize: 16,
  },
  genderContainer: {
    flexDirection: "row",
    marginBottom: 20,
  },
  genderButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginRight: 10,
    backgroundColor: "#FFFFFF",
  },
  genderButtonText: {
    color: colors.textPrimary,
    fontWeight: "600",
  },
  genderButtonActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  genderButtonTextActive: {
    color: "#FFFFFF",
  },
  saveButton: {
    backgroundColor: colors.buttonPrimaryBg,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  cancelButton: {
    backgroundColor: "transparent",
    borderRadius: 8,
    alignItems: "center",
    paddingVertical: 10,
  },
  cancelButtonText: {
    color: colors.textSecondary,
    fontWeight: "bold",
  },
});

export default AddPetScreen;
