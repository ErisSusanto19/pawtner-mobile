import React from 'react';
import { View, Text, StyleSheet } from "react-native";

const PawAiScreen = () => {
    return (
        <View style={styles.container}>
            <Text>PawAiScreen</Text>
        </View>
    )
}

export default PawAiScreen

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
});