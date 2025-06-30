import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const RegisterScreen = ({ navigation }) => {
    return (
        <View style={styles.container}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#495057" />
        </TouchableOpacity>

        <Text style={styles.title}>Create an account</Text>
        <Text style={styles.subtitle}>
            Enter your account details below or{' '}
            <Text style={styles.linkText}>log in</Text>
        </Text>

        <TextInput
            style={styles.input}
            placeholder="username"
            placeholderTextColor="#999"
        />
        <TextInput
            style={styles.input}
            placeholder="name"
            placeholderTextColor="#999"
        />
        <TextInput
            style={styles.input}
            placeholder="email"
            placeholderTextColor="#999"
            keyboardType="email-address"
        />
        <TextInput
            style={styles.input}
            placeholder="password"
            placeholderTextColor="#999"
            secureTextEntry
        />

        <TouchableOpacity style={styles.signupButton}>
            <Text style={styles.signupButtonText}>Sign up</Text>
        </TouchableOpacity>
        </View>
    );
};

export default RegisterScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
        paddingHorizontal: 24,
        justifyContent: 'center',
    },
    backButton: {
        position: 'absolute',
        top: 50,
        left: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#374151',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: '#6b7280',
        marginBottom: 32,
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
        marginBottom: 26,
        fontSize: 14,
        borderWidth: 1,
        borderColor: '#adb5bd',
    },
    signupButton: {
        backgroundColor: '#e98074',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10,
    },
    signupButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
