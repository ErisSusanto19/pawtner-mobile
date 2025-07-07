import React, { useState, useMemo } from "react";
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
import { useAuth } from "../../context/AuthContext";
import PetDetailsModal from "../../components/modals/PetDetailsModal";
import { usePets } from "../../context/PetContext";
import { useOrders } from "../../context/OrderContext";
import { useBookings } from "../../context/BookingContext";
import { colors } from "../../constants/colors";
import TopBar from "../../components/TopBar/TopBar";

const ProfileScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { pets } = usePets();
  const { orders } = useOrders();
  const { bookings } = useBookings();

  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedPet, setSelectedPet] = useState(null);

  const activityStats = useMemo(() => {
    const orderCount = orders.length;
    const bookingCount = bookings.length;
    const totalSpent =
      orders.reduce((sum, order) => sum + order.total, 0) +
      bookings.reduce((sum, booking) => sum + booking.total, 0);
    return {
      orderCount,
      bookingCount,
      totalSpent: `$${totalSpent.toFixed(0)}`,
    };
  }, [orders, bookings]);

  const handlePetPress = (pet) => {
    setSelectedPet(pet);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedPet(null);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <TopBar
        leftComponent={
          <Image
            source={require("../../../assets/pawtner-logo.png")}
            style={styles.logo}
          />
        }
        rightComponent={
          <TouchableOpacity
            onPress={() => navigation.navigate("AccountSetting")}
          >
            <Icon name="settings-outline" size={26} color={colors.iconBrown} />
          </TouchableOpacity>
        }
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        <View style={styles.profileInfoContainer}>
          <View style={styles.profileImageContainer}>
            {user?.imageUrl ? ( // FIX: Use imageUrl, not image_url
              <Image
                source={{ uri: user.imageUrl }}
                style={styles.profileImage}
              />
            ) : (
              <Icon name="person" size={60} color="#ADB5BD" />
            )}
          </View>
          <Text style={styles.name}>{user?.name || "Pawtner User"}</Text>
          <Text style={styles.email}>{user?.email || "user@email.com"}</Text>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.navigate("EditProfileScreen")}
          >
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.contentContainer}>
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>My Pets</Text>
              <TouchableOpacity onPress={() => navigation.navigate("MyPets")}>
                <Text style={styles.viewAllText}>View all</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={pets?.content} // FIX: Safely access pets.content
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => handlePetPress(item)}>
                  <View style={styles.petCard}>
                    <View style={styles.petImagePlaceholder}>
                      {item.imageUrl ? ( // FIX: Use imageUrl for pets
                        <Image
                          source={{ uri: item.imageUrl }}
                          style={styles.petImage}
                        />
                      ) : (
                        <Icon name="paw" size={30} color="#A9A9A9" />
                      )}
                    </View>
                    <Text style={styles.petName}>{item.name}</Text>
                  </View>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item.id}
              horizontal={true}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.petsContainer}
              ListEmptyComponent={
                <Text style={styles.emptyListText}>No pets added yet.</Text>
              }
            />
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Activities</Text>
            </View>
            <View style={styles.activitiesContainer}>
              <TouchableOpacity
                style={styles.activityCard}
                onPress={() => navigation.navigate("MyOrders")}
              >
                <Text style={styles.activityNumber}>
                  {activityStats.orderCount}
                </Text>
                <Text style={styles.activityLabel}>Orders</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.activityCard}
                onPress={() => navigation.navigate("MyBookings")}
              >
                <Text style={styles.activityNumber}>
                  {activityStats.bookingCount}
                </Text>
                <Text style={styles.activityLabel}>Bookings</Text>
              </TouchableOpacity>
              <View style={styles.activityCard}>
                <Text style={styles.activityNumber}>
                  {activityStats.totalSpent}
                </Text>
                <Text style={styles.activityLabel}>Spent</Text>
              </View>
            </View>
          </View>
        </View>

        <PetDetailsModal
          visible={isModalVisible}
          onClose={handleCloseModal}
          pet={selectedPet}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  scrollContainer: {
    paddingBottom: 40,
    marginHorizontal: 15,
  },
  logo: {
    width: 127,
    height: 36,
    resizeMode: "contain",
  },
  profileInfoContainer: {
    alignItems: "center",
    paddingVertical: 15,
    marginBottom: 15,
  },
  profileImageContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.buttonSecondaryBg,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  profileImage: {
    width: "100%",
    height: "100%",
    borderRadius: 60,
  },
  name: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 26,
    color: colors.textBrown,
    marginTop: 15,
  },
  email: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 18,
    color: colors.textPrimary,
    marginBottom: 15,
  },
  editButton: {
    backgroundColor: colors.buttonPrimaryBg,
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  editButtonText: {
    fontFamily: "Nunito_700Bold",
    color: colors.textBrown,
    fontSize: 16,
  },
  contentContainer: {
    paddingHorizontal: 15,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.buttonSecondaryBg,
  },
  cardTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.textPrimary,
  },
  viewAllText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.accent,
  },
  petsContainer: {
    paddingVertical: 4,
  },
  petCard: {
    alignItems: "center",
    marginRight: 16,
  },
  petImagePlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.buttonSecondaryBg,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  petImage: {
    width: "100%",
    height: "100%",
  },
  petName: {
    fontFamily: "Nunito_600SemiBold",
    marginTop: 8,
    fontSize: 14,
    color: colors.textBrown,
  },
  emptyListText: {
    fontFamily: "Nunito_400Regular",
    color: colors.textSecondary,
    fontStyle: "italic",
  },
  activitiesContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 8,
  },
  activityCard: {
    alignItems: "center",
    flex: 1,
  },
  activityNumber: {
    fontFamily: "Besley_700Bold",
    fontSize: 22,
    color: colors.textBrown,
    marginBottom: 2,
  },
  activityLabel: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textSecondary,
  },
});

export default ProfileScreen;
