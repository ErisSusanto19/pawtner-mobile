import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

const SplashScreen = () => {
    return (
        <View style={styles.container}>
            <View style={styles.textContainer}>
                <Text style={styles.bookBuyAnd}>book, buy, and care</Text>
                <Text style={styles.bookBuyAnd}>— smarter with</Text>
            </View>
            <Image
                source={require('../../../assets/pawtner-logo.png')}
                style={styles.pawtnerLogoIcon}
                contentFit="contain"
            />
        </View>
    );
};

export default SplashScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    textContainer: {
        marginBottom: -90,
        textAlign: 'left',
        alignItems: 'left',
    },
    bookBuyAnd: {
        width: 315,
        fontSize: 15,
        letterSpacing: -0.7,
        lineHeight: 22,
        fontWeight: "700",
        fontFamily: "Nunito_700Bold",
        color: "#6f4e37",
        textAlign: "left",
        display: "flex",
        alignItems: "center",
        height: 20
    },
    pawtnerLogoIcon: {
        width: 315,
        height: 280,
        top: "1%",
    },
});