import React, { useState, useMemo, useCallback, memo } from "react";
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert, // <-- Import Alert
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
// We can now remove the PawscriptionModal import as it's no longer used
// import PawscriptionModal from "../Menu/PawscriptionModal";
import TopBar from "../../components/TopBar/TopBar";
import DynamicImage from "../../components/DynamicImage";
import { colors } from "../../constants/colors";
import { formatRupiahShort } from "../../utils/formatters";

const ActivityStatCard = memo(({ label, value, onPress }) => (
  <TouchableOpacity
    style={styles.activityCard}
    onPress={onPress}
    disabled={!onPress}
  >
    <Text style={styles.activityValue} numberOfLines={1} adjustsFontSizeToFit>
      {value}
    </Text>
    <Text style={styles.activityLabel}>{label}</Text>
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
      <Text style={styles.petListSpeciesBreed}>{pet.species}</Text>
      <Text style={styles.petListSpeciesBreed}>{pet.breed}</Text>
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

const PetCareTodoCard = memo(({ todo, onPress }) => (
  <TouchableOpacity
    style={[styles.cardBase, styles.todoCard]}
    onPress={onPress}
  >
    <View style={styles.eventIconContainer}>
      <Icon name="medkit-outline" size={24} color={colors.textBrown} />
    </View>
    <View style={styles.eventTextContainer}>
      <Text style={styles.eventTitle}>{`Medication for ${todo.petName}`}</Text>
      <Text
        style={styles.eventSubtitle}
        numberOfLines={1}
      >{`View Pawscription Details`}</Text>
    </View>
  </TouchableOpacity>
));

const ProfileScreen = () => {
  const navigation = useNavigation();
  const { user, refreshUserProfile } = useAuth();
  const { pets, refreshPets, deletePet, fetchPrescriptionForPet } = usePets();
  const { orders, fetchOrdersForUser } = useOrders();
  const { bookings, fetchBookingsForUser } = useBookings();

  const [isDetailsModalVisible, setDetailsModalVisible] = useState(false);
  const [selectedPet, setSelectedPet] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // These states are no longer needed to manage the prescription modal logic
  // const [isFetchingPrescription, setIsFetchingPrescription] = useState(false);
  // const [isPawscriptionModalVisible, setPawscriptionModalVisible] = useState(false);
  // const [prescriptionData, setPrescriptionData] = useState(null);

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

  // We keep petTodos logic to display the card, but it won't fetch real data
  const petTodos = useMemo(
    () =>
      (pets?.content || [])
        .filter((pet) => pet.hasPrescription) // A dummy flag if you had one, otherwise this filter isn't needed.
        .map((pet) => ({
          id: `todo-${pet.id}`,
          petName: pet.name,
          // We no longer need to attach the full prescription here
        })),
    [pets]
  );

  const handlePetPress = (pet) => {
    setSelectedPet(pet);
    setDetailsModalVisible(true);
  };

  const handleCloseDetailsModal = () => {
    setDetailsModalVisible(false);
    setSelectedPet(null);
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

  // --- START: MODIFIED FUNCTION ---
  const handleViewPrescription = (todo) => {
    // This now shows a simple alert instead of trying to fetch data or open a modal.
    Alert.alert(
      "Feature Coming Soon!",
      `Viewing prescriptions for ${todo.petName} will be available here in a future update.`,
      [{ text: "OK" }]
    );
  };
  // --- END: MODIFIED FUNCTION ---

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

        {/*
          NOTE: The petTodos array will likely be empty since we removed the fetching logic.
          This section will only appear if you manually add a `hasPrescription` flag to pet objects
          for demonstration purposes. Otherwise, it will be correctly hidden.
        */}
        {petTodos.length > 0 && (
          <Section title="Pet Care Todos">
            {petTodos.map((todo) => (
              <PetCareTodoCard
                key={todo.id}
                todo={todo}
                onPress={() => handleViewPrescription(todo)}
              />
            ))}
          </Section>
        )}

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
      </ScrollView>

      <PetDetailsModal
        visible={isDetailsModalVisible}
        onClose={handleCloseDetailsModal}
        pet={selectedPet}
        onEdit={handleEditPet}
        onDelete={handleDeletePet}
        isDeleting={isDeleting}
        // These props are no longer needed
        // isFetchingPrescription={isFetchingPrescription}
        // hasPrescription={!!prescriptionData}
        // onViewPrescription={handleViewPrescription}
      />

      {/* The PawscriptionModal component is no longer needed and can be deleted */}
      {/* 
      <PawscriptionModal
        isVisible={isPawscriptionModalVisible}
        onClose={() => setPawscriptionModalVisible(false)}
        prescriptionData={prescriptionData}
      /> 
      */}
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
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  activityCard: { flex: 1, alignItems: "center", paddingHorizontal: 5 },
  statsDivider: {
    width: 1,
    backgroundColor: colors.inputBorder,
    marginVertical: -5,
  },
  activityValue: {
    fontFamily: "Besley_700Bold",
    fontSize: 20,
    color: colors.textBrown,
  },
  activityLabel: {
    fontFamily: "Nunito_400Regular",
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: "center",
  },
  petListCard: {
    alignItems: "center",
    marginRight: 16,
    width: 80,
  },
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
    textAlign: "center",
  },
  petListSpeciesBreed: {
    fontFamily: "Nunito_400Regular",
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: "center",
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
  cardBase: {
    borderRadius: 12,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  todoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: `${colors.alertPositive}20`,
    padding: 14,
    borderRadius: 16,
    borderColor: colors.alertPositive,
  },
  eventIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  eventTextContainer: { flex: 1 },
  eventTitle: {
    fontFamily: "Nunito_700Bold",
    fontSize: 15,
    color: colors.textPrimary,
  },
  eventSubtitle: {
    fontFamily: "Nunito_400Regular",
    fontSize: 13,
    color: colors.textSecondary,
  },
});

export default ProfileScreen;
