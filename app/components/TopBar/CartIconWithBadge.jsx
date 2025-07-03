import React from 'react';
import { StyleSheet, View, TouchableOpacity, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from '../../constants/colors';

const CartIconWithBadge = ({ onPress, itemCount }) => {
    return (
        <TouchableOpacity onPress={onPress} style={styles.cartIconContainer}>
            <Ionicons name="cart-outline" size={28} color={colors.iconBrown} />
            {itemCount > 0 && (
                <View style={styles.badgeContainer}>
                    <Text style={styles.badgeText}>{itemCount}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    cartIconContainer: {
        position: 'relative',
        padding: 5,
    },
    badgeContainer: {
        position: 'absolute',
        top: 0,
        right: 0,
        backgroundColor: colors.accent,
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#fff',
        paddingHorizontal: 5,
    },
    badgeText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold',
    },
});

export default CartIconWithBadge;