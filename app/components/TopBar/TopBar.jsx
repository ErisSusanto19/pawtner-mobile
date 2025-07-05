import React from "react";
import { StyleSheet, View, SafeAreaView } from "react-native";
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

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    width: "100%",
    height: 60,
    backgroundColor: colors.appBackground,
  },
  left: {
    width: 60, // Symmetrical width
    justifyContent: "center",
    alignItems: "flex-start",
  },
  center: {
    flex: 1, // Takes up all remaining space
    justifyContent: "center",
    alignItems: "center",
  },
  right: {
    width: 60, // Symmetrical width
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
});

export default TopBar;
