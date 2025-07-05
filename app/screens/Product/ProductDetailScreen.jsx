import React from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import TopBar from "../../components/TopBar/TopBar";
import CartIconWithBadge from "../../components/TopBar/CartIconWithBadge";
import ItemDetailView from "../../components/ItemDetailView";
import { useCart } from "../../context/CartContext";
import { colors } from "../../constants/colors";

const ProductDetailScreen = ({ route, navigation }) => {
  const { product } = route.params;
  const { addToCart, cartItemCount } = useCart();

  const handleBackPress = () => navigation.goBack();
  const handleCartPress = () => navigation.navigate("Cart");

  const ctaButton = (
    <TouchableOpacity
      style={styles.ctaButton}
      onPress={() => addToCart(product)}
    >
      <Ionicons
        name="cart-outline"
        size={22}
        color={colors.buttonPrimaryText}
      />
      <Text style={styles.ctaButtonText}>Add to cart</Text>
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
          <Text style={styles.headerTitle}>Joe&Co. Petshop</Text>
        }
        rightComponent={
          <CartIconWithBadge
            onPress={handleCartPress}
            itemCount={cartItemCount}
          />
        }
      />
      <ItemDetailView item={product} ctaButton={ctaButton} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.appBackground,
    marginTop: 30
  },
  topBarButton: {
    backgroundColor: colors.buttonSecondaryBg,
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: "Besley_600SemiBold",
    color: colors.textBrown,
  },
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
  ctaButtonText: {
    color: colors.buttonPrimaryText,
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    marginLeft: 10,
  },
});

export default ProductDetailScreen;
