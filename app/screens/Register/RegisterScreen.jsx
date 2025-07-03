import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';

const RegisterScreen = ({ navigation }) => {
    const [username, setUsername] = useState('');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleRegister = () => {
        if (!username || !name || !email || !password) {
            Alert.alert("Incomplete Form", "Please fill in all fields.");
            return;
        }
        navigation.navigate('VerifyCode', { userEmail: email, userName: name });
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
                </TouchableOpacity>

                <Text style={styles.title}>Create an account</Text>
                <Text style={styles.subtitle}>
                    Enter your account details below or{' '}
                    <Text style={styles.linkText} onPress={() => navigation.navigate('Login')}>log in</Text>
                </Text>

                <TextInput
                    style={styles.input}
                    placeholder="username"
                    placeholderTextColor={colors.textSecondary}
                    value={username}
                    onChangeText={setUsername}
                />
                <TextInput
                    style={styles.input}
                    placeholder="name"
                    placeholderTextColor={colors.textSecondary}
                    value={name}
                    onChangeText={setName}
                />
                <TextInput
                    style={styles.input}
                    placeholder="email"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="email-address"
                    autoCapitalize='none'
                    value={email}
                    onChangeText={setEmail}
                />
                <TextInput
                    style={styles.input}
                    placeholder="password"
                    placeholderTextColor={colors.textSecondary}
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                />

                <TouchableOpacity style={styles.signupButton} onPress={handleRegister}>
                    <Text style={styles.signupButtonText}>Sign up</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default RegisterScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.appBackground,
    },
    container: {
        flex: 1,
        backgroundColor: colors.appBackground,
        alignItems: "stretch",
        justifyContent: "flex-start", // Aligned to top
        paddingHorizontal: 30,
        paddingTop: 40, // Added padding top for spacing
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.inputBackground,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30,
    },
    title: {
        fontSize: 32,
        fontFamily: "Besley_700Bold",
        color: colors.textTitle,
        letterSpacing: -2,
        textAlign: "left",
    },
    subtitle: {
        fontSize: 16,
        fontFamily: "Nunito_500Medium",
        color: colors.textPrimary,
        letterSpacing: -0.2,
        textAlign: "left",
        marginBottom: 25,
    },
    linkText: {
        color: colors.textLink,
        fontFamily: 'Nunito_600SemiBold',
    },
    input: {
        width: '100%',
        backgroundColor: colors.inputBackground,
        paddingVertical: 16,
        paddingHorizontal: 16,
        borderRadius: 8,
        marginBottom: 16,
        fontSize: 15,
        fontFamily: 'Nunito_400Regular',
        letterSpacing: -0.5,
        borderWidth: 1,
        borderColor: colors.inputBorder,
    },
    signupButton: {
        backgroundColor: colors.buttonPrimaryBg,
        paddingVertical: 16,
        borderRadius: 8,
        width: '100%',
        alignItems: 'center',
        marginTop: 10,
    },
    signupButtonText: {
        color: colors.buttonPrimaryText,
        fontSize: 16,
        letterSpacing: -0.2,
        fontFamily: 'Nunito_500Medium',
    },
});