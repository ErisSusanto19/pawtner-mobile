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
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import TopBar from "../../components/TopBar/TopBar";
import CartIconWithBadge from "../../components/TopBar/CartIconWithBadge";
import EmergencyContactsModal from "../../components/modals/EmergencyCallModal";
import { useCart } from "../../context/CartContext";
import { colors } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";
import { apiGetAllProducts, apiGetAllServices } from "../../services/api";
import { formatRupiah } from "../../utils/formatters";
import { mapDataToView } from "../../utils/mappers";

const { width } = Dimensions.get("window");
const CONTENT_WIDTH = width - 40;

const Carousel = ({ navigation, items }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef(null);

  useEffect(() => {
    if (items.length === 0) return;
    const interval = setInterval(() => {
      const nextIndex = (activeIndex + 1) % items.length;
      flatListRef.current?.scrollToIndex({ animated: true, index: nextIndex });
    }, 4000);
    return () => clearInterval(interval);
  }, [activeIndex, items.length]);

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index);
    }
  }).current;

  const handlePress = (item) => {
    if (item.type === "product") {
      navigation.navigate("ProductDetailScreen", { product: item });
    } else if (item.type === "service") {
      navigation.navigate("ServiceDetailScreen", { service: item });
    }
  };

  if (items.length === 0) {
    return (
      <View
        style={[styles.carouselImage, { backgroundColor: colors.placeholder }]}
      >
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
            {item.imageUrl ? (
              <Image
                source={{ uri: item.imageUrl }}
                style={styles.carouselItemImage}
              />
            ) : (
              <View
                style={[
                  styles.carouselIconContainer,
                  { backgroundColor: item.bgColor },
                ]}
              >
                <Ionicons name={item.icon} size={80} color={colors.iconBrown} />
              </View>
            )}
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
};

const ServiceCard = ({ item, onPress }) => (
  <TouchableOpacity style={styles.nearbyServiceCard} onPress={onPress}>
    <View style={styles.serviceImageContainer}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.serviceImage} />
      ) : (
        <View
          style={[
            styles.serviceIconPlaceholder,
            { backgroundColor: item.bgColor },
          ]}
        >
          <Ionicons name={item.icon} size={40} color={colors.iconBrown} />
        </View>
      )}
    </View>
    <Text style={styles.serviceName} numberOfLines={2}>
      {item.name}
    </Text>
  </TouchableOpacity>
);

const ProductCard = ({ item, onPress }) => (
  <TouchableOpacity style={styles.productCardContainer} onPress={onPress}>
    <View style={styles.cardImageContainer}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
      ) : (
        <View
          style={[
            styles.productIconPlaceholder,
            { backgroundColor: item.bgColor },
          ]}
        >
          <Ionicons name={item.icon} size={50} color={colors.iconBrown} />
        </View>
      )}
    </View>
    <Text style={styles.productCardTitle} numberOfLines={1}>
      {item.name}
    </Text>
    <Text style={styles.productCardPrice}>{formatRupiah(item.price)}</Text>
  </TouchableOpacity>
);

const HomeScreenHeader = ({
  onFindNowPress,
  navigation,
  userName,
  services,
  carouselItems,
}) => (
  <>
    <View style={styles.greetingContainer}>
      <Text style={styles.greetingHeader}>Hello, {userName || "Guest"}</Text>
      <Text style={styles.greetingSubheader}>
        Your pet's day just got better.
      </Text>
    </View>
    <Carousel navigation={navigation} items={carouselItems} />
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
        data={services}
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
        ListEmptyComponent={
          <Text style={styles.emptyListText}>No services found nearby.</Text>
        }
      />
    </View>
    <Text style={styles.sectionHeader}>Featured Products</Text>
  </>
);

export default function HomeScreen({ navigation }) {
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [carouselItems, setCarouselItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isEmergencyModalVisible, setEmergencyModalVisible] = useState(false);
  const { cartItemCount } = useCart();
  const { user } = useAuth();

  const fetchHomeData = useCallback(async () => {
    try {
      setError(null);
      if (!isRefreshing) setIsLoading(true);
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
      setProducts(mappedProducts);
      setServices(mappedServices);
      setCarouselItems([...mappedProducts, ...mappedServices].slice(0, 3));
    } catch (e) {
      setError(e.message || "Failed to load data.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isRefreshing]);

  useEffect(() => {
    fetchHomeData();
  }, []);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchHomeData();
  };

  const handleNotificationPress = () =>
    navigation.navigate("NotificationScreen");
  const handleCartPress = () => navigation.navigate("Cart");
  const handleOpenEmergencyModal = () => setEmergencyModalVisible(true);
  const handleCloseEmergencyModal = () => setEmergencyModalVisible(false);

  if (isLoading && !isRefreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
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
        data={products}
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
            services={services}
            carouselItems={carouselItems}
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
    paddingTop: 30,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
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
    justifyContent: "center",
    alignItems: "center",
  },
  carouselItemImage: {
    width: "100%",
    height: "100%",
  },
  carouselIconContainer: {
    width: "100%",
    height: "100%",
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
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  serviceImageContainer: {
    width: "100%",
    height: 100,
    borderTopLeftRadius: 11,
    borderTopRightRadius: 11,
    overflow: "hidden",
  },
  serviceImage: {
    width: "100%",
    height: "100%",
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
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  cardImageContainer: {
    width: "100%",
    height: 120,
    borderTopLeftRadius: 11,
    borderTopRightRadius: 11,
    overflow: "hidden",
    backgroundColor: colors.placeholder,
    justifyContent: "center",
    alignItems: "center",
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  productIconPlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  productCardTitle: {
    fontFamily: "Nunito_700Bold",
    fontSize: 15,
    color: colors.textPrimary,
    paddingHorizontal: 10,
    paddingTop: 8,
  },
  productCardPrice: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
    paddingHorizontal: 10,
    paddingBottom: 8,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  emptyListText: {
    textAlign: "center",
    fontFamily: "Nunito_400Regular",
    color: colors.textSecondary,
    marginTop: 20,
    fontStyle: "italic",
  },
});
