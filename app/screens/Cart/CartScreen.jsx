import React, { useMemo, useCallback, useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  SectionList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../../context/CartContext";
import TopBar, { headerTitleStyle } from "../../components/TopBar/TopBar";
import { colors } from "../../constants/colors";
import { formatRupiah } from "../../utils/formatters";
import DynamicImage from "../../components/DynamicImage";
import ActionModal from "../../components/modals/ActionModal";
import { apiGetProductById } from "../../services/api";
import { mapDataToView } from "../../utils/mappers";

const ShopHeader = ({ businessName }) => {
  return <Text style={styles.shopName}>{businessName || "Unknown Shop"}</Text>;
};

const CartScreen = ({ navigation }) => {
  const {
    cart,
    adjustQuantity,
    toggleCheckbox,
    handleDeleteAll: clearCart,
    isLoading,
    fetchCart,
  } = useCart();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [enrichedItemsMap, setEnrichedItemsMap] = useState(new Map());

  const [modalConfig, setModalConfig] = useState({
    isVisible: false,
    title: "",
    message: "",
    buttons: [],
  });

  const rawCartItems = cart?.items || [];
  const productIdsKey = useMemo(() => {
    return rawCartItems
      .map((item) => item.productId)
      .sort()
      .join(",");
  }, [rawCartItems]);

  useEffect(() => {
    const enrichItems = async () => {
      if (!productIdsKey) {
        setEnrichedItemsMap(new Map());
        return;
      }

      const detailsToFetch = rawCartItems.filter(
        (item) => !enrichedItemsMap.has(item.productId)
      );
      if (detailsToFetch.length === 0) return;

      const promises = detailsToFetch.map((item) =>
        apiGetProductById(item.productId).catch((e) => {
          console.error(
            `Failed to fetch details for product ${item.productId}`,
            e
          );
          return null;
        })
      );

      const results = await Promise.all(promises);
      const newDetails = new Map(enrichedItemsMap);

      results.forEach((productData) => {
        if (productData) {
          const mappedData = mapDataToView(productData);
          newDetails.set(mappedData.id, mappedData);
        }
      });
      setEnrichedItemsMap(newDetails);
    };

    enrichItems();
  }, [productIdsKey]);

  const groupedCart = useMemo(() => {
    if (!cart || rawCartItems.length === 0) return [];

    const enrichedCartItems = rawCartItems.map((item) => {
      const details = enrichedItemsMap.get(item.productId);
      return {
        ...item,
        imageUrl: details?.imageUrl || null,
        icon: details?.icon || "cube-outline",
      };
    });

    return [
      {
        title: cart.businessName,
        businessId: cart.businessId,
        data: enrichedCartItems,
      },
    ];
  }, [cart, rawCartItems, enrichedItemsMap]);

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchCart();
    setIsRefreshing(false);
  }, [fetchCart]);

  // ==========================================================
  // ## FUNGSI INI TELAH DIPERBAIKI ##
  // ==========================================================
  const handleCheckoutForShop = () => {
    // 1. Ambil item mentah yang dicentang
    const rawCheckedItems = rawCartItems.filter((item) => item.checked);
  
    // 2. Cek apakah ada item yang dipilih
    if (rawCheckedItems.length === 0) {
      Alert.alert("Please select items to checkout.");
      return;
    }
  
    // 3. Perkaya item-item tersebut dengan data dari enrichedItemsMap
    const enrichedCheckedItems = rawCheckedItems.map(item => {
      const details = enrichedItemsMap.get(item.productId);
      return {
        ...item,
        imageUrl: details?.imageUrl || null,
      };
    });
  
    // 4. Hitung subtotal dari item yang sudah diperkaya
    const subtotal = enrichedCheckedItems.reduce(
      (acc, item) => acc + item.productPrice * item.quantity,
      0
    );
    const baseShipping = 12000;
  
    // 5. Kirim data yang SUDAH LENGKAP ke halaman Checkout
    navigation.navigate("Checkout", {
      items: enrichedCheckedItems, // Data ini sekarang DIJAMIN sudah ada imageUrl
      subtotal: subtotal,
      shipping: baseShipping,
    });
  };

  const handleNavigateToDetail = (item) => {
    const productForNav = enrichedItemsMap.get(item.productId);
    if (productForNav) {
      navigation.navigate("ProductDetailScreen", { product: productForNav });
    } else {
      Alert.alert("Loading details...", "Please wait a moment and try again.");
    }
  };

  const handleDeleteAll = () => {
    setModalConfig({
      isVisible: true,
      title: "Clear Cart",
      message: "Are you sure you want to remove all items from your cart?",
      buttons: [
        {
          text: "Cancel",
          style: "secondary",
          onPress: () => setModalConfig({ isVisible: false }),
        },
        {
          text: "Clear All",
          style: "primary",
          color: colors.alertNegative,
          onPress: () => {
            clearCart();
            setModalConfig({ isVisible: false });
          },
        },
      ],
    });
  };

  const handleQuantityDecrease = (item) => {
    if (item.quantity > 1) {
      adjustQuantity(item.id, -1);
    } else {
      setModalConfig({
        isVisible: true,
        title: "Remove Item",
        message: `Are you sure you want to remove ${item.productName} from your cart?`,
        buttons: [
          {
            text: "Cancel",
            style: "secondary",
            onPress: () => setModalConfig({ isVisible: false }),
          },
          {
            text: "Remove",
            style: "primary",
            color: colors.alertNegative,
            onPress: () => {
              adjustQuantity(item.id, -1);
              setModalConfig({ isVisible: false });
            },
          },
        ],
      });
    }
  };

  const CartItem = ({ item }) => (
    <TouchableOpacity
      style={styles.itemContainer}
      onPress={() => handleNavigateToDetail(item)}
      activeOpacity={0.7}
    >
      <TouchableOpacity
        style={[styles.checkbox, item.checked && styles.checkedCheckbox]}
        onPress={(e) => {
          e.stopPropagation();
          toggleCheckbox(item.id);
        }}
      >
        {item.checked && <Ionicons name="checkmark" size={18} color="#fff" />}
      </TouchableOpacity>

      <DynamicImage
        imageUrl={item.imageUrl}
        fallbackIcon={item.icon || "cube-outline"}
        style={styles.itemImage}
        iconSize={40}
      />
      <View style={styles.itemInfo}>
        <Text style={styles.itemName} numberOfLines={2}>
          {item.productName}
        </Text>
        <Text style={styles.itemPrice}>{formatRupiah(item.productPrice)}</Text>
      </View>

      <View style={styles.quantityContainer}>
        <TouchableOpacity
          style={[
            styles.quantityButton,
            { backgroundColor: colors.alertNegative },
          ]}
          onPress={(e) => {
            e.stopPropagation();
            handleQuantityDecrease(item);
          }}
        >
          <Ionicons name="remove" size={16} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.quantityText}>{item.quantity}</Text>
        <TouchableOpacity
          style={[
            styles.quantityButton,
            { backgroundColor: colors.alertPositive },
          ]}
          onPress={(e) => {
            e.stopPropagation();
            adjustQuantity(item.id, 1);
          }}
        >
          <Ionicons name="add" size={16} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const EmptyCartView = () => (
    <ScrollView
      contentContainerStyle={styles.emptyContainer}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={onRefresh}
          colors={[colors.accent]}
          tintColor={colors.accent}
        />
      }
    >
      <Ionicons name="cart-outline" size={80} color={colors.textSecondary} />
      <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
      <Text style={styles.emptySubtitle}>
        Looks like you haven't added anything yet.
      </Text>
      <TouchableOpacity
        style={styles.browseButton}
        onPress={() => navigation.navigate("Main", { screen: "Shop" })}
      >
        <Text style={styles.browseButtonText}>Browse Products</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  if (isLoading && !isRefreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <TopBar
          leftComponent={
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons
                name="arrow-back"
                size={24}
                color={colors.textPrimary}
              />
            </TouchableOpacity>
          }
          centerComponent={<Text style={headerTitleStyle}>Cart</Text>}
          rightComponent={<View style={{ width: 40 }} />}
        />
        <ActivityIndicator
          style={{ flex: 1 }}
          size="large"
          color={colors.accent}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <TopBar
        leftComponent={
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        }
        centerComponent={<Text style={headerTitleStyle}>Cart</Text>}
        rightComponent={
          rawCartItems.length > 0 ? (
            <TouchableOpacity onPress={handleDeleteAll}>
              <Ionicons
                name="trash-outline"
                size={24}
                color={colors.iconBrown}
              />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 40 }} />
          )
        }
      />
      {rawCartItems.length > 0 ? (
        <SectionList
          sections={groupedCart}
          keyExtractor={(item, index) => item.id.toString() + index}
          renderItem={({ item }) => <CartItem item={item} />}
          renderSectionHeader={({ section }) => (
            <ShopHeader businessName={section.title} />
          )}
          renderSectionFooter={({ section }) => {
            const sectionSubtotal = section.data
              .filter((item) => item.checked)
              .reduce((acc, item) => acc + item.productPrice * item.quantity, 0); // Corrected subtotal calculation
            const isSectionCheckoutDisabled = sectionSubtotal === 0;
            return (
              <View style={styles.sectionFooter}>
                <View style={styles.subtotalRow}>
                  <Text style={styles.subtotalLabel}>Subtotal</Text>
                  <Text style={styles.subtotalValue}>
                    {formatRupiah(sectionSubtotal)}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.checkoutButton,
                    isSectionCheckoutDisabled && styles.disabledCheckoutButton,
                  ]}
                  disabled={isSectionCheckoutDisabled}
                  onPress={handleCheckoutForShop}
                >
                  <Text style={styles.checkoutButtonText}>Checkout</Text>
                </TouchableOpacity>
              </View>
            );
          }}
          contentContainerStyle={styles.scrollContainer}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              colors={[colors.accent]}
              tintColor={colors.accent}
            />
          }
        />
      ) : (
        <EmptyCartView />
      )}
      <ActionModal
        isVisible={modalConfig.isVisible}
        onClose={() => setModalConfig({ ...modalConfig, isVisible: false })}
        title={modalConfig.title}
        message={modalConfig.message}
        buttons={modalConfig.buttons}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.appBackground },
  backButton: {
    backgroundColor: colors.inputBackground,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContainer: { paddingHorizontal: 20, paddingBottom: 40, flexGrow: 1 },
  shopName: {
    fontFamily: "Besley_700Bold",
    fontSize: 20,
    color: colors.textBrown,
    marginTop: 20,
    marginBottom: 15,
  },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.accent,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  checkedCheckbox: { backgroundColor: colors.accent },
  itemImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: colors.placeholder,
  },
  itemInfo: {
    flex: 1,
    justifyContent: "center",
  },
  itemName: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  itemPrice: {
    fontFamily: "Nunito_700Bold",
    fontSize: 14,
    color: colors.accent,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
  },
  quantityButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
    marginHorizontal: 12,
    minWidth: 20,
    textAlign: "center",
  },
  sectionFooter: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  subtotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  subtotalLabel: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  subtotalValue: {
    fontFamily: "Nunito_700Bold",
    fontSize: 18,
    color: colors.textBrown,
  },
  checkoutButton: {
    backgroundColor: colors.accent,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  disabledCheckoutButton: { backgroundColor: colors.buttonSecondaryBg },
  checkoutButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: "white",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontFamily: "Besley_700Bold",
    fontSize: 24,
    color: colors.textBrown,
    textAlign: "center",
    marginBottom: 10,
    marginTop: 16,
  },
  emptySubtitle: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: 30,
  },
  browseButton: {
    backgroundColor: colors.accent,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
  },
  browseButtonText: {
    fontFamily: "Nunito_700Bold",
    color: "white",
    fontSize: 16,
  },
});

export default CartScreen;