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
  Linking,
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
  const [age, setAge] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState({});
  const [focusedInput, setFocusedInput] = useState(null);

  const validate = () => {
    const newErrors = {};
    if (!name.trim()) newErrors.name = "Pet name is required.";
    if (!species.trim()) newErrors.species = "Species is required.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    const newPetData = {
      name,
      species,
      breed,
      age,
      notes,
      image_url: localImage,
    };

    const result = await addPet(newPetData);

    if (result.success) {
      navigation.goBack();
    } else {
      Alert.alert(
        "Failed to Add Pet",
        result.error || "An unknown error occurred."
      );
    }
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
    const { status } = await ImagePicker.getMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      const { status: newStatus } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (newStatus !== "granted") {
        Alert.alert(
          "Permission Required",
          "To select a photo, you must grant Pawtner access to your photo library in your phone's settings."
        );
        return;
      }
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaType: "Images",
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled) {
        setLocalImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Error opening image library:", error);
      Alert.alert("Error", "Could not open the photo gallery.");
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
});

export default AddPetScreen;
