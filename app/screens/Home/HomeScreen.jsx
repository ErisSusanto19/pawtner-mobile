import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  FlatList,
  RefreshControl,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import TopBar from "../../components/TopBar/TopBar";
import CartIconWithBadge from "../../components/TopBar/CartIconWithBadge";
import EmergencyContactsModal from "../../components/modals/EmergencyCallModal";
import { useCart } from "../../context/CartContext";
import { colors } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";

const { width } = Dimensions.get("window");
const CONTENT_WIDTH = width - 40;

const nearbyServicesData = [
  {
    id: "s1",
    type: "service",
    name: "Full Grooming Session",
    price: 80.0,
    icon: "cut",
    bgColor: colors.alertNegative,
    rating: 4.8,
    ratingCount: 512,
    distance: 2.1,
    description: "A full-body grooming session to make your pet shine.",
  },
  {
    id: "s2",
    type: "service",
    name: "Simple Bath & Brush",
    price: 50.0,
    icon: "water",
    bgColor: colors.buttonSecondaryBg,
    rating: 4.9,
    ratingCount: 630,
    distance: 5.2,
    description: "A refreshing bath and brush for a clean and happy pet.",
  },
  {
    id: "s6",
    type: "service",
    name: "Basic Veterinary Check-up",
    price: 95.0,
    icon: "medkit",
    bgColor: colors.alertPositive,
    rating: 4.8,
    ratingCount: 300,
    distance: 8.5,
    description: "A routine check-up with a professional veterinarian.",
  },
];

const featuredProductsData = [
  {
    id: "p1",
    type: "product",
    name: "Premium Dog Food",
    price: 29.99,
    icon: "fast-food-outline",
    bgColor: colors.alertPositive,
    rating: 4.9,
    ratingCount: 600,
    distance: 5.2,
    description: "High-quality, nutrient-rich dog food for all breeds.",
  },
  {
    id: "p4",
    type: "product",
    name: "Durable Chew Toy",
    price: 9.99,
    icon: "tennisball",
    bgColor: colors.emergencyBackground,
    rating: 4.5,
    ratingCount: 410,
    distance: 2.3,
    description: "Durable and fun chew toy for dogs.",
  },
  {
    id: "p3",
    type: "product",
    name: "Whiskas Cat Food",
    price: 19.99,
    icon: "fish",
    bgColor: colors.alertNegative,
    rating: 4.9,
    ratingCount: 850,
    distance: 8.5,
    description: "Delicious and nutritious cat food your pet will love.",
  },
  {
    id: "p6",
    type: "product",
    name: "Leash & Collar Set",
    price: 25.99,
    icon: "walk",
    bgColor: colors.buttonSecondaryBg,
    rating: 4.6,
    ratingCount: 200,
    distance: 2.1,
    description: "A stylish and secure leash and collar set for daily walks.",
  },
];

const allItems = [...featuredProductsData, ...nearbyServicesData];

const carouselData = [
  {
    id: "c1",
    targetId: "p1",
    icon: "fast-food-outline",
    bgColor: colors.alertPositive,
  },
  {
    id: "c2",
    targetId: "s2",
    icon: "water",
    bgColor: colors.buttonSecondaryBg,
  },
  {
    id: "c3",
    targetId: "p3",
    icon: "fish",
    bgColor: colors.alertNegative,
  },
];

const Carousel = ({ navigation }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const nextIndex = (activeIndex + 1) % carouselData.length;
      flatListRef.current?.scrollToIndex({ animated: true, index: nextIndex });
      setActiveIndex(nextIndex);
    }, 4000);
    return () => clearInterval(interval);
  }, [activeIndex]);

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index);
    }
  }).current;

  const handlePress = (item) => {
    const targetItem = allItems.find((i) => i.id === item.targetId);
    if (!targetItem) return;

    if (targetItem.type === "product") {
      navigation.navigate("ProductDetailScreen", { product: targetItem });
    } else if (targetItem.type === "service") {
      navigation.navigate("ServiceDetailScreen", { service: targetItem });
    }
  };

  return (
    <View style={styles.carouselContainer}>
      <FlatList
        ref={flatListRef}
        data={carouselData}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => handlePress(item)}
            style={[styles.carouselImage, { backgroundColor: item.bgColor }]}
          >
            <Ionicons name={item.icon} size={80} color={colors.iconBrown} />
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
      />
      <View style={styles.pagination}>
        {carouselData.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === activeIndex ? styles.dotActive : {}]}
          />
        ))}
      </View>
    </View>
  );
};

const ServiceCard = ({ item, onPress }) => (
  <TouchableOpacity style={styles.nearbyServiceCard} onPress={onPress}>
    <View
      style={[styles.serviceIconPlaceholder, { backgroundColor: item.bgColor }]}
    >
      <Ionicons name={item.icon} size={40} color={colors.iconBrown} />
    </View>
    <Text style={styles.serviceName}>{item.name}</Text>
  </TouchableOpacity>
);

const ProductCard = ({ item, onPress }) => (
  <TouchableOpacity style={styles.productCardContainer} onPress={onPress}>
    <View
      style={[styles.productIconPlaceholder, { backgroundColor: item.bgColor }]}
    >
      <Ionicons name={item.icon} size={50} color={colors.iconBrown} />
    </View>
    <Text style={styles.productCardTitle} numberOfLines={1}>
      {item.name}
    </Text>
    <Text style={styles.productCardPrice}>${item.price.toFixed(2)}</Text>
  </TouchableOpacity>
);

