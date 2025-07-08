import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import TopBar from "../../components/TopBar/TopBar";
import CartIconWithBadge from "../../components/TopBar/CartIconWithBadge";
import ItemDetailView from "../../components/ItemDetailView";
import { useCart } from "../../context/CartContext";
import { colors } from "../../constants/colors";
import ActionModal from "../../components/modals/ActionModal";

const ProductDetailScreen = ({ route, navigation }) => {
  const { product } = route.params;
  const { addToCart, cartItemCount } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [modalState, setModalState] = useState({
    isVisible: false,
    title: "",
    message: "",
  });

  const handleAddToCart = async () => {
    if (!product.businessId) {
      Alert.alert("Error", "This item's shop information is missing.");
      return;
    }
    setIsAdding(true);
    try {
      await addToCart(product);
      setModalState({
        isVisible: true,
        title: "Success! ✨",
        message: `1 x ${product.name} has been added to your cart.`,
      });
    } catch (error) {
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
      {/* ItemDetailView no longer needs the button passed as a prop */}
      <ItemDetailView item={product} />

      {/* This is the floating button container */}
      <View style={styles.footer}>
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
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 30,
    backgroundColor: "rgba(248, 249, 250, 0.01)",
    // borderTopWidth: 1,
    borderColor: colors.inputBorder,
  },
  ctaButton: {
    flexDirection: "row",
    backgroundColor: colors.accent,
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
    elevation: 5,
  },
  ctaButtonDisabled: { backgroundColor: colors.textSecondary },
  ctaButtonText: {
    color: colors.buttonPrimaryText,
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    marginLeft: 10,
  },
});

export default ProductDetailScreen;
