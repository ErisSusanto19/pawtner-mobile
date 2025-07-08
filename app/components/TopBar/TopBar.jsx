import React from "react";
import { StyleSheet, View, SafeAreaView, Text } from "react-native";
import { colors } from "../../constants/colors";
import MarqueeText from "./MarqueeText"; // Import the new component

export const headerTitleStyle = {
  fontFamily: "Besley_600SemiBold",
  fontSize: 22,
  color: colors.textPrimary,
};

// MODIFIED: The component now accepts a 'title' string instead of a generic component
const TopBar = ({ leftComponent, title, rightComponent }) => {
  return (
    <SafeAreaView style={{ backgroundColor: colors.appBackground }}>
      <View style={styles.container}>
        <View style={styles.left}>{leftComponent}</View>
        <View style={styles.center}>
          {/* Use MarqueeText to render the title */}
          <MarqueeText text={title} style={headerTitleStyle} />
        </View>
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
    width: 60,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 10, // Add margin to prevent text touching buttons
  },
  right: {
    width: 60,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
});

export default TopBar;
