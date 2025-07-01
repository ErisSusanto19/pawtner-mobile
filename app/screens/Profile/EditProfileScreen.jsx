import React from 'react';
import { SafeAreaView, View, Text, TextInput, Image, TouchableOpacity, StyleSheet, ScrollView, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';

const ProfileInput = ({ label, value, placeholder, keyboardType = 'default' }) => (
    <View style={styles.inputGroup}>
        <Text style={styles.label}>{label}</Text>
        <TextInput
        style={styles.input}
        value={value}
        placeholder={placeholder}
        keyboardType={keyboardType}
        />
    </View>
);

const EditProfileScreen = () => {
    const navigation = useNavigation();

    return (
        <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />
        <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.container}>

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                <Icon name="arrow-back" size={24} color="#495057" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Edit Profile</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Profile Picture */}
            <View style={styles.profilePicContainer}>
                <Image
                source={{ }}
                style={styles.profilePic}
                />
                <TouchableOpacity style={styles.cameraIconContainer}>
                <Icon name="camera" size={18} color="#6F4E37" />
                </TouchableOpacity>
            </View>

            {/* Form Inputs */}
            <ProfileInput label="Full Name" />
            <ProfileInput label="Email"  />
            <ProfileInput label="Phone Number" />
            <ProfileInput label="Address" />
            <ProfileInput label="Date of Birth" />

            {/* Save Button */}
            <TouchableOpacity style={styles.saveButton}>
                <Text style={styles.saveButtonText}>Save changes</Text>
            </TouchableOpacity>
            </View>
        </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    container: {
        flex: 1,
        paddingHorizontal: 25,
        paddingTop: 30
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 15,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#E9ECEF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 24,
        color: '#5A4239',
        fontFamily: 'Besley_700Bold',
    },
    profilePicContainer: {
        alignItems: 'center',
        marginVertical: 20,
    },
    profilePic: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 3,
        borderColor: '#ADB5BD',
    },
    cameraIconContainer: {
        position: 'absolute',
        bottom: 5,
        right: '32%',
        backgroundColor: '#E98074',
        width: 34,
        height: 34,
        borderRadius: 17,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#F8F4F1',
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 18,
        color: '#5A4239',
        marginBottom: 10,
        fontFamily: 'Besley_600SemiBold',
    },
    input: {
        backgroundColor: '#E9ECEF',
        borderRadius: 12,
        paddingHorizontal: 15,
        paddingVertical: 12,
        fontSize: 16,
        fontFamily: 'Nunito_600SemiBold',
        borderWidth: 2,
        borderColor: "#ADB5BD"
    },
    saveButton: {
        backgroundColor: '#E98074',
        paddingVertical: 15,
        borderRadius: 30,
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 40,
    },
    saveButtonText: {
        color: '#6F4E37',
        fontSize: 18,
        fontFamily: 'Nunito_700Bold',
    }
});

export default EditProfileScreen;
