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
  const [focusedInput, setFocusedInput] = useState(null);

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
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="close" size={28} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Add New Pet</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={handleSave}>
            <Icon name="checkmark" size={28} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <TouchableOpacity
            style={styles.imageUploaderContainer}
            onPress={handleChoosePhoto}
          >
            <View style={styles.imagePlaceholder}>
              {localImage ? (
                <Image source={{ uri: localImage }} style={styles.petImage} />
              ) : (
                <Icon name="paw" size={60} color={colors.textSecondary} />
              )}
            </View>
            <View style={styles.cameraIconContainer}>
              <Icon name="camera" size={18} color={colors.iconBrown} />
            </View>
          </TouchableOpacity>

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
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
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
              placeholder="Breed"
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.input,
                focusedInput === "breed" && styles.inputFocused,
              ]}
              value={breed}
              onChangeText={setBreed}
              onFocus={() => setFocusedInput("breed")}
              onBlur={() => setFocusedInput(null)}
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
            <TextInput
              placeholder="Birth Date (YYYY-MM-DD)"
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.input,
                focusedInput === "birthDate" && styles.inputFocused,
              ]}
              value={birth_date}
              onChangeText={setBirthDate}
              onFocus={() => setFocusedInput("birthDate")}
              onBlur={() => setFocusedInput(null)}
            />
          </View>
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
    alignItems: "center",
    paddingHorizontal: 16,
    height: 60,
    borderBottomWidth: 1,
    borderBottomColor: colors.inputBorder,
  },
  headerLeft: {
    width: 60,
    alignItems: "flex-start",
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  headerRight: {
    width: 60,
    alignItems: "flex-end",
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: "Besley_600SemiBold",
    color: colors.textPrimary,
  },
  saveButtonHeaderText: {
    fontSize: 18,
    color: colors.accent,
    fontFamily: "Nunito_700Bold",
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
    borderWidth: 2,
    borderColor: colors.appBackground,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 15,
    fontFamily: "Nunito_600SemiBold",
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
  inputFocused: {
    borderColor: colors.accent,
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
    gap: 10,
  },
  genderButton: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  genderButtonText: {
    color: colors.textPrimary,
    fontFamily: "Nunito_600SemiBold",
    fontSize: 15,
  },
  genderButtonActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  genderButtonTextActive: {
    color: "#FFFFFF",
    fontFamily: "Nunito_700Bold",
  },
});

export default AddPetScreen;
