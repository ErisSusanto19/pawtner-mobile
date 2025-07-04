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
import EmergencyContactsModal from "../../components/modals/EmergencyCallModals";
import { useCart } from "../../context/CartContext";
import { colors } from "../../constants/colors";

const { width } = Dimensions.get("window");
const CONTENT_WIDTH = width - 40; // 20 padding on each side

// --- DUMMY DATA ---
const nearbyServicesData = [
  {
    id: "s1",
    type: "service",
    name: "Full Grooming",
    price: 80.0,
    image: require("../../../assets/full-grooming.png"),
    description: "A full-body grooming session to make your pet shine.",
    rating: 4.8,
    ratingCount: 512,
    commentCount: 12,
  },
  {
    id: "s2",
    type: "service",
    name: "Bath & Brush",
    price: 50.0,
    image: require("../../../assets/bath-brush.png"),
    description: "A refreshing bath and brush for a clean and happy pet.",
    rating: 4.9,
    ratingCount: 630,
    commentCount: 18,
  },
  {
    id: "s3",
    type: "service",
    name: "Nail Clipping",
    price: 25.0,
    image: require("../../../assets/nail-clipping.png"),
    description: "Safe and professional nail clipping service.",
    rating: 4.7,
    ratingCount: 450,
    commentCount: 9,
  },
];

const featuredProductsData = [
  {
    id: "p1",
    type: "product",
    name: "Premium Dog Food",
    price: 29.99,
    image: require("../../../assets/premium-dog-food.png"),
    description: "High-quality, nutrient-rich dog food for all breeds.",
    rating: 4.9,
    ratingCount: 600,
    commentCount: 8,
  },
  {
    id: "p2",
    type: "product",
    name: "Food Puppy",
    price: 14.99,
    image: require("../../../assets/food-puppy.png"),
    description: "Specially formulated food for growing puppies.",
    rating: 4.8,
    ratingCount: 320,
    commentCount: 5,
  },
  {
    id: "p7",
    type: "product",
    name: "Whiskas",
    price: 29.99,
    image: require("../../../assets/whiskas.png"),
    description: "Delicious and nutritious cat food your pet will love.",
    rating: 4.9,
    ratingCount: 850,
    commentCount: 22,
  },
  {
    id: "p8",
    type: "product",
    name: "Whiskas",
    price: 14.99,
    image: require("../../../assets/whiskas.png"),
    description: "A smaller pack of our popular cat food.",
    rating: 4.9,
    ratingCount: 410,
    commentCount: 11,
  },
];

// Combine all items for easy lookup from the carousel
const allItems = [...featuredProductsData, ...nearbyServicesData];

const carouselData = [
  {
    id: "1",
    image: require("../../../assets/premium-dog-food.png"),
    type: "product",
    targetId: "p1",
  },
  {
    id: "2",
    image: require("../../../assets/bath-brush.png"),
    type: "service",
    targetId: "s2",
  },
  {
    id: "3",
    image: require("../../../assets/whiskas.png"),
    type: "product",
    targetId: "p7",
  },
];

// --- COMPONENTS ---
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
          >
            <Image source={item.image} style={styles.carouselImage} />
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
    <Image source={item.image} style={styles.serviceImage} />
    <Text style={styles.serviceName}>{item.name}</Text>
  </TouchableOpacity>
);

const ProductCard = ({ item, onPress }) => (
  <TouchableOpacity style={styles.productCardContainer} onPress={onPress}>
    <Image source={item.image} style={styles.productCardImage} />
    <Text style={styles.productCardTitle} numberOfLines={1}>
      {item.name}
    </Text>
    <Text style={styles.productCardPrice}>${item.price.toFixed(2)}</Text>
  </TouchableOpacity>
);

const HomeScreenHeader = ({ onFindNowPress, navigation }) => (
  <>
    <View style={styles.greetingContainer}>
      <Text style={styles.greetingHeader}>Hello, Olivia!</Text>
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
  },
  carouselImage: {
    width: CONTENT_WIDTH,
    height: 180,
    borderRadius: 12,
    resizeMode: "cover",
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
    backgroundColor: "rgba(255, 255, 255, 0.5)",
    marginHorizontal: 4,
  },
  dotActive: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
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
    color: "#FFFFFF",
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
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },
  serviceImage: {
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
    width: (CONTENT_WIDTH - 15) / 2, // (screen_width - padding - gap) / 2
    marginBottom: 15,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 10,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  productCardImage: {
    width: "100%",
    height: 120,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: colors.placeholder,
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
