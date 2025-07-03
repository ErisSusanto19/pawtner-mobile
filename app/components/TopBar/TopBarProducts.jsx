import React from 'react';
import { StyleSheet, View, TouchableOpacity, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const colors = {
    iconBrown: "#6F4E37",
    textPrimary: "#495057",
    backButtonBackground: "#E9ECEF",
    backButtonIcon: "#495057",
};


const TopBarProducts = ({ onBackPress, onCartPress }) => {
    return (
        <View style={styles.container}>
            <TouchableOpacity onPress={onBackPress} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color={colors.backButtonIcon} />
            </TouchableOpacity>

            <Text style={styles.title}>Merchant Petshop</Text>

            <TouchableOpacity onPress={onCartPress}>
                <Ionicons name="cart-outline" size={28} color={colors.iconBrown} />
            </TouchableOpacity>
        </View>
    )
}

export default TopBarProducts

const styles = StyleSheet.create({
    container: {
        flexDirection: "row", 
        justifyContent: "space-between",
        alignItems: "center", 
        paddingHorizontal: 16,
        paddingVertical: 10,
        width: '100%',
        paddingTop: 30
    },
    backButton: {
        backgroundColor: colors.backButtonBackground, 
        borderRadius: 20, 
        padding: 8, 
    },
    title: {
        fontSize: 22, 
        fontWeight: "600", 
        color: colors.textPrimary, 
        fontFamily: "Besley_600SemiBold"
    },
});