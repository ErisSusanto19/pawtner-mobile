import React, { useState, useCallback, useEffect, useMemo, memo } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Image,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import TopBar from "../../components/TopBar/TopBar";
import CartIconWithBadge from "../../components/TopBar/CartIconWithBadge";
import EmergencyCallModal from "../../components/modals/EmergencyCallModal";
import { useCart } from "../../context/CartContext";
import { colors } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";
import { usePets } from "../../context/PetContext";
import { useOrders } from "../../context/OrderContext";
import { useBookings } from "../../context/BookingContext";
import { useUserLocation } from "../../context/LocationContext";
import {
  apiGetAllProducts,
  apiGetAllServices,
  apiGetFunFact,
} from "../../services/api";
import { formatRupiah, timeUntil } from "../../utils/formatters";
import { mapDataToView } from "../../utils/mappers";
import DynamicImage from "../../components/DynamicImage";
import PawscriptionModal from "../Menu/PawscriptionModal";

// --- Constants & Helpers ---
const FUN_FACT_STORAGE_KEY = "@funFactOfTheDay";
const SECTION_SPACING = 30;

const formatOrderStatus = (status) => {
  if (!status) return "Unknown";
  return status.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
};

const getStatusColor = (status) => {
  const s = status?.toUpperCase();
  if (s === "COMPLETED" || s === "SETTLEMENT") return colors.alertPositive;
  if (s === "CANCELLED" || s === "FAILED") return colors.alertNegative;
  if (
    s === "PENDING_PAYMENT" ||
    s === "PENDING" ||
    s === "AWAITING_PAYMENT" ||
    s === "REQUESTED"
  )
    return colors.cream;
  return colors.placeholder;
};

// --- Reusable Components (Memoized) ---

const PersonalizedHeader = memo(({ user, navigation, selectedPetName }) => {
  const renderGreeting = () => {
    const name = user?.name || "Pawtner";
    const words = name.split(" ");

    if (
      words.length > 1 &&
      (words[0].length > 10 || (words.length >= 3 && words[1].length > 10))
    ) {
      const firstLine = words.slice(0, 2).join(" ");
      const secondLine = words.slice(2).join(" ");
      return (
        <View>
          <Text
            style={styles.greetingHeader}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            Hello, {firstLine}
          </Text>
          {secondLine && (
            <Text
              style={styles.greetingHeader}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {secondLine}
            </Text>
          )}
        </View>
      );
    }
    return (
      <Text
        style={styles.greetingHeader}
        numberOfLines={2}
        ellipsizeMode="tail"
      >
        Hello, {name}
      </Text>
    );
  };

  return (
    <View style={styles.greetingContainer}>
      <View style={{ flex: 1 }}>
        {renderGreeting()}
        <Text style={styles.greetingSubheader}>
          {selectedPetName}'s day just got better.
        </Text>
      </View>
      <TouchableOpacity
        onPress={() => navigation.navigate("Profile")}
        style={styles.profileImageContainer}
      >
        <DynamicImage
          imageUrl={user?.imageUrl}
          fallbackIcon="person-outline"
          style={styles.profileImage}
          iconSize={24}
        />
      </TouchableOpacity>
    </View>
  );
});

const FunFactCard = memo(({ fact, isLoading, onDismiss }) => (
  <View style={styles.funFactCard}>
    <Ionicons
      name="bulb-outline"
      size={24}
      color={colors.textBrown}
      style={styles.funFactIcon}
    />
    <View style={styles.funFactTextContainer}>
      <Text style={styles.funFactTitle}>Did you know?</Text>
      {isLoading ? (
        <ActivityIndicator size="small" color={colors.textBrown} />
      ) : (
        <Text style={styles.funFactContent}>{fact}</Text>
      )}
    </View>
    <TouchableOpacity onPress={onDismiss} style={styles.dismissButton}>
      <Ionicons name="close-circle" size={22} color={colors.textSecondary} />
    </TouchableOpacity>
  </View>
));

// RENAMED: from UpcomingEventCard to ActivityCard for clarity
const ActivityCard = memo(({ event, onPress }) => {
  if (!event) return null;
  const isBooking = event.type === "booking";
  const title = isBooking ? event.serviceName : `Order #${event.orderNumber}`;
  const dateText = isBooking
    ? new Date(event.startTime).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : new Date(event.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
  const imageToUse = isBooking
    ? event.serviceImageUrl
    : event.items?.[0]?.imageUrl;
  const fallbackIcon = isBooking ? "calendar-outline" : "receipt-outline";
  const statusText = isBooking
    ? `in ${timeUntil(event.startTime)}`
    : formatOrderStatus(event.status);

  return (
    <TouchableOpacity style={styles.activityCard} onPress={onPress}>
      <DynamicImage
        imageUrl={imageToUse}
        fallbackIcon={fallbackIcon}
        style={styles.activityImage}
        iconSize={60}
      />
      <View style={styles.activityInfo}>
        <Text style={styles.activityTitle} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.activityDate}>{dateText}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(event.status) },
          ]}
        >
          <Text style={styles.statusText}>{statusText}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

