import React, { useState } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet, Switch, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';

const CustomCheckbox = ({ isChecked, onPress }) => {
    return (
        <TouchableOpacity
        style={[styles.checkboxBase, isChecked && styles.checkboxChecked]}
        onPress={onPress}
        >
        {isChecked && <Icon name="checkmark" size={18} color="#fff" />}
        </TouchableOpacity>
    );
};

const SettingItem = ({ label, isChecked, onToggle }) => (
    <View style={styles.itemContainer}>
        <Text style={styles.itemLabel}>{label}</Text>
        <CustomCheckbox isChecked={isChecked} onPress={onToggle} />
    </View>
);

const NotificationsSetting = () => {
    const navigation = useNavigation();
    const [isBadgeEnabled, setIsBadgeEnabled] = useState(true);

    const [pushSettings, setPushSettings] = useState({
        statusChange: true,
        hotItems: false,
        offers: true,
        toDoReminder: true,
    });

    const handlePushSettingChange = (key) => {
        setPushSettings(prevSettings => ({
        ...prevSettings,
        [key]: !prevSettings[key],
        }));
    };

    return (
        <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                <Icon name="arrow-back" size={24} color="#495057" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Notifications</Text>
            </View>

            {/* Notification Badge Section */}
            <View style={styles.badgeSection}>
            <View style={styles.badgeTextContainer}>
                <Text style={styles.sectionTitle}>Notification badge</Text>
                <Text style={styles.description}>
                Display a badge with the number of unread notifications
                </Text>
            </View>
            <Switch
                trackColor={{ false: '#E0E0E0', true: '#F4B5AE' }}
                thumbColor={isBadgeEnabled ? '#E98074' : '#f4f3f4'}
                onValueChange={() => setIsBadgeEnabled(previousState => !previousState)}
                value={isBadgeEnabled}
            />
            </View>

            {/* Push Notifications Section */}
            <View style={styles.pushSection}>
            <Text style={styles.sectionTitle}>Push notifications</Text>
            <SettingItem
                label="Status Change"
                isChecked={pushSettings.statusChange}
                onToggle={() => handlePushSettingChange('statusChange')}
            />
            <SettingItem
                label="Hot Items"
                isChecked={pushSettings.hotItems}
                onToggle={() => handlePushSettingChange('hotItems')}
            />
            <SettingItem
                label="Offers (Discount, Sale)"
                isChecked={pushSettings.offers}
                onToggle={() => handlePushSettingChange('offers')}
            />
            <SettingItem
                label="To Do Reminder"
                isChecked={pushSettings.toDoReminder}
                onToggle={() => handlePushSettingChange('toDoReminder')}
            />
            </View>
        </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F7F8FC',
    },
    container: {
        paddingHorizontal: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 20,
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
        fontSize: 26,
        color: '#495057',
        fontFamily: 'Besley_700Bold', 
        marginLeft: 70,
        textAlign: "center",
    },
    badgeSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 20,
        paddingBottom: 30,
        borderBottomWidth: 1,
        borderBottomColor: '#EDEDED',
    },
    badgeTextContainer: {
        flex: 1,
        marginRight: 15,
    },
    sectionTitle: {
        fontSize: 20,
        color: '#6F4E37',
        fontFamily: 'Besley_600SemiBold', 
        marginBottom: 5,
    },
    description: {
        fontSize: 14,
        color: '#8A8A8A',
        fontFamily: 'Nunito_700Bold', 
    },
    pushSection: {
        marginTop: 30,
    },
    itemContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 18,
    },
    itemLabel: {
        fontSize: 16,
        color: '#3A3D42',
        fontFamily: 'Nunito_600SemiBold',
    },
    checkboxBase: {
        width: 24,
        height: 24,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: '#E98074',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxChecked: {
        backgroundColor: '#E98074',
    },
});

export default NotificationsSetting;