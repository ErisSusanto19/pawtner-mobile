import React, { useState } from "react";
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  FlatList,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "../../context/AuthContext";

const AccountMenuItem = ({ iconName, text, onPress }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <View style={styles.menuIconContainer}>
      <Icon name={iconName} size={24} color="#5A4239" />
    </View>
    <Text style={styles.menuItemText}>{text}</Text>
  </TouchableOpacity>
);

const ProfileScreen = () => {
  const navigation = useNavigation();
  const { user, logout } = useAuth();
  const [profileImage, setProfileImage] = useState(null);
  const [pets, setPets] = useState([
    {
        id: '1',
        name: 'Buddy',
        image: require('../../../assets/dog.jpg'),
    },
    {
        id: '2',
        name: 'Whiskers',
        image: require('../../../assets/cat.jpg'),
    },
    {
        id: '3',
        name: 'Chirpy',
        image: require('../../../assets/dog.jpg'),
    },
    {
        id: '4',
        name: 'Whiskers',
        image: require('../../../assets/cat.jpg'),
    },
]);

  const handleChoosePhoto = () => {
    Alert.alert("Change Photo Profile", "Choose Your Photos", [
      { text: "Open Camera", onPress: () => openCamera() },
      { text: "Open Gallery", onPress: () => openGallery() },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const openCamera = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (permissionResult.granted === false) {
      alert("You Denied Permission To Access The Camera!");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const openGallery = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      alert("You Denied Permission To Access The Gallery!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
<<<<<<< HEAD
      mediaTypes: ImagePicker.MediaType.Images, 
=======
      mediaTypes: ImagePicker.MediaType.Images,
>>>>>>> 487e866b24b47a86904d50da5e33c2ad35368cbe
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", onPress: () => logout(), style: "destructive" },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.profileInfo}>
            <View style={styles.profileImageContainer}>
              <View style={styles.profileImagePlaceholder}>
                {profileImage ? (
                  <Image
                    source={{ uri: profileImage }}
                    style={styles.profileImage}
                  />
                ) : (
                  <Icon
                    name="person-circle-outline"
                    size={80}
                    color="#A9A9A9"
                  />
                )}
              </View>
              <TouchableOpacity
                style={styles.cameraIconContainer}
                onPress={handleChoosePhoto}
              >
                <Icon name="camera" size={16} color="#6F4E37" />
              </TouchableOpacity>
            </View>
            <Text style={styles.name}>{user?.name || "Pawtner User"}</Text>
            <Text style={styles.email}>{user?.email || "user@email.com"}</Text>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => navigation.navigate("EditProfileScreen")}
            >
              <Text style={styles.editButtonText}>Edit profile</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal={true} style={styles.sectionContainer}>
            <TouchableOpacity style={styles.sectionHeader} onPress={() => navigation.navigate('MyPets')}>
              <Text style={styles.sectionTitle}>My Pets</Text>
            </TouchableOpacity>
              <View style={styles.petsContainer}>
              {pets.map(pet => (
                <View key={pet.id} style={styles.petCard}>
                  <Image source={pet.image} style={styles.petImagePlaceholder} />
                  <Text style={styles.petName}>{pet.name}</Text>
                </View>
              ))}
            </View>
          </ScrollView>

          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Activities</Text>
            <View style={styles.activitiesContainer}>
              <TouchableOpacity
                style={styles.activityCard}
                onPress={() => navigation.navigate("MyOrders")}
              >
                <Text style={styles.activityNumber}>15</Text>
                <Text style={styles.activityLabel}>Orders</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.activityCard}
                onPress={() => navigation.navigate("MyBookings")}
              >
                <Text style={styles.activityNumber}>7</Text>
                <Text style={styles.activityLabel}>Bookings</Text>
              </TouchableOpacity>
              <View style={styles.activityCard}>
                <Text style={styles.activityNumber}>$750</Text>
                <Text style={styles.activityLabel}>Spent</Text>
              </View>
            </View>
          </View>

          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Account</Text>
            <AccountMenuItem
              iconName="notifications-outline"
              text="Notifications"
              onPress={() => navigation.navigate("NotificationsSetting")}
            />
            <TouchableOpacity
              style={styles.buttonLogout}
              onPress={handleLogout}
            >
              <Text style={styles.editButtonText}>Logout</Text>
            </TouchableOpacity>
          </View>
          <View style={{ height: 30 }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  profileInfo: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 20,
  },
  profileImageContainer: {
    width: 100,
    height: 100,
    position: "relative",
  },
  profileImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#F8F9FA",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#E9ECEF",
  },
  cameraIconContainer: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#E98074",
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#F9F9F9",
  },
  name: {
    fontFamily: "Besley_700Bold",
    fontSize: 24,
    color: "#333",
    marginTop: 15,
  },
  email: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: "#777",
    marginTop: 4,
    marginBottom: 15,
  },
  editButton: {
    backgroundColor: "#E98074",
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 25,
  },
  buttonLogout: {
    backgroundColor: "#E98074",
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignSelf: "center",
    marginTop: 20,
  },
  editButtonText: {
    fontFamily: "Nunito_700Bold",
    color: "#6F4E37",
    fontSize: 16,
  },
  sectionContainer: {
    marginTop: 30,
  },
  sectionTitle: {
    fontFamily: "Besley_700Bold",
    fontSize: 22,
    color: "#5A4239",
    marginBottom: 20,
    textDecorationLine: 'underline',
  },
  petsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 20,
    gap: 20
  },
  petCard: {
    alignItems: "center",
  },
  petImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#E9ECEF",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  petName: {
    fontFamily: "Besley_400Regular",
    marginTop: 10,
    fontSize: 16,
    color: "#5A4239",
  },
  activitiesContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  activityCard: {
    backgroundColor: "#DDE6ED",
    padding: 15,
    borderRadius: 15,
    alignItems: "center",
    width: "31%",
  },
  activityNumber: {
    fontFamily: "Nunito_700Bold",
    fontSize: 20,
    color: "#27374D",
    marginBottom: 5,
  },
  activityLabel: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: "#526D82",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  menuIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: "#E9ECEF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  menuItemText: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: "#5A4239",
  },
  profileImage: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
  },
});

export default ProfileScreen;
