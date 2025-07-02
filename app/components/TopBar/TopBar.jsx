import React from "react";
import { StyleSheet, View, Image, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const colors = {
  iconBrown: "#6F4E37",
};

const TopBar = ({ onNotificationPress, onCartPress }) => {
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
        <TouchableOpacity onPress={onCartPress}>
          <Ionicons name="cart-outline" size={28} color={colors.iconBrown} />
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
});

export default TopBar;
