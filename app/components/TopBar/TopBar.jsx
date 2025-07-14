import React from "react";
import { StyleSheet, View, SafeAreaView, Text } from "react-native";
import { colors } from "../../constants/colors";
import MarqueeText from "./MarqueeText";

export const headerTitleStyle = {
  fontFamily: "Besley_600SemiBold",
  fontSize: 22,
  color: colors.textPrimary,
};

const TopBar = ({ leftComponent, title, centerComponent, rightComponent }) => {
  return (
    <SafeAreaView style={{ backgroundColor: colors.appBackground }}>
      <View style={styles.container}>
        <View style={styles.left}>{leftComponent}</View>
        <View style={styles.center}>
          {title ? (
            <MarqueeText text={title} style={headerTitleStyle} />
          ) : (
            centerComponent
          )}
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
    justifyContent: "center",
    alignItems: "flex-start",
    paddingHorizontal: 5,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  right: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: 5,
  },
});

export default TopBar;
