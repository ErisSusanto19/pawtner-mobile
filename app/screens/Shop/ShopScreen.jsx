import React, { useState, useCallback, useEffect, memo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  ActivityIndicator,
  Image as RNImage,
} from "react-native";
import TopBar from "../../components/TopBar/TopBar";
import CartIconWithBadge from "../../components/TopBar/CartIconWithBadge";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useCart } from "../../context/CartContext";
import { colors } from "../../constants/colors";
import SegmentedControl from "../../components/SegmentedControl/SegmentedControl";
import SortModal from "../../components/modals/SortModal";
import ActionModal from "../../components/modals/ActionModal";
import { apiGetAllProducts, apiGetAllServices } from "../../services/api";
import { formatRupiah } from "../../utils/formatters";
import { mapDataToView } from "../../utils/mappers";
import DynamicImage from "../../components/DynamicImage";
import { useUserLocation } from "../../context/LocationContext";

const PAGE_SIZE = 10;

const sortOptions = {
  distance_asc: { label: "Recommended (Nearest)" },
  rating_desc: { label: "Rating (High to Low)" },
  name_asc: { label: "Name (A-Z)" },
  name_desc: { label: "Name (Z-A)" },
  price_asc: { label: "Price (Low to High)" },
  price_desc: { label: "Price (High to Low)" },
};

const ProductCard = memo(({ item, onPress }) => (
  <TouchableOpacity style={styles.cardContainer} onPress={() => onPress(item)}>
    <DynamicImage
      imageUrl={item.imageUrl}
      fallbackIcon={item.icon}
      style={styles.cardImageContainer}
      placeholderColor={item.bgColor}
      iconSize={60}
    />
    <View style={styles.cardInfoContainer}>
      <Text style={styles.cardTitle} numberOfLines={2} ellipsizeMode="tail">
        {item.name}
      </Text>
      <Text style={styles.cardPrice}>{formatRupiah(item.price)}</Text>
    </View>
  </TouchableOpacity>
));

