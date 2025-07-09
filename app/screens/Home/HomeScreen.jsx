// pawtner-mobile-develop/app/screens/Home/HomeScreen.jsx
import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  FlatList,
  RefreshControl,
  Image as RNImage,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import TopBar from "../../components/TopBar/TopBar";
import CartIconWithBadge from "../../components/TopBar/CartIconWithBadge";
import EmergencyContactsModal from "../../components/modals/EmergencyCallModal";
import { useCart } from "../../context/CartContext";
import { colors } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";
import { useUserLocation } from "../../context/LocationContext";
import { apiGetAllProducts, apiGetAllServices } from "../../services/api";
import { formatRupiah } from "../../utils/formatters";
import { mapDataToView } from "../../utils/mappers";
import DynamicImage from "../../components/DynamicImage";

const { width } = Dimensions.get("window");
const CONTENT_WIDTH = width - 40;
const NEARBY_RADIUS_KM = 20; // Define a radius for "nearby"

// Haversine formula to calculate distance between two lat/lon points
const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

const Carousel = React.memo(({ navigation, items, isLoading }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef(null);

  useEffect(() => {
    if (items.length <= 1) return;
    const interval = setInterval(() => {
      if (flatListRef.current) {
        const nextIndex = (activeIndex + 1) % items.length;
        flatListRef.current.scrollToIndex({ animated: true, index: nextIndex });
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [activeIndex, items.length]);

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index);
    }
  }).current;

  const handlePress = useCallback(
    (item) => {
      if (item.type === "product") {
        navigation.navigate("ProductDetailScreen", { product: item });
      } else if (item.type === "service") {
        navigation.navigate("ServiceDetailScreen", { service: item });
      }
    },
    [navigation]
  );

  if (isLoading) {
    return (
      <View style={[styles.carouselContainer, styles.centered]}>
        <ActivityIndicator color={colors.iconBrown} />
      </View>
    );
  }

  return (
    <View style={styles.carouselContainer}>
      <FlatList
        ref={flatListRef}
        data={items}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => handlePress(item)}
            style={styles.carouselImage}
          >
            <DynamicImage
              imageUrl={item.imageUrl}
              fallbackIcon={item.icon}
              style={styles.carouselItemImage}
              placeholderColor={item.bgColor}
              iconSize={80}
            />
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
        {items.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === activeIndex ? styles.dotActive : {}]}
          />
        ))}
      </View>
    </View>
  );
});

const ServiceCard = React.memo(({ item, onPress }) => (
  <TouchableOpacity
    style={styles.nearbyServiceCard}
    onPress={() => onPress(item)}
  >
    <DynamicImage
      imageUrl={item.imageUrl}
      fallbackIcon={item.icon}
      style={styles.serviceImageContainer}
      placeholderColor={item.bgColor}
      iconSize={40}
    />
    <Text style={styles.serviceName} numberOfLines={2}>
      {item.name}
    </Text>
  </TouchableOpacity>
));

const ProductCard = React.memo(({ item, onPress }) => (
  <TouchableOpacity
    style={styles.productCardContainer}
    onPress={() => onPress(item)}
  >
    <DynamicImage
      imageUrl={item.imageUrl}
      fallbackIcon={item.icon}
      style={styles.cardImageContainer}
      placeholderColor={item.bgColor}
      iconSize={50}
    />
    <View style={styles.productCardInfo}>
      <Text style={styles.productCardTitle} numberOfLines={1}>
        {item.name}
      </Text>
      <Text style={styles.productCardPrice}>{formatRupiah(item.price)}</Text>
    </View>
  </TouchableOpacity>
));

