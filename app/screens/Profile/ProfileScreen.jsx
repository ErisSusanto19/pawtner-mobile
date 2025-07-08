import React, { useState, useMemo, useCallback } from "react";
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
  RefreshControl,
  ActivityIndicator,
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
import { formatRupiah } from "../../utils/formatters";
import PawscriptionModal from "../Menu/PawscriptionModal";

const ProfileScreen = () => {
  const navigation = useNavigation();
  const { user, refreshUserProfile } = useAuth();
  const { pets, refreshPets, deletePet, fetchPrescriptionForPet } = usePets();
  const { orders } = useOrders();
  const { bookings } = useBookings();

  const [isDetailsModalVisible, setDetailsModalVisible] = useState(false);
  const [selectedPet, setSelectedPet] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isFetchingPrescription, setIsFetchingPrescription] = useState(false);

  const [isPawscriptionModalVisible, setPawscriptionModalVisible] =
    useState(false);
  const [prescriptionData, setPrescriptionData] = useState(null);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await Promise.all([refreshUserProfile(), refreshPets()]);
    setIsRefreshing(false);
  }, [refreshUserProfile, refreshPets]);

  const activityStats = useMemo(() => {
    const orderCount = orders.length;
    const bookingCount = bookings.length;
    const totalSpent =
      orders.reduce((sum, order) => sum + order.total, 0) +
      bookings.reduce((sum, booking) => sum + booking.total, 0);
    return {
      orderCount,
      bookingCount,
      totalSpent: formatRupiah(totalSpent),
    };
  }, [orders, bookings]);

  const handlePetPress = async (pet) => {
    setSelectedPet(pet);
    setIsFetchingPrescription(true);
    setDetailsModalVisible(true);

    const fetchedPrescription = await fetchPrescriptionForPet(pet.id);
    setPrescriptionData(fetchedPrescription);

    setIsFetchingPrescription(false);
  };

  const handleCloseDetailsModal = () => {
    setDetailsModalVisible(false);
    setSelectedPet(null);
    setPrescriptionData(null);
  };

  const handleEditPet = () => {
    if (!selectedPet) return;
    handleCloseDetailsModal();
    navigation.navigate("AddPet", { petToEdit: selectedPet });
  };

  const handleDeletePet = () => {
    if (!selectedPet) return;
    Alert.alert(
      "Delete Pet",
      `Are you sure you want to delete ${selectedPet.name}? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setIsDeleting(true);
            await deletePet(selectedPet.id);
            setIsDeleting(false);
            handleCloseDetailsModal();
          },
        },
      ]
    );
  };

  const handleViewPrescription = () => {
    if (!prescriptionData) {
      Alert.alert(
        "No Prescription",
        "No active prescription found for this pet."
      );
      return;
    }
    handleCloseDetailsModal();
    setPawscriptionModalVisible(true);
  };

  const formatEmail = (email) => {
    if (!email) return "";
    const atIndex = email.indexOf("@");
    if (atIndex <= 3) {
      return email;
    }
    const username = email.substring(0, atIndex);
    const domain = email.substring(atIndex);
    const maskedUsername = `${username.substring(0, 3)}*****`;
    return `${maskedUsername}${domain}`;
  };

  const formatPhoneNumber = (phone) => {
    if (!phone || phone.length < 6) return phone;
    const firstTwo = phone.substring(0, 2);
    const lastFour = phone.substring(phone.length - 4);
    return `${firstTwo}******${lastFour}`;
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
          <View style={styles.topBarRight}>
            <TouchableOpacity
              onPress={() => navigation.navigate("EditProfileScreen")}
              style={styles.topBarIcon}
            >
              <Icon name="create-outline" size={28} color={colors.iconBrown} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate("AccountSetting")}
              style={styles.topBarIcon}
            >
              <Icon
                name="settings-outline"
                size={26}
                color={colors.iconBrown}
              />
            </TouchableOpacity>
          </View>
        }
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[colors.accent]}
            tintColor={colors.accent}
          />
        }
      >
        <View style={styles.profileCard}>
          <View style={styles.profileImageContainer}>
            {user?.imageUrl ? (
              <Image
                source={{ uri: user.imageUrl }}
                style={styles.profileImage}
              />
            ) : (
              <Icon name="person" size={60} color="#ADB5BD" />
            )}
          </View>
          <Text style={styles.name}>{user?.name || "Pawtner User"}</Text>
          <View style={styles.detailItem}>
            <Icon name="mail-outline" size={18} color={colors.textSecondary} />
            <Text style={styles.detailText}>{formatEmail(user?.email)}</Text>
          </View>
          {user?.phone && (
            <View style={styles.detailItem}>
              <Icon
                name="call-outline"
                size={18}
                color={colors.textSecondary}
              />
              <Text style={styles.detailText}>
                {formatPhoneNumber(user.phone)}
              </Text>
            </View>
          )}
          {user?.address && (
            <View style={styles.detailItem}>
              <Icon
                name="location-outline"
                size={18}
                color={colors.textSecondary}
              />
              <Text style={styles.detailText} numberOfLines={2}>
                {user.address}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>My Pets</Text>
            <TouchableOpacity onPress={() => navigation.navigate("MyPets")}>
              <Text style={styles.viewAllText}>View all</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={pets?.content}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={() => handlePetPress(item)}>
                <View style={styles.petCard}>
                  <View style={styles.petImagePlaceholder}>
                    {item.imageUrl ? (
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
      </ScrollView>

      <PetDetailsModal
        visible={isDetailsModalVisible}
        onClose={handleCloseDetailsModal}
        pet={selectedPet}
        onEdit={handleEditPet}
        onDelete={handleDeletePet}
        isDeleting={isDeleting}
        isFetchingPrescription={isFetchingPrescription}
        hasPrescription={!!prescriptionData}
        onViewPrescription={handleViewPrescription}
      />

      <PawscriptionModal
        isVisible={isPawscriptionModalVisible}
        onClose={() => setPawscriptionModalVisible(false)}
        prescriptionData={prescriptionData}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  scrollContainer: {
    padding: 30,
    paddingTop: 20,
  },
  logo: {
    width: 127,
    height: 36,
    contentFit: "contain",
  },
  topBarRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  topBarIcon: {
    marginHorizontal: 8,
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    alignItems: "center",
  },
  profileImageContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.buttonSecondaryBg,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.inputBorder,
    marginBottom: 12,
  },
  profileImage: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
  },
  name: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 22,
    color: colors.textBrown,
    marginBottom: 10,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  detailText: {
    fontFamily: "Nunito_400Regular",
    fontSize: 15,
    color: colors.textSecondary,
    marginLeft: 8,
    flexShrink: 1,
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
    fontSize: 18,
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
