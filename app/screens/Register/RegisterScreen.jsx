import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
  ScrollView,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import { colors } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";

const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;
const MAX_IMAGE_SIZE_MB = 2;

const RegisterScreen = ({ navigation }) => {
  const { verificationState, startVerificationProcess } = useAuth();

  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [address, setAddress] = useState("");
  const [profileImage, setProfileImage] = useState(null);

  const handleChoosePhoto = () => {
    Alert.alert("Profile Picture", "Choose a source", [
      { text: "Open Camera", onPress: openCamera },
      { text: "Open Gallery", onPress: openGallery },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const openCamera = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissionResult.granted) {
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
    if (!result.canceled) setProfileImage(result.assets[0].uri);
  };

  const openGallery = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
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
    if (!result.canceled) setProfileImage(result.assets[0].uri);
  };

  const handleRegister = async () => {
    const trimmedEmail = email.trim();
    const errors = [];

    if (!USERNAME_REGEX.test(username))
      errors.push(
        "• Username must be 3-20 characters long and can only contain letters, numbers, and underscores."
      );
    if (!PASSWORD_REGEX.test(password))
      errors.push(
        "• Password must be at least 8 characters, with one uppercase letter, one lowercase letter, and one number."
      );
    if (password !== confirmPassword) errors.push("• Passwords do not match.");
    if (!name.trim()) errors.push("• Name is required.");
    if (!address.trim()) errors.push("• Address is required.");

    if (profileImage) {
      const imageInfo = await FileSystem.getInfoAsync(profileImage);
      if (
        imageInfo.exists &&
        imageInfo.size > MAX_IMAGE_SIZE_MB * 1024 * 1024
      ) {
        errors.push(`• Image size cannot exceed ${MAX_IMAGE_SIZE_MB}MB.`);
      }
    }

    if (errors.length > 0) {
      Alert.alert("Registration Error", errors.join("\n\n"));
      return;
    }

    const existingState = verificationState[trimmedEmail];
    if (existingState) {
      Alert.alert(
        "Verification Pending",
        `You have already started the registration process for ${trimmedEmail}. Please complete the verification.`,
        [
          {
            text: "OK",
            onPress: () =>
              navigation.navigate("VerifyCode", { userEmail: trimmedEmail }),
          },
        ]
      );
    } else {
      const userDetails = {
        name,
        username,
        password,
        address,
        image_url: profileImage,
      };
      startVerificationProcess(trimmedEmail, userDetails);
      navigation.navigate("VerifyCode", { userEmail: trimmedEmail });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.container}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>

          <Text style={styles.title}>Create an account</Text>

          <View style={styles.profilePicContainer}>
            <TouchableOpacity
              style={styles.profilePicTouchable}
              onPress={handleChoosePhoto}
            >
              {profileImage ? (
                <Image
                  source={{ uri: profileImage }}
                  style={styles.profileImage}
                />
              ) : (
                <View style={styles.profileImagePlaceholder}>
                  <Ionicons
                    name="person-circle-outline"
                    size={80}
                    color={colors.textSecondary}
                  />
                  <Text style={styles.profilePicText}>Add Photo</Text>
                </View>
              )}
              <View style={styles.cameraIconContainer}>
                <Ionicons
                  name="camera"
                  size={16}
                  color={colors.buttonPrimaryText}
                />
              </View>
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Name"
            placeholderTextColor={colors.textSecondary}
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="Username"
            placeholderTextColor={colors.textSecondary}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor={colors.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Address"
            placeholderTextColor={colors.textSecondary}
            value={address}
            onChangeText={setAddress}
            multiline
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          <TextInput
            style={styles.input}
            placeholder="Confirm Password"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          <TouchableOpacity
            style={styles.signupButton}
            onPress={handleRegister}
          >
            <Text style={styles.signupButtonText}>Sign up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default RegisterScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 40,
    paddingBottom: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.inputBackground,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontFamily: "Besley_700Bold",
    color: colors.textTitle,
    letterSpacing: -2,
    marginBottom: 25,
  },
  profilePicContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  profilePicTouchable: {
    position: "relative",
    width: 120,
    height: 120,
    justifyContent: "center",
    alignItems: "center",
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  profileImagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.inputBackground,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.inputBorder,
    borderStyle: "dashed",
  },
  profilePicText: {
    fontFamily: "Nunito_600SemiBold",
    color: colors.textSecondary,
    marginTop: -5,
  },
  cameraIconContainer: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: colors.accent,
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  input: {
    width: "100%",
    backgroundColor: colors.inputBackground,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 16,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    letterSpacing: -0.5,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  signupButton: {
    backgroundColor: colors.buttonPrimaryBg,
    paddingVertical: 16,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    marginTop: 10,
  },
  signupButtonText: {
    color: colors.buttonPrimaryText,
    fontSize: 16,
    letterSpacing: -0.2,
    fontFamily: "Nunito_500Medium",
  },
});
