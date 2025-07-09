import React, {
  useState,
  useCallback,
  useRef,
  useEffect,
  useMemo,
} from "react";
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

// --- REFACTORED CAROUSEL COMPONENT WITH INFINITE LOOP ---
const Carousel = React.memo(({ navigation, items, isLoading }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef(null);

  // Pad the data with a clone of the last item at the beginning and the first item at the end.
  const carouselData = useMemo(() => {
    if (items.length > 1) {
      return [items[items.length - 1], ...items, items[0]];
    }
    return items;
  }, [items]);

  const handleScroll = (event) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const currentIndex = Math.round(scrollPosition / CONTENT_WIDTH);

    // If we're at the cloned last item (index 0), jump to the real last item
    if (currentIndex === 0) {
      flatListRef.current.scrollToIndex({
        index: carouselData.length - 2,
        animated: false,
      });
    }
    // If we're at the cloned first item (last index), jump to the real first item
    else if (currentIndex === carouselData.length - 1) {
      flatListRef.current.scrollToIndex({
        index: 1,
        animated: false,
      });
    }
  };

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      const currentViewableIndex = viewableItems[0].index;
      let realIndex = currentViewableIndex - 1;

      if (currentViewableIndex === 0) {
        realIndex = items.length - 1;
      } else if (currentViewableIndex === carouselData.length - 1) {
        realIndex = 0;
      }

      setActiveIndex(realIndex);
    }
  }).current;

  // Auto-scroll logic
  useEffect(() => {
    if (carouselData.length <= 1 || !flatListRef.current) return;

    const interval = setInterval(() => {
      flatListRef.current.scrollToIndex({
        index: (activeIndex + 2) % carouselData.length, // +2 because of the padding
        animated: true,
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [activeIndex, carouselData.length]);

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

  const getItemLayout = (_, index) => ({
    length: CONTENT_WIDTH,
    offset: CONTENT_WIDTH * index,
    index,
  });

  if (isLoading) {
    return (
      <View style={[styles.carouselContainer, styles.centered]}>
        <ActivityIndicator color={colors.iconBrown} />
      </View>
    );
  }

  if (items.length === 0) {
    return null; // Don't render carousel if no items
  }

  return (
    <View style={styles.carouselContainer}>
      <FlatList
        ref={flatListRef}
        data={carouselData}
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
        keyExtractor={(item, index) => `${item.id}-${index}`}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
        initialScrollIndex={items.length > 1 ? 1 : 0} // Start at the first real item
        onMomentumScrollEnd={handleScroll}
        getItemLayout={getItemLayout}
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
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [nearbyServices, setNearbyServices] = useState([]);
  const [carouselItems, setCarouselItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [isEmergencyModalVisible, setEmergencyModalVisible] = useState(false);
  const { cartItemCount } = useCart();
  const { user } = useAuth();
  const { location } = useUserLocation();

  const fetchHomeData = useCallback(
    async (isRefresh = false) => {
      if (!isRefresh) {
        setIsLoading(true);
      }
      setError(null);

      try {
        console.log(
          "[Home Screen] Fetching data. Location available:",
          !!location
        );

        const commonParams = location
          ? {
              userLat: location.coords.latitude,
              userLon: location.coords.longitude,
            }
          : {};

        const productParams = {
          ...commonParams,
          size: 5,
          sortBy: "averageRating",
          direction: "desc",
        };

        const serviceParams = location
          ? { ...commonParams, size: 10 }
          : { size: 10, sortBy: "reviewCount", direction: "desc" };

        console.log("[API Fetch] Product Params:", productParams);
        console.log("[API Fetch] Service Params:", serviceParams);

        const [productsResponse, servicesResponse] = await Promise.all([
          apiGetAllProducts(productParams),
          apiGetAllServices(serviceParams),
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

        setFeaturedProducts(mappedProducts);
        setNearbyServices(mappedServices.slice(0, 5));

        const newCarouselItems = [
          ...mappedProducts.slice(0, 3),
          ...mappedServices.slice(0, 2),
        ].sort(() => 0.5 - Math.random());
        setCarouselItems(newCarouselItems);
      } catch (e) {
        console.error("[API Fetch] Error fetching home data:", e);
        setError(e.message || "Failed to load data.");
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [location]
  );

  useEffect(() => {
    fetchHomeData();
  }, [fetchHomeData]);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchHomeData(true);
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
            isCarouselLoading={isLoading}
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