const HomeScreenHeader = ({
  onFindNowPress,
  navigation,
  userName,
  services,
  carouselItems,
  isCarouselLoading,
}) => {
  const handleServicePress = useCallback(
    (item) => {
      navigation.navigate("ServiceDetailScreen", { service: item });
    },
    [navigation]
  );

  const renderServiceItem = useCallback(
    ({ item }) => <ServiceCard item={item} onPress={handleServicePress} />,
    [handleServicePress]
  );
  const keyExtractor = useCallback((item) => item.id.toString(), []);

  return (
    <>
      <View style={styles.greetingContainer}>
        <Text style={styles.greetingHeader}>Hello, {userName || "Guest"}</Text>
        <Text style={styles.greetingSubheader}>
          Your pet's day just got better.
        </Text>
      </View>
      <Carousel
        navigation={navigation}
        items={carouselItems}
        isLoading={isCarouselLoading}
      />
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
        <View
          style={services.length === 0 ? styles.emptyHorizontalContainer : {}}
        >
          <FlatList
            data={services}
            renderItem={renderServiceItem}
            keyExtractor={keyExtractor}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 15 }}
            ListEmptyComponent={
              <Text style={styles.emptyListText}>
                No services found nearby.
              </Text>
            }
          />
        </View>
      </View>
      <Text style={styles.sectionHeader}>Featured Products</Text>
    </>
  );
};

