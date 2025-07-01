import React, { useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const VerifyCodeScreen = () => {
    const [otp, setOtp] = useState(['', '', '', '']);
    const inputs = useRef([]);

    const handleChange = (text, index) => {
        const newOtp = [...otp];
        newOtp[index] = text;
        setOtp(newOtp);

        if (text && index < 3) {
        inputs.current[index + 1].focus();
        }
    };

    return (
        <View style={styles.container}>
        <TouchableOpacity style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#6f4e37" />
        </TouchableOpacity>

        <Text style={styles.title}>Verify your account</Text>
        <Text style={styles.subtitle}>
            Enter the 4-digit PIN code sent to your email{'\n'}
            <Text style={styles.emailText}>user@example.com</Text>
        </Text>

        <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
            <TextInput
                key={index}
                style={styles.otpInput}
                keyboardType="numeric"
                maxLength={1}
                value={digit}
                onChangeText={(text) => handleChange(text, index)}
                ref={(ref) => (inputs.current[index] = ref)}
            />
            ))}
        </View>

        <TouchableOpacity style={styles.confirmButton}>
            <Text style={styles.confirmText}>Confirm</Text>
        </TouchableOpacity>

        <TouchableOpacity>
            <Text style={styles.resendText}>Request new code</Text>
        </TouchableOpacity>
        </View>
    );
};

export default VerifyCodeScreen;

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
        marginBottom: 20,
    },
    emailText: {
        color: '#e98074',
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30,
        marginTop: 10,
    },
    otpInput: {
        width: 55,
        height: 55,
        borderWidth: 1,
        borderColor: '#adb5bd',
        borderRadius: 8,
        textAlign: 'center',
        fontSize: 24,
        backgroundColor: '#fff',
    },
    confirmButton: {
        backgroundColor: '#e98074',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 18,
    },
    confirmText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    resendText: {
        color: '#e98074',
        textAlign: 'center',
        fontSize: 13,
        fontWeight: '500',
    },
});
