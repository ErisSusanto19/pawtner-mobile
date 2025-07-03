import React from 'react';
import { StyleSheet, View, TouchableOpacity, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const colors = {
    iconBrown: "#6F4E37",
    textPrimary: "#495057",
    backButtonBackground: "#E9ECEF",
    backButtonIcon: "#495057",
    badgeBackground: '#E98074',
    badgeText: '#FFFFFF',
};


const TopBarProducts = ({ onBackPress, onCartPress, cartItemCount }) => {
    return (
        <View style={styles.container}>
            <TouchableOpacity onPress={onBackPress} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color={colors.backButtonIcon} />
            </TouchableOpacity>

            <Text style={styles.title}>Merchant Petshop</Text>

            <TouchableOpacity onPress={onCartPress} style={styles.cartItemContainer}>
                <Ionicons name="cart-outline" size={28} color={colors.iconBrown} />
                {cartItemCount > 0 && (
                    <View style={styles.badgeContainer}>
                        <Text style={styles.badgeText}>{cartItemCount}</Text>
                    </View>
                )}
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
    cartIconContainer: {
        position: 'relative',
        padding: 5,
    },
    badgeContainer: {
        position: 'absolute',
        top: 0,
        right: 0,
        backgroundColor: colors.badgeBackground,
        borderRadius: 10,
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#fff'
    },
    badgeText: {
        color: colors.badgeText,
        fontSize: 12,
        fontWeight: 'bold',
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