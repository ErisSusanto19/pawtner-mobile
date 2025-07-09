import React, { useState, useCallback, useMemo, useEffect } from "react";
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

const sortOptions = {
  distance_asc: { label: "Recommended (Nearest)" },
  rating_desc: { label: "Rating (High to Low)" },
  name_asc: { label: "Name (A-Z)" },
  name_desc: { label: "Name (Z-A)" },
  price_asc: { label: "Price (Low to High)" },
  price_desc: { label: "Price (High to Low)" },
};

const ProductCard = React.memo(({ item, onPress }) => (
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

const ShopScreen = ({ navigation }) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const { cartItemCount } = useCart();
  const [isSortModalVisible, setSortModalVisible] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [sortOption, setSortOption] = useState("distance_asc");
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [displayedData, setDisplayedData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [isErrorModalVisible, setErrorModalVisible] = useState(false);

  const fetchData = useCallback(async () => {
    if (!isRefreshing) setIsLoading(true);
    setError(null);
    setErrorModalVisible(false);
    try {
      const [productsResponse, servicesResponse] = await Promise.all([
        apiGetAllProducts(),
        apiGetAllServices(),
      ]);
      setProducts((productsResponse.content || []).map(mapDataToView));
      setServices((servicesResponse.content || []).map(mapDataToView));
    } catch (e) {
      setError(e.message || "Failed to fetch data. Please try again.");
      setErrorModalVisible(true);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isRefreshing]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    let data = [];
    if (activeFilter === "Products") data = products;
    else if (activeFilter === "Services") data = services;
    else data = [...products, ...services];
    if (searchQuery) {
      data = data.filter((item) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    const sortedData = [...data].sort((a, b) => {
      switch (sortOption) {
        case "name_asc":
          return a.name.localeCompare(b.name);
        case "name_desc":
          return b.name.localeCompare(a.name);
        case "price_asc":
          return (a.price || 0) - (b.price || 0);
        case "price_desc":
          return (b.price || 0) - (a.price || 0);
        case "rating_desc":
          return (b.rating || 0) - (a.rating || 0);
        case "distance_asc":
        default:
          return (a.distance || 0) - (b.distance || 0);
      }
    });
    setDisplayedData(sortedData);
  }, [activeFilter, searchQuery, sortOption, products, services]);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchData();
  }, [fetchData]);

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

  const renderItem = useCallback(
    ({ item }) => <ProductCard item={item} onPress={handleProductPress} />,
    [handleProductPress]
  );

  const keyExtractor = useCallback((item) => item.id.toString(), []);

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
        data={displayedData}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContentContainer}
        ListEmptyComponent={
          <Text style={styles.emptyListText}>
            No items found for this filter.
          </Text>
        }
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[colors.accent]}
            tintColor={colors.accent}
          />
        }
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={11}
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
              fetchData();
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
  fallbackContainer: { justifyContent: "center", alignItems: "center" },
});

export default ShopScreen;
