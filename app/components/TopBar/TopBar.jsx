import React from "react";
import { StyleSheet, View, SafeAreaView } from "react-native";
import { colors } from '../../constants/colors';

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
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    width: '100%',
    height: 60,
    backgroundColor: colors.appBackground,
  },
  left: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  center: {
    flex: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  right: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
});

export default TopBar;