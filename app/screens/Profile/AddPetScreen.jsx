// File: pawtner-mobile-develop/app/screens/Profile/AddPetScreen.jsx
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
  Image,
  ActivityIndicator,
  Linking,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import { colors } from "../../constants/colors";
import { usePets } from "../../context/PetContext";
import ActionModal from "../../components/modals/ActionModal"; // [NEW]

const AddPetScreen = ({ navigation, route }) => {
  const { addPet, updatePet } = usePets();
  const petToEdit = route.params?.petToEdit;
  const isEditing = !!petToEdit;

  const [isLoading, setIsLoading] = useState(false);
  const [localImageUri, setLocalImageUri] = useState(
    petToEdit?.imageUrl || null
  );
  const [name, setName] = useState(petToEdit?.name || "");
  const [species, setSpecies] = useState(petToEdit?.species || "");
  const [breed, setBreed] = useState(petToEdit?.breed || "");
  const [age, setAge] = useState(petToEdit?.age?.toString() || "");
  const [gender, setGender] = useState(petToEdit?.gender || "MALE");
  const [notes, setNotes] = useState(petToEdit?.notes || "");
  const [errors, setErrors] = useState({});
  const [focusedInput, setFocusedInput] = useState(null);
  const [isPickerLaunching, setIsPickerLaunching] = useState(false);

  // [NEW] State for success/error modal
  const [modalState, setModalState] = useState({
    isVisible: false,
    title: "",
    message: "",
  });

  const validate = () => {
    const newErrors = {};
    if (!name.trim()) newErrors.name = "Pet name is required.";
    if (!species.trim()) newErrors.species = "Species is required.";
    if (!breed.trim()) newErrors.breed = "Breed is required.";
    if (!gender) newErrors.gender = "Please select a gender.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsLoading(true);

    const petData = {
      name,
      species,
      breed,
      age: parseInt(age, 10) || 0,
      gender,
      notes,
      imageUri: localImageUri,
    };

    const result = isEditing
      ? await updatePet(petToEdit.id, petData)
      : await addPet(petData);

    setIsLoading(false);

    if (result.success) {
      // [MODIFIED] Show success modal
      setModalState({
        isVisible: true,
        title: "Success!",
        message: `${name} has been ${isEditing ? "updated" : "added"}.`,
      });
    } else {
      // [MODIFIED] Show error modal
      setModalState({
        isVisible: true,
        title: isEditing ? "Update Failed" : "Add Failed",
        message: result.error || "An unknown error occurred.",
      });
    }
  };

  const handleChooseImage = () => {
    const options = [
      { text: "Take Photo", onPress: openCamera },
      { text: "Choose from Gallery", onPress: openGallery },
    ];
    if (localImageUri) {
      options.push({
        text: "Delete Photo",
        onPress: handleDeleteImage,
        style: "destructive",
      });
    }
    options.push({ text: "Cancel", style: "cancel" });

    Alert.alert("Add Pet Photo", "Choose an option", options);
  };

  const openCamera = async () => {
    setIsPickerLaunching(true);
    try {
      const permissionResult =
        await ImagePicker.requestCameraPermissionsAsync();
      if (permissionResult.status === "denied") {
        Alert.alert(
          "Permission Required",
          "Pawtner needs camera access to take photos. Please go to your device settings to enable this permission.",
          [
            { text: "Later", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() },
          ]
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.3,
      });

      if (!result.canceled) {
        setLocalImageUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Could not open camera. Please try again.");
    } finally {
      setIsPickerLaunching(false);
    }
  };

  const openGallery = async () => {
    setIsPickerLaunching(true);
    try {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (permissionResult.status === "denied") {
        Alert.alert(
          "Permission Required",
          "Pawtner needs photo library access to choose photos. Please go to your device settings to enable this permission.",
          [
            { text: "Later", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() },
          ]
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.3,
      });

      if (!result.canceled) {
        setLocalImageUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Could not open gallery. Please try again.");
    } finally {
      setIsPickerLaunching(false);
    }
  };

  const handleDeleteImage = () => {
    setLocalImageUri(null);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.headerButton}
          >
            <Icon name="close" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isEditing ? "Edit Pet" : "Add New Pet"}
          </Text>
          <TouchableOpacity
            onPress={handleSave}
            disabled={isLoading}
            style={styles.headerButton}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.accent} />
            ) : (
              <Icon name="checkmark" size={24} color={colors.accent} />
            )}
          </TouchableOpacity>
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>
            <TouchableOpacity
              style={styles.imageUploaderContainer}
              onPress={handleChooseImage}
              disabled={isPickerLaunching}
            >
              <View style={styles.imagePlaceholder}>
                {localImageUri ? (
                  <Image
                    source={{ uri: localImageUri }}
                    style={styles.petImage}
                  />
                ) : (
                  <Icon name="paw" size={60} color={colors.textSecondary} />
                )}
              </View>
              <View style={styles.cameraIconContainer}>
                {isPickerLaunching ? (
                  <ActivityIndicator size="small" color={colors.iconBrown} />
                ) : (
                  <Icon name="camera" size={18} color={colors.iconBrown} />
                )}
              </View>
            </TouchableOpacity>

            {/* Form Inputs */}
            <View style={styles.inputGroup}>
              <TextInput
                placeholder="Pet Name *"
                placeholderTextColor={colors.textSecondary}
                style={[
                  styles.input,
                  focusedInput === "name" && styles.inputFocused,
                  errors.name && styles.inputError,
                ]}
                value={name}
                onChangeText={setName}
                onFocus={() => setFocusedInput("name")}
                onBlur={() => setFocusedInput(null)}
              />
              {errors.name && (
                <Text style={styles.errorText}>{errors.name}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Gender *</Text>
              <View style={styles.genderContainer}>
                <TouchableOpacity
                  style={[
                    styles.genderButton,
                    gender === "MALE" && styles.genderButtonSelected,
                  ]}
                  onPress={() => setGender("MALE")}
                >
                  <Text
                    style={[
                      styles.genderButtonText,
                      gender === "MALE" && styles.genderButtonTextSelected,
                    ]}
                  >
                    Male
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.genderButton,
                    gender === "FEMALE" && styles.genderButtonSelected,
                    { marginLeft: 10 },
                  ]}
                  onPress={() => setGender("FEMALE")}
                >
                  <Text
                    style={[
                      styles.genderButtonText,
                      gender === "FEMALE" && styles.genderButtonTextSelected,
                    ]}
                  >
                    Female
                  </Text>
                </TouchableOpacity>
              </View>
              {errors.gender && (
                <Text style={styles.errorText}>{errors.gender}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <TextInput
                placeholder="Species *"
                placeholderTextColor={colors.textSecondary}
                style={[
                  styles.input,
                  focusedInput === "species" && styles.inputFocused,
                  errors.species && styles.inputError,
                ]}
                value={species}
                onChangeText={setSpecies}
                onFocus={() => setFocusedInput("species")}
                onBlur={() => setFocusedInput(null)}
              />
              {errors.species && (
                <Text style={styles.errorText}>{errors.species}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <TextInput
                placeholder="Breed *"
                placeholderTextColor={colors.textSecondary}
                style={[
                  styles.input,
                  focusedInput === "breed" && styles.inputFocused,
                  errors.breed && styles.inputError,
                ]}
                value={breed}
                onChangeText={setBreed}
                onFocus={() => setFocusedInput("breed")}
                onBlur={() => setFocusedInput(null)}
              />
              {errors.breed && (
                <Text style={styles.errorText}>{errors.breed}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <TextInput
                placeholder="Age (e.g., 5)"
                placeholderTextColor={colors.textSecondary}
                style={[
                  styles.input,
                  focusedInput === "age" && styles.inputFocused,
                ]}
                value={age}
                onChangeText={setAge}
                onFocus={() => setFocusedInput("age")}
                onBlur={() => setFocusedInput(null)}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <TextInput
                placeholder="Notes (e.g., Loves to play fetch)"
                placeholderTextColor={colors.textSecondary}
                style={[
                  styles.input,
                  { height: 100, textAlignVertical: "top" },
                  focusedInput === "notes" && styles.inputFocused,
                ]}
                value={notes}
                onChangeText={setNotes}
                onFocus={() => setFocusedInput("notes")}
                onBlur={() => setFocusedInput(null)}
                multiline={true}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <ActionModal
        isVisible={modalState.isVisible}
        title={modalState.title}
        message={modalState.message}
        onClose={() => setModalState({ ...modalState, isVisible: false })}
        buttons={[
          {
            text: "OK",
            style: "primary",
            onPress: () => {
              setModalState({ ...modalState, isVisible: false });
              if (modalState.title === "Success!") {
                navigation.goBack();
              }
            },
          },
        ]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.appBackground },
  keyboardAvoidingContainer: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    height: 60,
    borderBottomWidth: 1,
    borderBottomColor: colors.inputBorder,
    backgroundColor: colors.appBackground,
  },
  headerTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.textPrimary,
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  container: { paddingHorizontal: 25, paddingBottom: 40 },
  imageUploaderContainer: { alignItems: "center", marginVertical: 20 },
  imagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.buttonSecondaryBg,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  petImage: { width: "100%", height: "100%", borderRadius: 60 },
  cameraIconContainer: {
    position: "absolute",
    bottom: 0,
    right: "32%",
    backgroundColor: colors.accent,
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.appBackground,
  },
  inputGroup: { marginBottom: 16 },
  label: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 8,
    paddingLeft: 4,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    padding: 16,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    color: colors.textPrimary,
  },
  inputFocused: { borderColor: colors.accent },
  inputError: { borderColor: colors.alertNegative },
  errorText: {
    color: colors.alertNegative,
    fontSize: 13,
    marginTop: 6,
    paddingLeft: 4,
    fontFamily: "Nunito_400Regular",
  },
  genderContainer: { flexDirection: "row", justifyContent: "space-between" },
  genderButton: {
    flex: 1,
    padding: 16,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    alignItems: "center",
  },
  genderButtonSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  genderButtonText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 15,
    color: colors.textPrimary,
  },
  genderButtonTextSelected: { color: "#FFF" },
});

export default AddPetScreen;