const HomeScreenHeader = ({ onFindNowPress, navigation, userName }) => (
  <>
    <View style={styles.greetingContainer}>
      <Text style={styles.greetingHeader}>Hello, {userName || 'Guest'}</Text>
      <Text style={styles.greetingSubheader}>
        Your pet's day just got better.
      </Text>
    </View>

    <Carousel navigation={navigation} />

    <View style={styles.emergencyContainer}>
      <View style={styles.emergencyTexts}>
        <Text style={styles.emergencyTitle}>🚨🚑🐾</Text>
        <Text style={styles.emergencyTitle}>Emergency Help</Text>
        <Text style={styles.emergencySubtitle}>
          Find nearby 24/7 available pet care
        </Text>
      </View>
      <TouchableOpacity style={styles.findNowButton} onPress={onFindNowPress}>
        <Text style={styles.findNowButtonText}>Find now</Text>
      </TouchableOpacity>
    </View>

    <View style={styles.section}>
      <Text style={styles.sectionHeader}>Nearby Services</Text>
      <FlatList
        data={nearbyServicesData}
        renderItem={({ item }) => (
          <ServiceCard
            item={item}
            onPress={() =>
              navigation.navigate("ServiceDetailScreen", { service: item })
            }
          />
        )}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 15 }}
      />
    </View>

    <Text style={styles.sectionHeader}>Featured Products</Text>
  </>
);

export default function HomeScreen({ navigation }) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isEmergencyModalVisible, setEmergencyModalVisible] = useState(false);
  const { cartItemCount } = useCart();
  const { user } = useAuth();

  const handleNotificationPress = () => {
    navigation.navigate("NotificationScreen");
  };

  const handleCartPress = () => {
    navigation.navigate("Cart");
  };

  const handleOpenEmergencyModal = () => {
    setEmergencyModalVisible(true);
  };

  const handleCloseEmergencyModal = () => {
    setEmergencyModalVisible(false);
  };

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 2000);
  }, []);

  return (
    <View style={styles.container}>
      <TopBar
        leftComponent={
          <Image
            source={require("../../../assets/pawtner-logo.png")}
            style={styles.logo}
          />
        }
        rightComponent={
          <View style={styles.navIcons}>
            <TouchableOpacity onPress={handleNotificationPress}>
              <Ionicons
                name="notifications-outline"
                size={26}
                color={colors.iconBrown}
              />
            </TouchableOpacity>
            <CartIconWithBadge
              onPress={handleCartPress}
              itemCount={cartItemCount}
            />
          </View>
        }
      />

      <FlatList
        data={featuredProductsData}
        renderItem={({ item }) => (
          <ProductCard
            item={item}
            onPress={() =>
              navigation.navigate("ProductDetailScreen", { product: item })
            }
          />
        )}
        keyExtractor={(item) => item.id}
        numColumns={2}
        ListHeaderComponent={
          <HomeScreenHeader
            onFindNowPress={handleOpenEmergencyModal}
            navigation={navigation}
            userName={user?.name}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContentContainer}
        columnWrapperStyle={styles.columnWrapper}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[colors.accent]}
            tintColor={colors.accent}
          />
        }
      />

      <EmergencyContactsModal
        isVisible={isEmergencyModalVisible}
        onClose={handleCloseEmergencyModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
    marginTop: 30,
  },
  logo: {
    width: 127,
    height: 36,
    resizeMode: "contain",
  },
  navIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  listContentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  greetingContainer: {
    marginTop: 10,
    marginBottom: 20,
  },
  greetingHeader: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textPrimary,
    letterSpacing: 0,
  },
  greetingSubheader: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 2,
  },
  carouselContainer: {
    marginBottom: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    overflow: "hidden",
  },
  carouselImage: {
    width: CONTENT_WIDTH,
    height: 180,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  pagination: {
    flexDirection: "row",
    position: "absolute",
    bottom: 10,
    alignSelf: "center",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    marginHorizontal: 4,
  },
  dotActive: {
    backgroundColor: colors.textBrown,
  },
  emergencyContainer: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    backgroundColor: colors.emergencyBackground,
    borderRadius: 10,
    paddingVertical: 20,
    paddingHorizontal: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  emergencyTexts: {
    flex: 1,
    alignItems: "flex-start",
    flexWrap: "wrap",
    paddingRight: 15,
  },
  emergencyTitle: {
    fontFamily: "Besley_500Medium",
    fontSize: 22,
    color: colors.textPrimary,
    letterSpacing: 0,
  },
  emergencySubtitle: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textPrimary,
  },
  findNowButton: {
    backgroundColor: colors.accent,
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  findNowButtonText: {
    fontFamily: "Nunito_700Bold",
    color: colors.buttonPrimaryText,
    fontSize: 14,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    fontSize: 22,
    fontFamily: "Besley_500Medium",
    color: colors.textPrimary,
    marginBottom: 15,
    letterSpacing: 0,
  },
  nearbyServiceCard: {
    width: 140,
    backgroundColor: "white",
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  serviceIconPlaceholder: {
    width: "100%",
    height: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  serviceName: {
    fontFamily: "Nunito_700Bold",
    fontSize: 14,
    color: colors.textPrimary,
    padding: 10,
  },
  productCardContainer: {
    width: (CONTENT_WIDTH - 15) / 2,
    marginBottom: 15,
    backgroundColor: "white",
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  productIconPlaceholder: {
    width: "100%",
    height: 120,
    borderRadius: 8,
    marginBottom: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  productCardTitle: {
    fontFamily: "Nunito_700Bold",
    fontSize: 15,
    color: colors.textPrimary,
  },
  productCardPrice: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
});
