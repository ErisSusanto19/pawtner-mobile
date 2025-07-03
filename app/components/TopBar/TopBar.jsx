import React from "react";
import { StyleSheet, View, Image, TouchableOpacity, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const colors = {
  iconBrown: "#6F4E37",
  badgeBackground: '#E98074',
  badgeText: '#FFFFFF',
};

const TopBar = ({ onNotificationPress, onCartPress, cartItemCount }) => {
  return (
    <View style={styles.topNav}>
      <Image
        source={require("../../../assets/pawtner-logo.png")}
        style={styles.logo}
      />
      <View style={styles.navIcons}>
        <TouchableOpacity onPress={onNotificationPress}>
          <Ionicons
            name="notifications-outline"
            size={26}
            color={colors.iconBrown}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={onCartPress} style={styles.cartIconContainer}>
          <Ionicons name="cart-outline" size={28} color={colors.iconBrown} />
          {cartItemCount > 0 && (
            <View style={styles.badgeContainer}>
                <Text style={styles.badgeText}>{cartItemCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  topNav: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 20,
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
  cartIconContainer: {
        position: 'relative',
        padding: 5,
    },
    badgeContainer: {
        position: 'absolute',
        top: 0,
        right: 0,
        backgroundColor: colors.badgeBackground,
        borderRadius: 10,
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#fff'
    },
    badgeText: {
        color: colors.badgeText,
        fontSize: 12,
        fontWeight: 'bold',
    },
});

export default TopBar;