const CompactOrderCard = memo(({ order, onPress }) => (
  <TouchableOpacity style={styles.compactOrderCard} onPress={onPress}>
    <Ionicons name="receipt-outline" size={22} color={colors.textPrimary} />
    <View style={styles.compactOrderInfo}>
      <Text style={styles.compactOrderTitle}>Order #{order.orderNumber}</Text>
      <Text style={styles.compactOrderSubtitle}>
        From: {order.businessName}
      </Text>
    </View>
    <View
      style={[
        styles.statusBadge,
        { backgroundColor: getStatusColor(order.status) },
      ]}
    >
      <Text style={styles.statusText}>{formatOrderStatus(order.status)}</Text>
    </View>
  </TouchableOpacity>
));

const PetCareTodoCard = memo(({ todo, onPress }) => (
  <TouchableOpacity style={styles.todoCard} onPress={onPress}>
    <View style={styles.eventIconContainer}>
      <Ionicons name="medkit-outline" size={24} color={colors.textBrown} />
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

const PetCarouselCard = memo(({ pet, isSelected, onPress }) => (
  <TouchableOpacity style={styles.petCard} onPress={onPress}>
    <View
      style={[
        styles.petImageWrapper,
        isSelected && styles.petImageWrapperSelected,
      ]}
    >
      <DynamicImage
        imageUrl={pet.imageUrl}
        fallbackIcon="paw"
        style={styles.petImage}
        iconSize={40}
      />
    </View>
    <Text
      style={[styles.petName, isSelected && styles.petNameSelected]}
      numberOfLines={1}
    >
      {pet.name}
    </Text>
  </TouchableOpacity>
));

const ItemCard = memo(({ item, onPress, style }) => (
  <TouchableOpacity
    style={[styles.cardContainer, style]}
    onPress={() => onPress(item)}
  >
    <DynamicImage
      imageUrl={item.imageUrl}
      fallbackIcon={item.icon}
      style={styles.cardImageContainer}
      placeholderColor={item.bgColor}
      iconSize={60}
    />
    <View style={styles.cardInfoContainer}>
      <Text style={styles.cardTitle} numberOfLines={2}>
        {item.name}
      </Text>
      <Text style={styles.cardPrice}>{formatRupiah(item.price)}</Text>
    </View>
  </TouchableOpacity>
));

const Section = ({ title, children, onViewAll, style }) => (
  <View style={[{ marginBottom: SECTION_SPACING }, style]}>
    {title && (
      <View style={styles.sectionHeaderContainer}>
        <Text style={styles.sectionHeader}>{title}</Text>
        {onViewAll && (
          <TouchableOpacity onPress={onViewAll}>
            <Text style={styles.viewAllText}>See all</Text>
          </TouchableOpacity>
        )}
      </View>
    )}
    {children}
  </View>
);

// --- Custom Hook for Data and Logic ---
const useHomeData = () => {
  const { token } = useAuth();
  const { pets, isLoading: isPetsLoading, fetchPrescriptionForPet } = usePets();
  const { orders, isLoading: isOrdersLoading } = useOrders();
  const { bookings, isLoading: isBookingsLoading } = useBookings();

  const [state, setState] = useState({
    funFact: "",
    recommendations: [],
    activeOrders: [],
    petTodos: [],
  });
  const [isLoading, setIsLoading] = useState({
    funFact: true,
    recommendations: true,
  });
  const [selectedPetId, setSelectedPetId] = useState(null);

  useEffect(() => {
    if (!selectedPetId && pets?.content?.length > 0)
      setSelectedPetId(pets.content[0].id);
  }, [pets, selectedPetId]);

  useEffect(() => {
    if (token) {
      setIsLoading((prev) => ({ ...prev, funFact: true }));
      AsyncStorage.getItem(FUN_FACT_STORAGE_KEY).then((stored) => {
        const today = new Date().toDateString();
        if (stored) {
          const { fact, date } = JSON.parse(stored);
          if (date === today) {
            setState((prev) => ({ ...prev, funFact: fact }));
            setIsLoading((prev) => ({ ...prev, funFact: false }));
            return;
          }
        }
        apiGetFunFact(token)
          .then((newFact) => {
            AsyncStorage.setItem(
              FUN_FACT_STORAGE_KEY,
              JSON.stringify({ fact: newFact, date: today })
            );
            setState((prev) => ({ ...prev, funFact: newFact }));
          })
          .catch(() => {})
          .finally(() => setIsLoading((prev) => ({ ...prev, funFact: false })));
      });
    }
  }, [token]);

  useEffect(() => {
    const petToFetchFor = selectedPetId
      ? pets?.content?.find((p) => p.id === selectedPetId)
      : null;
    if (petToFetchFor && token) {
      setIsLoading((prev) => ({ ...prev, recommendations: true }));
      Promise.all([
        apiGetAllProducts({ name: petToFetchFor.species, size: 5 }),
        apiGetAllServices({ name: petToFetchFor.species, size: 5 }),
      ])
        .then(([productsResponse, servicesResponse]) => {
          const newProducts = (productsResponse.content || []).map(
            mapDataToView
          );
          const newServices = (servicesResponse.content || []).map(
            mapDataToView
          );
          const combined = [...newProducts, ...newServices].sort(
            () => 0.5 - Math.random()
          );
          setState((prev) => ({ ...prev, recommendations: combined }));
        })
        .finally(() =>
          setIsLoading((prev) => ({ ...prev, recommendations: false }))
        );
    }
  }, [selectedPetId, pets, token]);

  useEffect(() => {
    const activeOrders = (orders || [])
      .filter((o) => o.status !== "COMPLETED" && o.status !== "CANCELLED")
      .map((o) => ({ ...o, type: "order", date: new Date(o.createdAt) }))
      .sort((a, b) => b.date - a.date);
    setState((prev) => ({ ...prev, activeOrders }));
  }, [orders]);

  useEffect(() => {
    const fetchTodos = async () => {
      if (!pets?.content) {
        setState((prev) => ({ ...prev, petTodos: [] }));
        return;
      }
      const todoPromises = pets.content.map(async (pet) => {
        const prescription = await fetchPrescriptionForPet(pet.id);
        if (prescription?.prescriptionItems?.length > 0)
          return { id: `todo-${pet.id}`, petName: pet.name, prescription };
        return null;
      });
      const resolvedTodos = (await Promise.all(todoPromises)).filter(Boolean);
      setState((prev) => ({ ...prev, petTodos: resolvedTodos }));
    };
    if (pets?.content) fetchTodos();
  }, [pets, fetchPrescriptionForPet]);

  const petSpecificBookings = useMemo(
    () =>
      (bookings || [])
        .filter(
          (b) =>
            b.pet.id === selectedPetId && new Date(b.startTime) > new Date()
        )
        .map((b) => ({ ...b, type: "booking", date: new Date(b.startTime) }))
        .sort((a, b) => a.date - b.date),
    [bookings, selectedPetId]
  );

  const selectedPetName = useMemo(
    () => pets?.content?.find((p) => p.id === selectedPetId)?.name || "pet",
    [selectedPetId, pets]
  );

  const isOverallLoading =
    isPetsLoading || isOrdersLoading || isBookingsLoading;

  return {
    ...state,
    isLoading,
    isOverallLoading,
    selectedPetId,
    setSelectedPetId,
    selectedPetName,
    petSpecificBookings,
  };
};

// --- Main Screen Component ---

export default function HomeScreen({ navigation }) {
  const { user, refreshUserProfile } = useAuth();
  const { pets, refreshPets } = usePets();
  const { fetchOrdersForUser } = useOrders();
  const { fetchBookingsForUser } = useBookings();
  const { cartItemCount } = useCart();

  const {
    funFact,
    recommendations,
    activeOrders,
    petTodos,
    isLoading,
    isOverallLoading,
    selectedPetId,
    setSelectedPetId,
    selectedPetName,
    petSpecificBookings,
  } = useHomeData();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isEmergencyModalVisible, setEmergencyModalVisible] = useState(false);
  const [isPawscriptionModalVisible, setPawscriptionModalVisible] =
    useState(false);
  const [activePrescription, setActivePrescription] = useState(null);
  const [isFunFactVisible, setIsFunFactVisible] = useState(true);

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

  const handleViewPrescription = (todo) => {
    setActivePrescription(todo.prescription);
    setPawscriptionModalVisible(true);
  };

  const handleItemPress = useCallback(
    (item) => {
      const screen =
        item.type === "product" ? "ProductDetailScreen" : "ServiceDetailScreen";
      navigation.navigate(
        screen,
        item.type === "product" ? { product: item } : { service: item }
      );
    },
    [navigation]
  );

  const navigateToShopWithFilter = (filter) =>
    navigation.navigate("Shop", { preFilledSearch: filter });

  const navigateToActivity = (event) => {
    const routeName =
      event.type === "booking" ? "BookingDetails" : "OrderDetails";
    const params =
      event.type === "booking"
        ? { bookingId: event.id }
        : { orderId: event.id };
    navigation.navigate(routeName, params);
  };

  if (isOverallLoading && !isRefreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <TopBar
        leftComponent={
          <Image
            source={require("../../../assets/pawtner-logo.png")}
            style={styles.logo}
          />
        }
        rightComponent={
          <View style={styles.navIcons}>
            <TouchableOpacity
              onPress={() => navigation.navigate("NotificationScreen")}
            >
              <Ionicons
                name="notifications-outline"
                size={26}
                color={colors.iconBrown}
              />
            </TouchableOpacity>
            <CartIconWithBadge
              onPress={() => navigation.navigate("Cart")}
              itemCount={cartItemCount}
            />
          </View>
        }
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContentContainer}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[colors.accent]}
            tintColor={colors.accent}
          />
        }
      >
        <PersonalizedHeader
          user={user}
          navigation={navigation}
          selectedPetName={selectedPetName}
        />

        <View style={styles.emergencyContainer}>
          <View style={styles.emergencyTexts}>
            <Text style={styles.emergencyTitle}>🚨</Text>
            <Text style={styles.emergencyTitle}>Emergency Help</Text>
            <Text style={styles.emergencySubtitle}>
              Find 24/7 pawtners nearby
            </Text>
          </View>
          <TouchableOpacity
            style={styles.findNowButton}
            onPress={() => setEmergencyModalVisible(true)}
          >
            <Text style={styles.findNowButtonText}>Find now</Text>
          </TouchableOpacity>
        </View>

        {petTodos.map((todo) => (
          <PetCareTodoCard
            key={todo.id}
            todo={todo}
            onPress={() => handleViewPrescription(todo)}
          />
        ))}

        {isFunFactVisible && funFact && (
          <FunFactCard
            fact={funFact}
            isLoading={isLoading.funFact}
            onDismiss={() => setIsFunFactVisible(false)}
          />
        )}

        {pets?.content?.length > 0 && (
          <Section title={`${selectedPetName}'s Pawtner`}>
            <FlatList
              data={pets.content}
              renderItem={({ item: pet }) => (
                <PetCarouselCard
                  pet={pet}
                  isSelected={selectedPetId === pet.id}
                  onPress={() => setSelectedPetId(pet.id)}
                />
              )}
              keyExtractor={(pet) => pet.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingVertical: 10, gap: 16 }}
            />

            {petSpecificBookings.length > 0 && (
              <View style={{ marginTop: SECTION_SPACING }}>
                <Text
                  style={styles.subSectionHeader}
                >{`${selectedPetName}'s Upcoming Appointment${
                  petSpecificBookings.length > 1 ? "s" : ""
                }`}</Text>
                <FlatList
                  data={petSpecificBookings}
                  renderItem={({ item }) => (
                    <ActivityCard
                      event={item}
                      onPress={() => navigateToActivity(item)}
                      isOrder={false}
                    />
                  )}
                  keyExtractor={(item) => item.id}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 15 }}
                />
              </View>
            )}

            <View style={{ marginTop: SECTION_SPACING }}>
              <Text
                style={styles.subSectionHeader}
              >{`${selectedPetName} probably wants these...`}</Text>
              {isLoading.recommendations ? (
                <ActivityIndicator
                  style={{ marginVertical: 40 }}
                  color={colors.accent}
                />
              ) : (
                <FlatList
                  data={recommendations}
                  renderItem={({ item }) => (
                    <ItemCard item={item} onPress={handleItemPress} />
                  )}
                  keyExtractor={(item) => `${item.type}-${item.id}`}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 15, paddingTop: 10 }}
                  ListEmptyComponent={
                    <Text style={styles.emptyListText}>
                      No recommendations found.
                    </Text>
                  }
                />
              )}
            </View>
          </Section>
        )}

        {activeOrders.length > 0 && (
          <Section
            title="Active Orders"
            onViewAll={() => navigation.navigate("MyOrders")}
          >
            {activeOrders.map((order) => (
              <CompactOrderCard
                key={order.id}
                order={order}
                onPress={() => navigateToActivity(order)}
              />
            ))}
          </Section>
        )}
      </ScrollView>
      <EmergencyCallModal
        isVisible={isEmergencyModalVisible}
        onClose={() => setEmergencyModalVisible(false)}
      />
      <PawscriptionModal
        isVisible={isPawscriptionModalVisible}
        onClose={() => setPawscriptionModalVisible(false)}
        prescriptionData={activePrescription}
      />
    </SafeAreaView>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.appBackground, paddingTop: 30 },
  logo: { width: 127, height: 36, resizeMode: "contain" },
  navIcons: { flexDirection: "row", alignItems: "center", gap: 15 },
  listContentContainer: { paddingHorizontal: 20, paddingBottom: 30 },
  greetingContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SECTION_SPACING,
  },
  greetingHeader: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textPrimary,
  },
  greetingSubheader: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 2,
  },
  profileImageContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.inputBorder,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.buttonSecondaryBg,
  },
  profileImage: { width: "100%", height: "100%" },
  funFactCard: {
    flexDirection: "row",
    backgroundColor: colors.cream,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: SECTION_SPACING,
    borderWidth: 1,
    borderColor: "#E9D5A1",
  },
  funFactIcon: { marginRight: 12 },
  funFactTextContainer: { flex: 1 },
  funFactTitle: {
    fontFamily: "Nunito_700Bold",
    fontSize: 14,
    color: colors.textBrown,
  },
  funFactContent: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textBrown,
    marginTop: 2,
    lineHeight: 20,
  },
  dismissButton: { position: "absolute", top: 8, right: 8, padding: 4 },
  emergencyContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.emergencyBackground,
    borderRadius: 12,
    padding: 20,
    marginBottom: SECTION_SPACING,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  emergencyTexts: { flex: 1, paddingRight: 10 },
  emergencyTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 20,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  emergencySubtitle: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textPrimary,
  },
  findNowButton: {
    backgroundColor: colors.accent,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  findNowButtonText: {
    fontFamily: "Nunito_700Bold",
    color: colors.buttonPrimaryText,
    fontSize: 14,
  },
  sectionHeaderContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionHeader: {
    fontSize: 22,
    fontFamily: "Besley_600SemiBold",
    color: colors.textPrimary,
  },
  subSectionHeader: {
    fontSize: 18,
    fontFamily: "Besley_600SemiBold",
    color: colors.textSecondary,
    marginBottom: 15,
  },
  viewAllText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.accent,
  },
  cardContainer: {
    width: 160,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    overflow: "hidden",
  },
  cardImageContainer: {
    width: "100%",
    height: 120,
    backgroundColor: colors.placeholder,
  },
  cardInfoContainer: { padding: 10, flex: 1, justifyContent: "space-between" },
  cardTitle: {
    fontFamily: "Nunito_700Bold",
    fontSize: 15,
    color: colors.textPrimary,
    lineHeight: 20,
    minHeight: 40,
  },
  cardPrice: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  emptyListText: {
    textAlign: "center",
    fontFamily: "Nunito_400Regular",
    color: colors.textSecondary,
    fontStyle: "italic",
    paddingVertical: 20,
  },
  petCard: { alignItems: "center", width: 100 },
  petImageWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    padding: 3,
    backgroundColor: "transparent",
  },
  petImageWrapperSelected: { backgroundColor: colors.accent },
  petImage: {
    width: "100%",
    height: "100%",
    borderRadius: 37,
    backgroundColor: colors.buttonSecondaryBg,
  },
  petName: {
    fontFamily: "Nunito_600SemiBold",
    marginTop: 8,
    fontSize: 16,
    color: colors.textBrown,
  },
  petNameSelected: { fontFamily: "Nunito_700Bold" },
  activityCard: {
    width: 220,
    backgroundColor: "white",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    overflow: "hidden",
  },
  activityImage: {
    width: "100%",
    height: 100,
    backgroundColor: colors.placeholder,
  },
  activityInfo: { padding: 12 },
  activityTitle: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  activityDate: {
    fontFamily: "Nunito_400Regular",
    fontSize: 13,
    color: colors.textSecondary,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 8,
  },
  statusText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 11,
    color: colors.textBrown,
  },
  todoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: `${colors.alertPositive}20`,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.alertPositive,
    marginBottom: SECTION_SPACING,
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
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  compactOrderCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.buttonSecondaryBg,
  },
  compactOrderInfo: { flex: 1, marginLeft: 12 },
  compactOrderTitle: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 15,
    color: colors.textPrimary,
  },
  compactOrderSubtitle: {
    fontFamily: "Nunito_400Regular",
    fontSize: 13,
    color: colors.textSecondary,
  },
});