export default function HomeScreen({ navigation }) {
  const [allProducts, setAllProducts] = useState([]);
  const [allServices, setAllServices] = useState([]);
  const [nearbyServices, setNearbyServices] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [carouselItems, setCarouselItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCarouselLoading, setIsCarouselLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isEmergencyModalVisible, setEmergencyModalVisible] = useState(false);
  const { cartItemCount } = useCart();
  const { user } = useAuth();
  const { location } = useUserLocation();

  const processData = useCallback(() => {
    console.log("[Data Processing] Starting...");
    if (!location) {
      console.warn(
        "[Data Processing] No location available. Using fallback data."
      );
      // Fallback: Sort by rating/reviews globally if no location
      const fallbackFeaturedProducts = [...allProducts]
        .sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0))
        .slice(0, 20);
      const fallbackNearbyServices = [...allServices]
        .sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0))
        .slice(0, 5);
      const fallbackCarousel = [
        ...fallbackFeaturedProducts.slice(0, 3),
        ...fallbackNearbyServices.slice(0, 2),
      ].sort(() => 0.5 - Math.random());

      setFeaturedProducts(fallbackFeaturedProducts);
      setNearbyServices(fallbackNearbyServices);
      setCarouselItems(fallbackCarousel);
      setIsCarouselLoading(false);
      return;
    }

    console.log("[Data Processing] Location available:", location.coords);
    const { latitude, longitude } = location.coords;

    // Filter and sort nearby services
    const servicesWithDistance = allServices.map((service) => ({
      ...service,
      distance: getDistance(
        latitude,
        longitude,
        service.business?.latitude,
        service.business?.longitude
      ),
    }));
    const nearbySvc = servicesWithDistance
      .filter((s) => s.distance <= NEARBY_RADIUS_KM)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5);
    setNearbyServices(nearbySvc);
    console.log(`[Data Processing] Found ${nearbySvc.length} nearby services.`);

    // Filter and sort featured products
    const productsWithDistance = allProducts.map((product) => ({
      ...product,
      distance: getDistance(
        latitude,
        longitude,
        product.business?.latitude,
        product.business?.longitude
      ),
    }));
    const nearbyProducts = productsWithDistance.filter(
      (p) => p.distance <= NEARBY_RADIUS_KM
    );
    const featured = [...nearbyProducts]
      .sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0))
      .slice(0, 20);
    setFeaturedProducts(featured);
    console.log(
      `[Data Processing] Found ${featured.length} featured products.`
    );

    // Create carousel items
    const carousel = [...featured.slice(0, 3), ...nearbySvc.slice(0, 2)].sort(
      () => 0.5 - Math.random()
    );
    setCarouselItems(carousel);
    setIsCarouselLoading(false);
    console.log(`[Data Processing] Created ${carousel.length} carousel items.`);
  }, [location, allProducts, allServices]);

  useEffect(() => {
    processData();
  }, [processData]);

  const fetchHomeData = useCallback(async () => {
    try {
      console.log("[API Fetch] Starting data fetch...");
      setError(null);
      if (!isRefreshing) {
        setIsLoading(true);
        setIsCarouselLoading(true);
      }

      const [productsResponse, servicesResponse] = await Promise.all([
        apiGetAllProducts(),
        apiGetAllServices(),
      ]);

      const mappedProducts = (productsResponse.content || []).map(
        mapDataToView
      );
      const mappedServices = (servicesResponse.content || []).map(
        mapDataToView
      );

      console.log(
        `[API Fetch] Success: Fetched ${mappedProducts.length} products and ${mappedServices.length} services.`
      );
      setAllProducts(mappedProducts);
      setAllServices(mappedServices);
    } catch (e) {
      console.error("[API Fetch] Error fetching home data:", e);
      setError(e.message || "Failed to load data.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isRefreshing]);

  useEffect(() => {
    fetchHomeData();
  }, [fetchHomeData]);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchHomeData();
  }, [fetchHomeData]);

  const handleNotificationPress = () =>
    navigation.navigate("NotificationScreen");
  const handleCartPress = () => navigation.navigate("Cart");
  const handleOpenEmergencyModal = () => setEmergencyModalVisible(true);
  const handleCloseEmergencyModal = () => setEmergencyModalVisible(false);

  const handleProductPress = useCallback(
    (item) => {
      if (item.type === "product") {
        navigation.navigate("ProductDetailScreen", { product: item });
      } else {
        navigation.navigate("ServiceDetailScreen", { service: item });
      }
    },
    [navigation]
  );

  const renderProductItem = useCallback(
    ({ item }) => <ProductCard item={item} onPress={handleProductPress} />,
    [handleProductPress]
  );
  const keyExtractor = useCallback((item) => item.id.toString(), []);

  if (isLoading && !isRefreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.loadingText}>Finding pawtners near you...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchHomeData}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TopBar
        leftComponent={
          <RNImage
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
        data={featuredProducts}
        renderItem={renderProductItem}
        keyExtractor={keyExtractor}
        numColumns={2}
        ListHeaderComponent={
          <HomeScreenHeader
            onFindNowPress={handleOpenEmergencyModal}
            navigation={navigation}
            userName={user?.name}
            services={nearbyServices}
            carouselItems={carouselItems}
            isCarouselLoading={isCarouselLoading}
          />
        }
        ListEmptyComponent={
          <Text style={styles.emptyListText}>
            No products available right now.
          </Text>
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
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={11}
      />
      <EmergencyContactsModal
        isVisible={isEmergencyModalVisible}
        onClose={handleCloseEmergencyModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.appBackground, paddingTop: 30 },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontFamily: "Nunito_600SemiBold",
    color: colors.textSecondary,
    fontSize: 16,
  },
  errorText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.alertNegative,
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: colors.accent,
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 20,
  },
  retryButtonText: {
    color: "white",
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
  },
  logo: { width: 127, height: 36, resizeMode: "contain" },
  navIcons: { flexDirection: "row", alignItems: "center", gap: 15 },
  listContentContainer: { paddingHorizontal: 20, paddingBottom: 30 },
  greetingContainer: { marginTop: 10, marginBottom: 20 },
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
    height: 180,
    marginBottom: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    overflow: "hidden",
    backgroundColor: colors.placeholder,
  },
  carouselImage: { width: CONTENT_WIDTH, height: "100%" },
  carouselItemImage: { width: "100%", height: "100%" },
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
  dotActive: { backgroundColor: colors.textBrown },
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
  section: { marginBottom: 24 },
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
    borderWidth: 1,
    borderColor: colors.inputBorder,
    overflow: "hidden",
  },
  serviceImageContainer: {
    width: "100%",
    height: 100,
    backgroundColor: colors.placeholder,
  },
  serviceName: {
    fontFamily: "Nunito_700Bold",
    fontSize: 14,
    color: colors.textPrimary,
    padding: 10,
  },
  productCardContainer: {
    flex: 1,
    margin: 8,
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
  productCardInfo: { padding: 10, flex: 1, justifyContent: "space-between" },
  productCardTitle: {
    fontFamily: "Nunito_700Bold",
    fontSize: 15,
    color: colors.textPrimary,
    lineHeight: 20,
    minHeight: 40,
  },
  productCardPrice: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  columnWrapper: { justifyContent: "space-between" },
  emptyHorizontalContainer: {
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    minHeight: 140,
  },
  emptyListText: {
    textAlign: "center",
    fontFamily: "Nunito_400Regular",
    color: colors.textSecondary,
    marginTop: 20,
    fontStyle: "italic",
  },
  fallbackContainer: { justifyContent: "center", alignItems: "center" },
});
