import React from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from "../../constants/colors";

const notificationsData = [
    {
        id: 1,
        title: "Buddy's grooming session has been confirmed!",
        links: ['See booking details'],
    },
    {
        id: 2,
        title: "Max's training session has been completed!",
        links: ['See booking details', 'Add review'],
    },
    {
        id: 3,
        title: 'Your order #123456789 from Joe&Co. Petshop is completed!',
        links: ['See booking details', 'Add review'],
    },
];

const NotificationItem = ({ title, links }) => {
    return (
    <View style={styles.notificationCard}>
        <Text style={styles.notificationTitle}>{title}</Text>
        <View style={styles.linkContainer}>
            {links.map((link, index) => (
                <TouchableOpacity key={index}>
                    <Text style={styles.linkText}>{link}</Text>
                </TouchableOpacity>
            ))}
        </View>
    </View>
    )
}

const NotificationScreen = ({ }) => {
    const navigation = useNavigation();

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Icon name="arrow-back" size={24} color="#495057" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Notifications</Text>
            </View>

            {/* Tombol Mark all as read */}
            <View style={styles.markAllContainer}>
                <TouchableOpacity>
                    <Text style={styles.markAllText}>Mark all as read</Text>
                </TouchableOpacity>
            </View>

            {/* Daftar Notifikasi */}
            <ScrollView style={styles.container}>
                {notificationsData.map((notification) => (
                    <NotificationItem
                        key={notification.id}
                        title={notification.title}
                        links={notification.links}
                    />
                ))}
            </ScrollView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.appBackground,
        marginTop: 30
        
    },
    container: {
        paddingHorizontal: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 20,
        paddingHorizontal: 20,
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
        fontSize: 28,
        color: colors.textTitle,
        fontFamily: 'Besley_700Bold', 
        textAlign: 'center',
        flex: 1, 
        marginLeft: -24,
    },
    markAllContainer: {
        paddingHorizontal: 20,
        alignItems: 'flex-end',
        marginBottom: 10,
    },
    markAllText: {
        fontSize: 16,
        color: colors.textBrown,
        fontFamily: 'Nunito_700Bold', 
        textDecorationLine: 'underline',
    },
    notificationCard: {
        backgroundColor: colors.placeholder, 
        borderRadius: 12,
        padding: 20,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    notificationTitle: {
        fontSize: 22,
        color: colors.textPrimary,
        fontFamily: 'Besley_600SemiBold',
        marginBottom: 10,
        lineHeight: 30, 
    },
    linkContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    linkText: {
        fontSize: 16,
        color: '#E98074', 
        fontFamily: 'Nunito_700Bold', 
        textDecorationLine: 'underline',
        marginRight: 20, 
    },
});

export default NotificationScreen