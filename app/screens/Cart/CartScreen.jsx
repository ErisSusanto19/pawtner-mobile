import React, { useMemo, useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  SectionList,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../../context/CartContext";
import TopBar, { headerTitleStyle } from "../../components/TopBar/TopBar";
import { colors } from "../../constants/colors";
import { formatRupiah } from "../../utils/formatters";
import DynamicImage from "../../components/DynamicImage";
import { apiGetBusinessById } from "../../services/api";

const ShopHeader = ({ businessId, defaultName }) => {
  const [name, setName] = useState(defaultName || "Loading...");
  useEffect(() => {
    if (!defaultName && businessId) {
      apiGetBusinessById(businessId).then((business) => {
        if (business && business.businessName) {
          setName(business.businessName);
        } else {
          setName("Unknown Shop");
        }
      });
    }
  }, [businessId, defaultName]);
  return <Text style={styles.shopName}>{name}</Text>;
};

const CartScreen = ({ navigation }) => {
  const { cartItems, handleQuantityChange, toggleCheckbox, handleDeleteAll } =
    useCart();

  const groupedCart = useMemo(() => {
    if (!cartItems) return [];
    const groups = cartItems.reduce((acc, item) => {
      const { businessId, businessName } = item;
      if (!acc[businessId]) {
        acc[businessId] = {
          title: businessName,
          businessId: businessId,
          data: [],
        };
      }
      acc[businessId].data.push(item);
      return acc;
    }, {});
    return Object.values(groups);
  }, [cartItems]);

  const handleCheckoutForShop = (section) => {
    const checkedItems = section.data.filter((item) => item.checked);
    if (checkedItems.length === 0) {
      alert(
        `Please select items from ${section.title || "this shop"} to checkout.`
      );
      return;
    }
    const subtotal = checkedItems.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );
    const baseShipping = 12000;
    navigation.navigate("Checkout", {
      items: checkedItems,
      subtotal: subtotal,
      shipping: baseShipping,
    });
  };

  const handleNavigateToDetail = useCallback(
    (item) => {
      if (item.type === "product") {
        navigation.navigate("ProductDetailScreen", { product: item });
      } else if (item.type === "service") {
        navigation.navigate("ServiceDetailScreen", { service: item });
      }
    },
    [navigation]
  );

  const CartItem = ({ item }) => (
    <View style={styles.itemContainer}>
      <TouchableOpacity
        style={[styles.checkbox, item.checked && styles.checkedCheckbox]}
        onPress={() => toggleCheckbox(item.id)}
      >
        {item.checked && <Ionicons name="checkmark" size={18} color="#fff" />}
      </TouchableOpacity>

      {/* THIS IS THE FIX: The TouchableOpacity now wraps the item content */}
      <TouchableOpacity
        style={styles.clickableArea}
        onPress={() => handleNavigateToDetail(item)}
      >
        <DynamicImage
          imageUrl={item.imageUrl}
          fallbackIcon={item.icon}
          style={styles.itemImageContainer}
          placeholderColor={item.bgColor || colors.placeholder}
          iconSize={40}
        />
        <View style={styles.itemInfo}>
          <Text style={styles.itemName} numberOfLines={2}>
            {item.name}
            {item.size && ` - ${item.size}`}
          </Text>
          {item.checked && (
            <Text style={styles.itemTotalPrice}>
              {formatRupiah(item.price * item.quantity)}
            </Text>
          )}
          <Text style={styles.itemSinglePrice}>{formatRupiah(item.price)}</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.quantityContainer}>
        <TouchableOpacity
          style={styles.quantityButton}
          onPress={() => handleQuantityChange(item.id, -1)}
        >
          <Text style={styles.quantityButtonText}>-</Text>
        </TouchableOpacity>
        <Text style={styles.quantityText}>{item.quantity}</Text>
        <TouchableOpacity
          style={[styles.quantityButton, styles.plusButton]}
          onPress={() => handleQuantityChange(item.id, 1)}
        >
          <Text style={styles.quantityButtonText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const EmptyCartView = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
      <Text style={styles.emptySubtitle}>
        Looks like you haven't added anything yet. Go ahead and explore our
        products!
      </Text>
      <TouchableOpacity
        style={styles.browseButton}
        onPress={() => navigation.navigate("Main", { screen: "Shop" })}
      >
        <Text style={styles.browseButtonText}>Browse</Text>
      </TouchableOpacity>
    </View>
  );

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
          cartItems.length > 0 ? (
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
      {cartItems.length > 0 ? (
        <SectionList
          sections={groupedCart}
          keyExtractor={(item, index) => item.id + index}
          renderItem={({ item }) => <CartItem item={item} />}
          renderSectionHeader={({ section }) => (
            <ShopHeader
              businessId={section.businessId}
              defaultName={section.title}
            />
          )}
          renderSectionFooter={({ section }) => {
            const sectionSubtotal = section.data
              .filter((item) => item.checked)
              .reduce((acc, item) => acc + item.price * item.quantity, 0);
            const isSectionCheckoutDisabled = sectionSubtotal === 0;
            return (
              <View style={styles.sectionFooter}>
                <View style={styles.subtotalRow}>
                  <Text style={styles.subtotalLabel}>
                    Subtotal for this shop
                  </Text>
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
                  onPress={() => handleCheckoutForShop(section)}
                >
                  <Text style={styles.checkoutButtonText}>
                    Checkout This Shop
                  </Text>
                </TouchableOpacity>
              </View>
            );
          }}
          contentContainerStyle={styles.scrollContainer}
          ItemSeparatorComponent={() => <View style={{ height: 15 }} />}
        />
      ) : (
        <EmptyCartView />
      )}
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
  scrollContainer: { paddingHorizontal: 20, paddingBottom: 40 },
  shopName: {
    fontFamily: "Besley_700Bold",
    fontSize: 20,
    color: colors.textBrown,
    marginTop: 20,
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.inputBorder,
  },
  itemContainer: { flexDirection: "row", alignItems: "center" },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.accent,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  checkedCheckbox: { backgroundColor: colors.accent },
  clickableArea: { flex: 1, flexDirection: "row", alignItems: "center" },
  itemImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: colors.placeholder,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  itemInfo: { flex: 1, marginLeft: 15 },
  itemName: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.textBrown,
    marginBottom: 4,
  },
  itemTotalPrice: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  itemSinglePrice: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textSecondary,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 15,
  },
  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.alertNegative,
    justifyContent: "center",
    alignItems: "center",
  },
  plusButton: { backgroundColor: colors.alertPositive },
  quantityButtonText: {
    color: colors.textBrown,
    fontSize: 20,
    lineHeight: 22,
    fontWeight: "bold",
  },
  quantityText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 18,
    color: colors.textPrimary,
    marginHorizontal: 15,
  },
  sectionFooter: {
    backgroundColor: "#fdfdfd",
    padding: 15,
    marginVertical: 20,
    borderRadius: 12,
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
    fontSize: 16,
    color: colors.textPrimary,
  },
  checkoutButton: {
    backgroundColor: colors.accent,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  disabledCheckoutButton: { backgroundColor: colors.buttonSecondaryBg },
  checkoutButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textBrown,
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
  },
  emptySubtitle: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: 30,
  },
  browseButton: {
    backgroundColor: colors.buttonPrimaryBg,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
  },
  browseButtonText: {
    fontFamily: "Nunito_700Bold",
    color: colors.textBrown,
    fontSize: 16,
  },
});

export default CartScreen;