const ShopScreen = ({ navigation, route }) => {
  const [activeFilter, setActiveFilter] = useState(
    route.params?.initialTab || "All"
  );
  const [searchQuery, setSearchQuery] = useState(
    route.params?.preFilledSearch || ""
  );
  const { cartItemCount } = useCart();
  const { location } = useUserLocation();
  const [isSortModalVisible, setSortModalVisible] = useState(false);
  const [sortOption, setSortOption] = useState("distance_asc");

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [error, setError] = useState(null);
  const [isErrorModalVisible, setErrorModalVisible] = useState(false);

  const fetchData = useCallback(
    async (currentPage, isRefresh = false) => {
      if (isLoadingMore && !isRefresh) return;

      if (isRefresh) setIsRefreshing(true);
      else if (currentPage === 0) setIsLoading(true);
      else setIsLoadingMore(true);

      setError(null);

      let sortByField = sortOption.split("_")[0];
      const direction = sortOption.split("_")[1];
      if (sortByField === "price" && activeFilter === "Services")
        sortByField = "basePrice";

      const params = { page: currentPage, size: PAGE_SIZE };
      if (sortByField !== "distance") {
        params.sortBy = sortByField;
        params.direction = direction;
      }
      if (location) {
        params.userLat = location.coords.latitude;
        params.userLon = location.coords.longitude;
      }
      if (searchQuery) params.name = searchQuery;

      try {
        let productsResponse = { content: [], last: true };
        let servicesResponse = { content: [], last: true };

        if (activeFilter === "All" || activeFilter === "Products") {
          const productParams = { ...params };
          if (productParams.sortBy === "basePrice")
            productParams.sortBy = "price";
          productsResponse = await apiGetAllProducts(productParams);
        }
        if (activeFilter === "All" || activeFilter === "Services") {
          const serviceParams = { ...params };
          if (serviceParams.sortBy === "price")
            serviceParams.sortBy = "basePrice";
          servicesResponse = await apiGetAllServices(serviceParams);
        }

        const newProducts = (productsResponse.content || []).map(mapDataToView);
        const newServices = (servicesResponse.content || []).map(mapDataToView);
        const combinedNewItems = Array.from(
          new Map(
            [...newProducts, ...newServices].map((item) => [item.id, item])
          ).values()
        );

        const receivedItemCount = combinedNewItems.length;
        const newHasMore = receivedItemCount >= PAGE_SIZE;
        setHasMore(newHasMore);

        setItems((prevItems) =>
          currentPage === 0
            ? combinedNewItems
            : [...prevItems, ...combinedNewItems]
        );
        setPage(currentPage);
      } catch (e) {
        setError(e.message || "Failed to fetch data. Please try again.");
        setErrorModalVisible(true);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
        setIsRefreshing(false);
      }
    },
    [activeFilter, sortOption, location, searchQuery, isLoadingMore]
  );

  useEffect(() => {
    setItems([]);
    setPage(0);
    setHasMore(true);
    fetchData(0);
  }, [activeFilter, sortOption, searchQuery]);

  const handleRefresh = useCallback(() => {
    setPage(0);
    setHasMore(true);
    fetchData(0, true);
  }, [fetchData]);

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore) {
      fetchData(page + 1);
    }
  };

  const handleProductPress = useCallback(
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

  const renderItem = useCallback(
    ({ item }) => <ProductCard item={item} onPress={handleProductPress} />,
    [handleProductPress]
  );
  const keyExtractor = useCallback((item) => item.id.toString(), []);

  const renderFooter = () => {
    if (isLoadingMore) {
      return (
        <View style={styles.footerLoader}>
          <ActivityIndicator animating size="large" color={colors.accent} />
        </View>
      );
    }
    if (!hasMore && items.length > 0) {
      return (
        <View style={styles.footerMessageContainer}>
          <Text style={styles.footerText}>
            You've reached the end of the list!
          </Text>
        </View>
      );
    }
    return null;
  };

  const renderContent = () => {
    if (isLoading && !isRefreshing) {
      return (
        <ActivityIndicator
          style={styles.loader}
          size="large"
          color={colors.accent}
        />
      );
    }
    return (
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContentContainer}
        ListEmptyComponent={
          !isLoading && (
            <Text style={styles.emptyListText}>No items found.</Text>
          )
        }
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[colors.accent]}
            tintColor={colors.accent}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <TopBar
        leftComponent={
          <RNImage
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
      <View style={styles.headerContentContainer}>
        <View style={styles.greetingContainer}>
          <Text style={styles.greetingHeader}>Treats for your Buddy!</Text>
        </View>
        <View style={styles.searchBarContainer}>
          <Ionicons
            name="search-outline"
            size={20}
            color={colors.textSecondary}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="dry foods, toys, obedience, grooming, etc..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <View style={styles.filterRow}>
          <View style={styles.segmentedControlContainer}>
            <SegmentedControl
              segments={["All", "Products", "Services"]}
              onFilterChange={setActiveFilter}
            />
          </View>
          <TouchableOpacity
            style={styles.sortButton}
            onPress={() => setSortModalVisible(true)}
          >
            <Ionicons
              name="swap-vertical-outline"
              size={18}
              color={colors.textSecondary}
            />
            <Text style={styles.sortButtonText}>Sort</Text>
          </TouchableOpacity>
        </View>
      </View>
      {renderContent()}
      <SortModal
        isVisible={isSortModalVisible}
        onClose={() => setSortModalVisible(false)}
        onSelectSort={(option) => {
          setSortOption(option);
          setSortModalVisible(false);
        }}
        currentSortOption={sortOption}
        sortOptions={sortOptions}
      />
      <ActionModal
        isVisible={isErrorModalVisible}
        onClose={() => setErrorModalVisible(false)}
        title="Connection Error"
        message={error || "An unexpected error occurred."}
        buttons={[
          {
            text: "Close",
            style: "secondary",
            onPress: () => setErrorModalVisible(false),
          },
          {
            text: "Try Again",
            style: "primary",
            color: colors.alertPositive,
            onPress: () => {
              setErrorModalVisible(false);
              handleRefresh();
            },
          },
        ]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.appBackground, paddingTop: 30 },
  headerContentContainer: {
    paddingHorizontal: 20,
    backgroundColor: colors.appBackground,
    paddingBottom: 10,
  },
  logo: { width: 127, height: 36, resizeMode: "contain" },
  navIcons: { flexDirection: "row", alignItems: "center", gap: 15 },
  greetingContainer: { marginTop: 10, marginBottom: 5 },
  greetingHeader: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textPrimary,
    letterSpacing: 0,
  },
  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderColor: colors.inputBorder,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 15,
    marginBottom: 5,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    color: colors.textPrimary,
    marginLeft: 10,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
    marginBottom: 5,
  },
  segmentedControlContainer: { flex: 1 },
  sortButton: {
    flexDirection: "row",
    backgroundColor: colors.buttonSecondaryBg,
    paddingHorizontal: 15,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  sortButtonText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 15,
    color: colors.textSecondary,
  },
  listContentContainer: { paddingHorizontal: 12, paddingTop: 10, flexGrow: 1 },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  cardContainer: {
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
    marginTop: 20,
    fontStyle: "italic",
  },
  footerLoader: { paddingVertical: 20 },
  footerMessageContainer: { paddingVertical: 20, alignItems: "center" },
  footerText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.textSecondary,
  },
});

export default ShopScreen;
