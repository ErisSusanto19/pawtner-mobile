import React, { useState } from 'react';
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../constants/colors';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;

const PasswordInput = ({ label, value, onChangeText, isVisible, onToggleVisibility, error, onBlur }) => (
    <View style={styles.inputGroup}>
        <Text style={styles.label}>{label}</Text>
        <View style={[styles.inputContainer, error && styles.inputError]}>
            <TextInput
                style={styles.input}
                secureTextEntry={!isVisible}
                value={value}
                onChangeText={onChangeText}
                onBlur={onBlur}
                autoCapitalize="none"
            />
            <TouchableOpacity onPress={onToggleVisibility} style={styles.eyeIcon}>
                <Icon name={isVisible ? "eye-off-outline" : "eye-outline"} size={22} color={colors.textSecondary} />
            </TouchableOpacity>
        </View>
        {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
);

const ChangePasswordScreen = () => {
    const navigation = useNavigation();
    const { user, changePassword } = useAuth();

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [isCurrentVisible, setIsCurrentVisible] = useState(false);
    const [isNewVisible, setIsNewVisible] = useState(false);
    const [isConfirmVisible, setIsConfirmVisible] = useState(false);
    
    const [errors, setErrors] = useState({});

    const validate = () => {
        const newErrors = {};
        if (!currentPassword) {
            newErrors.current = 'Current password is required.';
        }
        if (!PASSWORD_REGEX.test(newPassword)) {
            newErrors.new = 'Password must be 8+ chars, with uppercase, lowercase, and a number.';
        }
        if (newPassword !== confirmPassword) {
            newErrors.confirm = 'New passwords do not match.';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = () => {
        if (!validate()) return;
        
        const result = changePassword(user.id, currentPassword, newPassword);

        if (result.success) {
            Alert.alert('Success', 'Your password has been changed successfully.');
            navigation.goBack();
        } else {
            setErrors({ current: result.error });
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Icon name="arrow-back" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Change Password</Text>
                <View style={{ width: 40 }} />
            </View>
            <ScrollView contentContainerStyle={styles.container}>
                <PasswordInput
                    label="Current Password"
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    isVisible={isCurrentVisible}
                    onToggleVisibility={() => setIsCurrentVisible(prev => !prev)}
                    error={errors.current}
                    onBlur={() => validate()}
                />
                <PasswordInput
                    label="New Password"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    isVisible={isNewVisible}
                    onToggleVisibility={() => setIsNewVisible(prev => !prev)}
                    error={errors.new}
                    onBlur={() => validate()}
                />
                <PasswordInput
                    label="Confirm New Password"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    isVisible={isConfirmVisible}
                    onToggleVisibility={() => setIsConfirmVisible(prev => !prev)}
                    error={errors.confirm}
                    onBlur={() => validate()}
                />
                <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                    <Text style={styles.saveButtonText}>Save Password</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#F8F9FA' },
    container: { paddingHorizontal: 25, paddingTop: 20 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, paddingHorizontal: 16 },
    backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E9ECEF', justifyContent: 'center', alignItems: 'center' },
    headerTitle: { fontSize: 24, color: '#5A4239', fontFamily: 'Besley_600SemiBold' },
    inputGroup: { marginBottom: 15 },
    label: { fontSize: 16, color: colors.textPrimary, marginBottom: 8, fontFamily: 'Nunito_600SemiBold' },
    inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: colors.inputBorder, borderRadius: 8 },
    input: { flex: 1, padding: 12, fontSize: 16, color: colors.textPrimary },
    eyeIcon: { paddingHorizontal: 12 },
    inputError: { borderColor: colors.alertNegative },
    errorText: { color: colors.alertNegative, fontSize: 13, marginTop: 6, paddingLeft: 4, fontFamily: 'Nunito_400Regular' },
    saveButton: { backgroundColor: colors.accent, padding: 16, borderRadius: 30, alignItems: 'center', marginTop: 20 },
    saveButtonText: { color: colors.buttonPrimaryText, fontWeight: 'bold', fontSize: 16, fontFamily: 'Nunito_700Bold' },
});

export default ChangePasswordScreen;