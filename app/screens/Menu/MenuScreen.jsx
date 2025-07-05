import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  SafeAreaView,
  Pressable,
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
  onPressPawscription,
}) => {
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.modalContainer}>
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
            <MenuItem
              iconName="list-alt"
              text="Pawscription for Buddy"
              onPress={onPressPawscription}
            />
          </SafeAreaView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: "#F9F9F9",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 30,
    paddingBottom: 30,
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
  closeButton: {
    marginTop: 20,
    backgroundColor: "#E98074",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignSelf: "center",
  },
  closeButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Besley_700Bold",
    textAlign: "center",
  },
});
export default MenuScreen;
