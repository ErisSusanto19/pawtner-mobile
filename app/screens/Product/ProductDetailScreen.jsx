import React, { useState, useRef } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Animated,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import TopBar from "../../components/TopBar/TopBar";
import CartIconWithBadge from "../../components/TopBar/CartIconWithBadge";
import ItemDetailView from "../../components/ItemDetailView";
import { useCart } from "../../context/CartContext";
import { colors } from "../../constants/colors";
import ActionModal from "../../components/modals/ActionModal";

const { width } = Dimensions.get("window");
const FULL_BUTTON_WIDTH = width - 40;
const ICON_BUTTON_WIDTH = 60;

const ProductDetailScreen = ({ route, navigation }) => {
  // --- PERBAIKAN DI SINI (BAGIAN 1) ---
  // Ambil parameter dari route. Ganti nama 'businessId' menjadi 'businessIdFromParams' agar lebih jelas.
  const { product, businessId: businessIdFromParams } = route.params;

  // Tentukan businessId yang akan digunakan.
  // Prioritaskan yang dari parameter (alur BusinessDetailScreen),
  // jika tidak ada, gunakan yang ada di dalam objek produk (alur ShopScreen).
  const finalBusinessId = businessIdFromParams || product.businessId;
  // --- AKHIR PERBAIKAN (BAGIAN 1) ---

  const { addToCart, cartItemCount } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [modalState, setModalState] = useState({
    isVisible: false,
    title: "",
    message: "",
  });

  const scrollY = useRef(new Animated.Value(0)).current;
  const isOutOfStock = product.stockQuantity <= 0;

  // --- PERBAIKAN DI SINI (BAGIAN 2) ---
  const handleAddToCart = async () => {
    console.log("[ProductDetailScreen] handleAddToCart: Triggered.");
    if (isOutOfStock) {
      Alert.alert("Out of Stock", "This item is currently unavailable.");
      return;
    }

    // Gunakan 'finalBusinessId' untuk validasi
    if (!finalBusinessId) {
      console.error("[ProductDetailScreen] CRITICAL: Could not determine businessId.");
      Alert.alert("Error", "This item's shop information is missing.");
      return;
    }

    setIsAdding(true);
    try {
      const productToAdd = {
        ...product,
        businessId: finalBusinessId,
      };

      console.log(
        "[ProductDetailScreen] handleAddToCart: Calling addToCart with product:",
        productToAdd
      );
      
      await addToCart(productToAdd);

      console.log("[ProductDetailScreen] handleAddToCart: addToCart call finished.");
      setModalState({
        isVisible: true,
        title: "Success! ✨",
        message: `1 x ${product.name} has been added to your cart.`,
      });
    } catch (error) {
      console.error("[ProductDetailScreen] handleAddToCart: Error:", error);
      setModalState({
        isVisible: true,
        title: "Error",
        message:
          error.message || "Could not add item to cart. Please try again.",
      });
    } finally {
      setIsAdding(false);
    }
  };

  const animationRange = [0, 150];

  const buttonWidth = scrollY.interpolate({
    inputRange: animationRange,
    outputRange: [ICON_BUTTON_WIDTH, FULL_BUTTON_WIDTH],
    extrapolate: "clamp",
  });

  const buttonBorderRadius = scrollY.interpolate({
    inputRange: animationRange,
    outputRange: [30, 12],
    extrapolate: "clamp",
  });

  const textContainerWidth = scrollY.interpolate({
    inputRange: [75, 150],
    outputRange: [0, FULL_BUTTON_WIDTH - ICON_BUTTON_WIDTH - 20],
    extrapolate: "clamp",
  });

  const textOpacity = scrollY.interpolate({
    inputRange: [75, 150],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <TopBar
        leftComponent={
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.topBarButton}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        }
        title=""
        rightComponent={
          <CartIconWithBadge
            onPress={() => navigation.navigate("Cart")}
            itemCount={cartItemCount}
          />
        }
      />

      <ItemDetailView
        item={product}
        navigation={navigation}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
      />

      <View style={styles.footer}>
        <Animated.View
          style={{ width: buttonWidth, borderRadius: buttonBorderRadius }}
        >
          <TouchableOpacity
            style={[
              styles.ctaButton,
              (isAdding || isOutOfStock) && styles.ctaButtonDisabled,
            ]}
            onPress={handleAddToCart}
            disabled={isAdding || isOutOfStock}
            activeOpacity={0.8}
          >
            <View style={styles.buttonContentWrapper}>
              <Ionicons
                name="cart-outline"
                size={24}
                color={
                  isOutOfStock ? colors.textSecondary : colors.buttonPrimaryText
                }
              />
              <Animated.View
                style={{ width: textContainerWidth, opacity: textOpacity }}
              >
                <Text style={styles.ctaButtonText} numberOfLines={1}>
                  {isOutOfStock ? "Out of Stock" : "Add to cart"}
                </Text>
              </Animated.View>
            </View>
          </TouchableOpacity>
        </Animated.View>
      </View>

      <ActionModal
        isVisible={modalState.isVisible}
        title={modalState.title}
        message={modalState.message}
        onClose={() => setModalState({ ...modalState, isVisible: false })}
        buttons={[
          {
            text: "OK",
            style: "primary",
            onPress: () => setModalState({ ...modalState, isVisible: false }),
          },
        ]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.appBackground },
  topBarButton: {
    backgroundColor: colors.buttonSecondaryBg,
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    right: 0,
    padding: 20,
    paddingBottom: 30,
    alignItems: "flex-end",
    pointerEvents: "box-none",
  },
  ctaButton: {
    backgroundColor: colors.accent,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    pointerEvents: "auto",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.iconBrown,
  },
  buttonContentWrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  ctaButtonDisabled: {
    backgroundColor: colors.buttonSecondaryBg,
  },
  ctaButtonText: {
    color: colors.buttonPrimaryText,
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    marginLeft: 0,
    textAlign: "center",
  },
});

export default ProductDetailScreen;