import React from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const LoginScreen = () => {
    const navigation = useNavigation();
    
    return (
        <View style={styles.container}>
        <Image
            source={require('../../../assets/pawtner-logo.png')}
            style={styles.logo}
            resizeMode="contain"
        />

        <Text style={styles.title}>Welcome back!</Text>
        <Text style={styles.subtitle}>
            Login below or{' '}
            <Text style={styles.linkText} onPress={() => navigation.navigate('Register')}>create an account</Text>
        </Text>

        <TextInput
            style={styles.input}
            placeholder="username/email"
            placeholderTextColor="#999"
        />
        <TextInput
            style={styles.input}
            placeholder="password"
            placeholderTextColor="#999"
            secureTextEntry
        />

        <TouchableOpacity style={styles.loginButton}>
            <Text style={styles.loginButtonText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity>
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
        </TouchableOpacity>
        </View>
    );
}

export default LoginScreen

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
    },
    logo: {
        width: 250,
        height: 100,
        marginBottom: 60,
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        fontFamily: "Besley-bold",
        color: '#5d6d7e'
    },
    subtitle: {
        fontSize: 14,
        color: '#6f4e37',
        marginBottom: 50
    },
    linkText: {
        color: '#e98074',
        fontWeight: '500',
    },
    input: {
        width: '100%',
        backgroundColor: '#e9ecef',
        padding: 12,
        borderRadius: 8,
        marginBottom: 12,
        fontSize: 14,
        borderWidth: 1,
        borderColor: '#adb5bd',
    },
    loginButton: {
        backgroundColor: '#e98074',
        paddingVertical: 12,
        borderRadius: 8,
        width: '100%',
        alignItems: 'center',
        marginTop: 6,
        marginBottom: 18,
    },
    loginButtonText: {
        color: '#6f4e37',
        fontSize: 16,
        fontWeight: '600',
    },
    forgotPasswordText: {
        color: '#e98074',
        fontSize: 13,
        fontWeight: '500',
        marginBottom: 20,
        marginTop: 200
    },
});