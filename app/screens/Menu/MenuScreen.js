import React from "react";
import { View, Text, StyleSheet, Modal, TouchableOpacity, SafeAreaView, Pressable, Button } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';


const MenuItem = ({ iconName, text, onPress }) => (
<TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <View style={styles.iconContainer}>
        <Icon name={iconName} size={22} color="#5A4239" />
    </View>
    <Text style={styles.menuText}>{text}</Text>
</TouchableOpacity>
);
const MenuScreen = ({ isVisible, onClose, onNavigateHome }) => {
    return (
        <Modal
        animationType="slide"
        transparent={true}
        visible={isVisible}
        onRequestClose={onClose}
    >
        <Pressable style={styles.overlay} onPress={onClose}>
            <View style={styles.modalContainer}>
            <SafeAreaView>
                <Text style={styles.title}>Menu</Text>
                <MenuItem iconName="box" text="My Orders" onPress={() => { onClose(); }} />
                <MenuItem iconName="calendar-alt" text="My Bookings" onPress={() => { onClose(); }} />
                <MenuItem iconName="list-alt" text="Pawscription for Buddy" onPress={() => { onClose(); }} />

                <TouchableOpacity style={styles.closeButton} onPress={onNavigateHome}>
                    <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>
            </SafeAreaView>
            </View>
        </Pressable>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: '#F9F9F9',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 20,
        paddingBottom: 30,
        width: '100%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 10,
    },
    title: {
        fontFamily: 'Besley_700Bold', 
        fontSize: 28,
        color: '#5A4239',
        textAlign: 'center',
        marginBottom: 30,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 12,
        backgroundColor: '#E9ECEF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 20,
    },
    menuText: {
        fontFamily: "Besley_600SemiBold", 
        fontSize: 18,
        color: '#5A4239',
    },
    closeButton: {
        marginTop: 20,
        backgroundColor: '#E98074', 
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 25,
        alignSelf: 'center', 
    },
    closeButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'Besley_700Bold',
        textAlign: 'center',
    },
});
export default MenuScreen;
