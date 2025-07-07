// File: pawtner-mobile-develop/app/screens/Profile/EditProfileScreen.jsx
import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Linking,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";
import { useAuth } from "../../context/AuthContext";
import ProfileForm from "../../components/ProfileForm";
import * as ImagePicker from "expo-image-picker";
import { colors } from "../../constants/colors";
import ActionModal from "../../components/modals/ActionModal";

const EditProfileScreen = () => {
  const navigation = useNavigation();
  const { user, updateUserProfile } = useAuth();
  const [localImage, setLocalImage] = useState(user?.imageUrl);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPickerLaunching, setIsPickerLaunching] = useState(false);

  const [modalState, setModalState] = useState({
    isVisible: false,
    title: "",
    message: "",
  });

  const handleUpdateProfile = async (formData) => {
    setIsSubmitting(true);
    const result = await updateUserProfile({
      ...formData,
      image_url: localImage,
    });
    setIsSubmitting(false);

    if (result.success) {
      setModalState({
        isVisible: true,
        title: "Success",
        message: "Your profile has been updated.",
      });
    } else {
      setModalState({
        isVisible: true,
        title: "Error",
        message: result.error || "Could not update profile.",
      });
    }
  };

  const handleChoosePhoto = () => {
    const options = [
      { text: "Take Photo", onPress: openCamera },
      { text: "Choose from Gallery", onPress: openGallery },
    ];
    if (localImage) {
      options.push({
        text: "Delete Photo",
        onPress: handleDeletePhoto,
        style: "destructive",
      });
    }
    options.push({ text: "Cancel", style: "cancel" });

    Alert.alert("Change Profile Photo", "Choose an option", options);
  };

  const openCamera = async () => {
    setIsPickerLaunching(true);
    try {
      console.log("--- Initiating Camera Picker ---");
      console.log("ImagePicker module (full object):", ImagePicker);
      console.log(
        "ImagePicker.MediaTypeOptions (property):",
        ImagePicker.MediaTypeOptions
      );
      if (ImagePicker.MediaTypeOptions) {
        console.log(
          "ImagePicker.MediaTypeOptions.Images (specific enum value):",
          ImagePicker.MediaTypeOptions.Images
        );
      }

      const permissionResult =
        await ImagePicker.requestCameraPermissionsAsync();
      console.log("Camera Permission Status:", permissionResult.status);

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

      console.log("Camera Picker Result:", result);

      if (!result.canceled) {
        setLocalImage(result.assets[0].uri);
      } else {
        console.log("Camera picker was cancelled or no image selected.");
      }
    } catch (error) {
      console.error("Error launching camera:", error);
      Alert.alert(
        "Error",
        `Could not open camera: ${error.message}. Please try again.`
      );
    } finally {
      setIsPickerLaunching(false);
      console.log("--- Camera Picker Finished ---");
    }
  };

  const openGallery = async () => {
    setIsPickerLaunching(true);
    try {
      console.log("--- Initiating Gallery Picker ---");
      console.log("ImagePicker module (full object):", ImagePicker);
      console.log(
        "ImagePicker.MediaTypeOptions (property):",
        ImagePicker.MediaTypeOptions
      );
      if (ImagePicker.MediaTypeOptions) {
        console.log(
          "ImagePicker.MediaTypeOptions.Images (specific enum value):",
          ImagePicker.MediaTypeOptions.Images
        );
      }

      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      console.log("Gallery Permission Status:", permissionResult.status);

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

      console.log("Gallery Picker Result:", result);

      if (!result.canceled) {
        setLocalImage(result.assets[0].uri);
      } else {
        console.log("Gallery picker was cancelled or no image selected.");
      }
    } catch (error) {
      console.error("Error launching image library:", error);
      Alert.alert(
        "Error",
        `Could not open gallery: ${error.message}. Please try again.`
      );
    } finally {
      setIsPickerLaunching(false);
      console.log("--- Gallery Picker Finished ---");
    }
  };

  const handleDeletePhoto = () => {
    Alert.alert(
      "Delete Photo",
      "Are you sure you want to remove your profile photo?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setIsPickerLaunching(true);
            setLocalImage(null);
            const success = await updateUserProfile({
              name: user.name,
              address: user.address,
              phone: user.phone,
              image_url: null,
            });
            setIsPickerLaunching(false);

            if (success) {
              Alert.alert("Success", "Profile photo removed.");
            } else {
              Alert.alert("Error", "Could not remove photo. Please try again.");
            }
          },
        },
      ]
    );
  };

  const initialFormValues = {
    ...user,
    phone_number: user?.phone,
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.container}>
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
              >
                <Icon name="arrow-back" size={24} color="#495057" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Edit Profile</Text>
              <View style={{ width: 40 }} />
            </View>

            <TouchableOpacity
              style={styles.profilePicContainer}
              onPress={handleChoosePhoto}
              disabled={isPickerLaunching}
            >
              <View style={styles.profilePic}>
                {localImage ? (
                  <Image
                    source={{ uri: localImage }}
                    style={styles.profileImage}
                  />
                ) : (
                  <Icon name="person" size={60} color="#ADB5BD" />
                )}
              </View>
              <View style={styles.cameraIconContainer}>
                {isPickerLaunching ? (
                  <ActivityIndicator size="small" color={colors.iconBrown} />
                ) : (
                  <Icon name="camera" size={18} color="#6F4E37" />
                )}
              </View>
            </TouchableOpacity>

            <ProfileForm
              initialValues={initialFormValues}
              onSubmit={handleUpdateProfile}
              submitButton="Save Changes"
              isRegistering={false}
              isSubmitting={isSubmitting}
            />
            {/* [NEW] Info text for non-editable email */}
            <Text style={styles.infoText}>
              Your email address cannot be changed. Please contact support if
              you need to update your email.
            </Text>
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
              if (modalState.title === "Success") {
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
  safeArea: { flex: 1, backgroundColor: "#F8F9FA" },
  keyboardAvoidingContainer: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 25, paddingTop: 30 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 15,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E9ECEF",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: { fontSize: 24, color: "#5A4239", fontFamily: "Besley_700Bold" },
  profilePicContainer: { alignItems: "center", marginVertical: 20 },
  profilePic: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.buttonSecondaryBg,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.inputBorder,
    overflow: "hidden",
  },
  profileImage: {
    width: "100%",
    height: "100%",
    borderRadius: 60,
  },
  cameraIconContainer: {
    position: "absolute",
    bottom: 5,
    right: "32%",
    backgroundColor: "#E98074",
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
  },
  // [NEW] Style for the info text
  infoText: {
    fontFamily: "Nunito_400Regular",
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 20,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
});

export default EditProfileScreen;