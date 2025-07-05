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
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import { colors } from "../../constants/colors";
import { usePets } from "../../context/PetContext";

const AddPetScreen = ({ navigation }) => {
  const { addPet } = usePets();

  const [localImage, setLocalImage] = useState(null);
  const [name, setName] = useState("");
  const [species, setSpecies] = useState("");
  const [breed, setBreed] = useState("");
  const [gender, setGender] = useState(null);
  const [birth_date, setBirthDate] = useState("");
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!name.trim()) newErrors.name = "Pet name is required.";
    if (!species.trim()) newErrors.species = "Species is required.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const newPetData = {
      name,
      species,
      breed,
      gender,
      birth_date,
      image_url: localImage,
    };
    addPet(newPetData);
    navigation.goBack();
  };

  const handleChoosePhoto = () => {
    Alert.alert("Add Pet Photo", "Choose a source", [
      { text: "Open Camera", onPress: openCamera },
      { text: "Open Gallery", onPress: openGallery },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const openCamera = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert(
        "Permission Denied",
        "You've denied permission to access the camera."
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) {
      setLocalImage(result.assets[0].uri);
    }
  };

  const openGallery = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert(
        "Permission Denied",
        "You've denied permission to access the gallery."
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaType.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) {
      setLocalImage(result.assets[0].uri);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="close" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add New Pet</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <TouchableOpacity
            style={styles.imageUploaderContainer}
            onPress={handleChoosePhoto}
          >
            <View style={styles.imagePlaceholder}>
              {localImage ? (
                <Image
                  source={{ uri: localImage }}
                  style={styles.petImage}
                />
              ) : (
                <Icon name="paw" size={60} color={colors.textSecondary} />
              )}
            </View>
            <View style={styles.cameraIconContainer}>
              <Icon name="camera" size={18} color={colors.iconBrown} />
            </View>
          </TouchableOpacity>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Pet Name *</Text>
            <TextInput
              placeholder="Enter pet's name"
              placeholderTextColor={colors.textSecondary}
              style={[styles.input, errors.name && styles.inputError]}
              value={name}
              onChangeText={setName}
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Species *</Text>
            <TextInput
              placeholder="e.g., Dog, Cat, Bird"
              placeholderTextColor={colors.textSecondary}
              style={[styles.input, errors.species && styles.inputError]}
              value={species}
              onChangeText={setSpecies}
            />
            {errors.species && (
              <Text style={styles.errorText}>{errors.species}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Breed</Text>
            <TextInput
              placeholder="e.g., Golden Retriever"
              placeholderTextColor={colors.textSecondary}
              style={styles.input}
              value={breed}
              onChangeText={setBreed}
            />
          </View>

          <View style={styles.inputGroup}>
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
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Birth Date</Text>
            <TextInput
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textSecondary}
              style={styles.input}
              value={birth_date}
              onChangeText={setBirthDate}
            />
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Save Pet</Text>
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
    fontFamily: "Nunito_700Bold",
    color: colors.textPrimary,
  },
  container: {
    paddingHorizontal: 25,
    paddingBottom: 40,
  },
  imageUploaderContainer: {
    alignItems: "center",
    marginVertical: 20,
  },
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
  petImage: {
    width: "100%",
    height: "100%",
    borderRadius: 60,
  },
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
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 15,
    fontFamily: "Nunito_600SemiBold",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    padding: 16,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    color: colors.textPrimary,
  },
  inputError: {
    borderColor: colors.alertNegative,
  },
  errorText: {
    color: colors.alertNegative,
    fontSize: 13,
    marginTop: 6,
    paddingLeft: 4,
    fontFamily: "Nunito_400Regular",
  },
  genderContainer: {
    flexDirection: "row",
  },
  genderButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  genderButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    marginRight: 10,
  },
  genderButtonText: {
    color: colors.textPrimary,
    fontFamily: "Nunito_600SemiBold",
  },
  genderButtonActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  genderButtonTextActive: {
    color: colors.buttonPrimaryText,
  },
  saveButton: {
    backgroundColor: colors.accent,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  saveButtonText: {
    color: colors.buttonPrimaryText,
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
  },
});

export default AddPetScreen;