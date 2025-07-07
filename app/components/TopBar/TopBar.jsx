import React from "react";
import { StyleSheet, View, SafeAreaView, Text } from "react-native"
import { colors } from "../../constants/colors";

const TopBar = ({ leftComponent, centerComponent, rightComponent }) => {
  return (
    <SafeAreaView style={{ backgroundColor: colors.appBackground }}>
      <View style={styles.container}>
        <View style={styles.left}>{leftComponent}</View>
        <View style={styles.center}>{centerComponent}</View>
        <View style={styles.right}>{rightComponent}</View>
      </View>
    </SafeAreaView>
  );
};

export const headerTitleStyle = {
  fontFamily: "Besley_600SemiBold",
  fontSize: 22,
  color: colors.textPrimary,
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    width: "100%",
    height: 60,
    backgroundColor: colors.appBackground,
    // borderBottomWidth: 1,
    // borderBottomColor: colors.iconBrown
  },
  left: {
    width: 60,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  right: {
    width: 60,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
});

export default TopBar;
