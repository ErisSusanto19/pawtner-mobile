import React, { useState, useMemo, useCallback, memo } from "react";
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
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";
import { useAuth } from "../../context/AuthContext";
import { usePets } from "../../context/PetContext";
import { useOrders } from "../../context/OrderContext";
import { useBookings } from "../../context/BookingContext";
import PetDetailsModal from "../../components/modals/PetDetailsModal";
import PawscriptionModal from "../Menu/PawscriptionModal";
import TopBar from "../../components/TopBar/TopBar";
import DynamicImage from "../../components/DynamicImage";
import { colors } from "../../constants/colors";
import { formatRupiah, formatRupiahShort } from "../../utils/formatters";

const ActivityStatCard = memo(({ icon, label, value, onPress }) => (
  <TouchableOpacity
    style={styles.activityCard}
    onPress={onPress}
    disabled={!onPress}
  >
    <Icon name={icon} size={22} color={colors.accent} />
    <Text style={styles.activityValue} numberOfLines={1} adjustsFontSizeToFit>
      {value}
    </Text>
    <Text style={styles.activityLabel}>{label}</Text>
  </TouchableOpacity>
));

const ProfileAction = memo(({ icon, label, onPress }) => (
  <TouchableOpacity style={styles.actionButton} onPress={onPress}>
    <View style={styles.actionIconContainer}>
      <Icon name={icon} size={24} color={colors.textPrimary} />
    </View>
    <Text style={styles.actionLabel}>{label}</Text>
  </TouchableOpacity>
));

const PetListCard = memo(({ pet, onPress }) => (
  <TouchableOpacity style={styles.petListCard} onPress={() => onPress(pet)}>
    <DynamicImage
      imageUrl={pet.imageUrl}
      fallbackIcon="paw"
      style={styles.petListImage}
      iconSize={30}
    />
    <View>
      <Text style={styles.petListName}>{pet.name}</Text>
      <Text style={styles.petListBreed}>{pet.species}</Text>
    </View>
  </TouchableOpacity>
));

const AddPetCard = memo(({ onPress }) => (
  <TouchableOpacity
    style={[styles.petListCard, styles.addPetCard]}
    onPress={onPress}
  >
    <View style={styles.addPetIconCircle}>
      <Icon name="add" size={24} color={colors.accent} />
    </View>
    <Text style={styles.petListName}>Add Pet</Text>
  </TouchableOpacity>
));

const Section = memo(({ title, children, onViewAll, style }) => (
  <View style={[styles.section, style]}>
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {onViewAll && (
        <TouchableOpacity onPress={onViewAll}>
          <Text style={styles.viewAllText}>See all</Text>
        </TouchableOpacity>
      )}
    </View>
    {children}
  </View>
));

