import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  SafeAreaView,
  Pressable,
  Animated,
  Easing,
} from "react-native";
import Icon from "react-native-vector-icons/FontAwesome5";
import { colors } from "../../constants/colors";

const MenuItem = ({ iconName, text, onPress }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <View style={styles.iconContainer}>
      <Icon name={iconName} size={22} color="#5A4239" />
    </View>
    <Text style={styles.menuText}>{text}</Text>
  </TouchableOpacity>
);

const MenuScreen = ({
  isVisible,
  onClose,
  onPressMyOrders,
  onPressMyBookings,
}) => {
  const slideAnim = useRef(new Animated.Value(300)).current;

  useEffect(() => {
    if (isVisible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 300,
        duration: 250,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible]);

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Animated.View
          style={[
            styles.modalContainer,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Pressable>
            <SafeAreaView>
              <Text style={styles.title}>Menu</Text>
              <MenuItem
                iconName="box"
                text="My Orders"
                onPress={onPressMyOrders}
              />
              <MenuItem
                iconName="calendar-alt"
                text="My Bookings"
                onPress={onPressMyBookings}
              />
            </SafeAreaView>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  modalContainer: {
    backgroundColor: "#F9F9F9",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 30,
    paddingBottom: 40,
    width: "100%",
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  title: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 26,
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: 10,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: "#E9ECEF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 20,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  menuText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 18,
    color: "#5A4239",
  },
});

export default MenuScreen;
