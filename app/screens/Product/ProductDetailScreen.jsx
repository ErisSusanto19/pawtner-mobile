import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import TopBar, { headerTitleStyle } from "../../components/TopBar/TopBar";
import CartIconWithBadge from "../../components/TopBar/CartIconWithBadge";
import ItemDetailView from "../../components/ItemDetailView";
import { useCart } from "../../context/CartContext";
import { colors } from "../../constants/colors";
import ActionModal from "../../components/modals/ActionModal";

const ProductDetailScreen = ({ route, navigation }) => {
  const { product } = route.params;
  const { addToCart, cartItemCount } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [modalState, setModalState] = useState({
    isVisible: false,
    title: "",
    message: "",
  });

  const handleBackPress = () => navigation.goBack();
  const handleCartPress = () => navigation.navigate("Cart");

  const handleQuantityChange = (amount) => {
    setQuantity((prev) => Math.max(1, prev + amount));
  };

  const handleAddToCart = async () => {
    if (!product.business?.id) {
      console.error(
        "Product is missing a business.id. Cannot add to cart.",
        product
      );
      Alert.alert(
        "Error",
        "This item's shop information is missing. Cannot add to cart."
      );
      return;
    }

    setIsAdding(true);
    try {
      await addToCart(product, product.business.id);
      setModalState({
        isVisible: true,
        title: "Success! ✨",
        message: `${quantity} x ${product.name} has been added to your cart.`,
      });
    } catch (error) {
      setModalState({
        isVisible: true,
        title: "Oh No! 😕",
        message:
          error.message || "Could not add item to cart. Please try again.",
      });
    } finally {
      setIsAdding(false);
    }
  };
  const QuantitySelector = () => (
    <View style={styles.quantitySelector}>
      <Text style={styles.quantityLabel}>Quantity</Text>
      <View style={styles.quantityContainer}>
        <TouchableOpacity
          style={styles.quantityButton}
          onPress={() => handleQuantityChange(-1)}
          disabled={quantity <= 1}
        >
          <Ionicons name="remove" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.quantityText}>{quantity}</Text>
        <TouchableOpacity
          style={styles.quantityButton}
          onPress={() => handleQuantityChange(1)}
        >
          <Ionicons name="add" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const ctaButton = (
    <TouchableOpacity
      style={[styles.ctaButton, isAdding && styles.ctaButtonDisabled]}
      onPress={handleAddToCart}
      disabled={isAdding}
    >
      {isAdding ? (
        <ActivityIndicator color={colors.buttonPrimaryText} />
      ) : (
        <>
          <Ionicons
            name="cart-outline"
            size={22}
            color={colors.buttonPrimaryText}
          />
          <Text style={styles.ctaButtonText}>Add to cart</Text>
        </>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <TopBar
        leftComponent={
          <TouchableOpacity
            onPress={handleBackPress}
            style={styles.topBarButton}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        }
        centerComponent={
          // MODIFIED: Use dynamic business name
          <Text style={headerTitleStyle} numberOfLines={1}>
            {product.business?.name || "Shop"}
          </Text>
        }
        rightComponent={
          <CartIconWithBadge
            onPress={handleCartPress}
            itemCount={cartItemCount}
          />
        }
      />
      <ItemDetailView item={product} ctaButton={ctaButton} />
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
  safeArea: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  topBarButton: {
    backgroundColor: colors.buttonSecondaryBg,
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  // headerTitle style removed as it's now imported
  ctaButton: {
    flexDirection: "row",
    backgroundColor: colors.accent,
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    paddingHorizontal: 50,
    marginBottom: 20,
  },
  ctaButtonDisabled: {
    backgroundColor: colors.textSecondary,
  },
  ctaButtonText: {
    color: colors.buttonPrimaryText,
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    marginLeft: 10,
  },
});

export default ProductDetailScreen;