const ProfileScreen = () => {
  const navigation = useNavigation();
  const { user, logout, refreshUserProfile } = useAuth();
  const { pets, refreshPets, deletePet, fetchPrescriptionForPet } = usePets();
  const { orders, fetchOrdersForUser } = useOrders();
  const { bookings, fetchBookingsForUser } = useBookings();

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
    await Promise.all([
      refreshUserProfile(),
      refreshPets(),
      fetchOrdersForUser(),
      fetchBookingsForUser(),
    ]);
    setIsRefreshing(false);
  }, [
    refreshUserProfile,
    refreshPets,
    fetchOrdersForUser,
    fetchBookingsForUser,
  ]);

  const activityStats = useMemo(() => {
    const completedOrders = (orders || []).filter((o) =>
      ["COMPLETED", "SETTLEMENT"].includes(o.status.toUpperCase())
    );
    const completedBookings = (bookings || []).filter(
      (b) => b.status.toUpperCase() === "COMPLETED"
    );
    const totalSpent =
      completedOrders.reduce(
        (sum, order) => sum + (order.totalAmount || 0),
        0
      ) +
      completedBookings.reduce(
        (sum, booking) => sum + (booking.totalPrice || 0),
        0
      );

    return {
      orderCount: orders.length,
      bookingCount: bookings.length,
      totalSpent: formatRupiahShort(totalSpent),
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
      `Are you sure you want to delete ${selectedPet.name}?`,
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

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", onPress: logout, style: "destructive" },
    ]);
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
        <View style={styles.profileHeader}>
          <DynamicImage
            imageUrl={user?.imageUrl}
            fallbackIcon="person"
            style={styles.profileImage}
            iconSize={60}
          />
          <Text style={styles.name}>{user?.name || "Pawtner User"}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        <Section
          title="My Pets"
          onViewAll={() => navigation.navigate("MyPets")}
        >
          {pets?.content?.length > 0 ? (
            <FlatList
              data={pets.content}
              renderItem={({ item }) => (
                <PetListCard pet={item} onPress={handlePetPress} />
              )}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              ListFooterComponent={
                <AddPetCard onPress={() => navigation.navigate("AddPet")} />
              }
              contentContainerStyle={{ paddingVertical: 4 }}
            />
          ) : (
            <TouchableOpacity
              style={styles.emptyPetContainer}
              onPress={() => navigation.navigate("AddPet")}
            >
              <Icon
                name="add-circle-outline"
                size={24}
                color={colors.textSecondary}
              />
              <Text style={styles.emptyListText}>
                Add your first pet to get started!
              </Text>
            </TouchableOpacity>
          )}
        </Section>

        <Section title="Activity Summary">
          <View style={styles.statsContainer}>
            <ActivityStatCard
              label="Orders"
              value={activityStats.orderCount}
              onPress={() => navigation.navigate("MyOrders")}
            />
            <View style={styles.statsDivider} />
            <ActivityStatCard
              label="Bookings"
              value={activityStats.bookingCount}
              onPress={() => navigation.navigate("MyBookings")}
            />
            <View style={styles.statsDivider} />
            <ActivityStatCard
              label="Total Spent"
              value={activityStats.totalSpent}
            />
          </View>
        </Section>

        <Section title="Quick Actions">
          <View style={styles.actionsContainer}>
            <ProfileAction
              icon="calendar-outline"
              label="Book a Service"
              onPress={() =>
                navigation.navigate("Shop", { initialTab: "Services" })
              }
            />
            <ProfileAction
              icon="bag-handle-outline"
              label="Shop Products"
              onPress={() =>
                navigation.navigate("Shop", { initialTab: "Products" })
              }
            />
            <ProfileAction
              icon="log-out-outline"
              label="Logout"
              onPress={handleLogout}
            />
          </View>
        </Section>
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
  safeArea: { flex: 1, backgroundColor: colors.appBackground },
  logo: { width: 127, height: 36, resizeMode: "contain" },
  topBarRight: { flexDirection: "row", alignItems: "center" },
  topBarIcon: { marginHorizontal: 8 },
  scrollContainer: { paddingHorizontal: 20, paddingBottom: 30 },
  profileHeader: { alignItems: "center", marginTop: 10, marginBottom: 25 },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.buttonSecondaryBg,
    justifyContent: "center",
    alignItems: "center",
  },
  name: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textBrown,
    marginTop: 12,
    marginBottom: 4,
  },
  email: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: colors.textSecondary,
  },
  section: { marginBottom: 25 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 20,
    color: colors.textPrimary,
  },
  viewAllText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.accent,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "white",
    borderRadius: 12,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  activityCard: { flex: 1, alignItems: "center", paddingHorizontal: 5 },
  statsDivider: {
    width: 1,
    backgroundColor: colors.inputBorder,
    marginVertical: 8,
  },
  activityValue: {
    fontFamily: "Besley_700Bold",
    fontSize: 18,
    color: colors.textBrown,
    marginVertical: 4,
  },
  activityLabel: {
    fontFamily: "Nunito_400Regular",
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: "center",
  },
  actionsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 10,
  },
  actionButton: { alignItems: "center", flex: 1 },
  actionIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  actionLabel: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.textPrimary,
    marginTop: 8,
  },
  petListCard: { alignItems: "center", marginRight: 16, width: 80 },
  petListImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: colors.buttonSecondaryBg,
    justifyContent: "center",
    alignItems: "center",
  },
  petListName: {
    fontFamily: "Nunito_600SemiBold",
    marginTop: 8,
    fontSize: 14,
    color: colors.textBrown,
  },
  petListBreed: {
    fontFamily: "Nunito_400Regular",
    fontSize: 12,
    color: colors.textSecondary,
  },
  addPetCard: { justifyContent: "center" },
  addPetIconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "white",
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
  },
  emptyListText: {
    fontFamily: "Nunito_400Regular",
    color: colors.textSecondary,
    fontStyle: "italic",
    marginLeft: 8,
  },
  emptyPetContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
  },
});

export default ProfileScreen;
