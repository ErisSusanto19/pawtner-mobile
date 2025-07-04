import React, { useState, useMemo, useEffect, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    FlatList,
    TextInput,
    Pressable,
    Alert,
    ActivityIndicator,
    Linking,
    Animated,
    Easing,
    KeyboardAvoidingView,
    Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Location from 'expo-location';
import { colors } from "../../constants/colors";
import ActionModal from "./ActionModal";

const dummyContacts = [
    { id: "1", type: "clinic", name: "Klinik Hewan Anjelo", detail: "Jl. Candi Panggung No.2", phoneNumber: "081234567890", isAvailable: true, latitude: -7.9391, longitude: 112.6108 },
    { id: "2", type: "vet", name: "Dr. Anom, DVM", detail: "Jl. Vinolia", phoneNumber: "081234567891", isAvailable: true, latitude: -7.9425, longitude: 112.6055 },
    { id: "3", type: "clinic", name: "Satwa Sehat Pet Care", detail: "Jl. Danau Bratan", phoneNumber: "081234567892", isAvailable: false, latitude: -7.9620, longitude: 112.6410 },
    { id: "4", type: "vet", name: "Dr. Budi Santoso, DVM", detail: "Jl. Soekarno Hatta", phoneNumber: "081234567893", isAvailable: true, latitude: -7.9468, longitude: 112.6152 },
    { id: "5", type: "helpline", name: "24/7 Pet Helpline", detail: "Call Center", phoneNumber: "081234567894", isAvailable: true, latitude: -7.9348, longitude: 112.6026 },
    { id: "6", type: "vet", name: "Dr. Siti Aminah, DVM", detail: "Jl. Bunga Coklat", phoneNumber: "081234567895", isAvailable: true, latitude: -7.9485, longitude: 112.6180 },
    { id: "7", type: "clinic", name: "Malang Pet Clinic", detail: "Jl. Raya Tidar", phoneNumber: "081234567896", isAvailable: true, latitude: -7.9811, longitude: 112.6042 },
];

const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
};

const getIconForType = (type) => {
    switch (type) {
        case 'clinic': return 'storefront-outline';
        case 'vet': return 'medkit-outline';
        case 'helpline': return 'headset-outline';
        default: return 'location-outline';
    }
};

const ContactItem = ({ name, detail, type, phoneNumber }) => {
    const handleCallPress = () => {
        Alert.alert(
            name, phoneNumber,
            [
                { text: "Cancel", style: "cancel" },
                { text: "Call Now", onPress: async () => { try { await Linking.openURL(`tel:${phoneNumber}`); } catch (error) { Alert.alert("Failed to make call."); } } },
            ]
        );
    };

    return (
        <View style={styles.itemContainer}>
            <View style={styles.itemIconContainer}>
                <Ionicons name={getIconForType(type)} size={22} color={colors.textBrown} />
            </View>
            <View style={styles.infoContainer}>
                <Text style={styles.itemName}>{name}</Text>
                <Text style={styles.itemDetail}>{detail}</Text>
            </View>
            <TouchableOpacity style={styles.callButton} onPress={handleCallPress}>
                <Text style={styles.callButtonText}>Call</Text>
            </TouchableOpacity>
        </View>
    );
};

const EmergencyCallModal = ({ isVisible, onClose }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [location, setLocation] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [permissionStatus, setPermissionStatus] = useState(null);
    const [isPermissionModalVisible, setPermissionModalVisible] = useState(false);

    const animation = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (isVisible) {
            Animated.timing(animation, { toValue: 1, duration: 300, easing: Easing.out(Easing.ease), useNativeDriver: true }).start();
        } else {
            Animated.timing(animation, { toValue: 0, duration: 200, easing: Easing.in(Easing.ease), useNativeDriver: true }).start();
        }
    }, [isVisible]);

    const fetchLocation = async () => {
        setIsLoading(true);
        let { status } = await Location.requestForegroundPermissionsAsync();
        setPermissionStatus(status);
        if (status !== 'granted') {
            setIsLoading(false);
            setPermissionModalVisible(true);
            return;
        }
        const mockedLocation = { coords: { latitude: -7.9348117, longitude: 112.6026875 } };
        setLocation(mockedLocation);
        setIsLoading(false);
    };
    
    const handleCloseAllModals = () => {
        setPermissionModalVisible(false);
        onClose();
    };

    const nearbyContacts = useMemo(() => {
        if (!location) return [];
        return dummyContacts
            .filter(c => c.isAvailable)
            .filter(c => getDistance(location.coords.latitude, location.coords.longitude, c.latitude, c.longitude) <= 15);
    }, [location]);

    const filteredContacts = useMemo(() => {
        if (!searchQuery) return nearbyContacts;
        return nearbyContacts.filter(contact =>
            contact.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery, nearbyContacts]);
    
    const overlayStyle = { opacity: animation };
    const modalStyle = {
        opacity: animation,
        transform: [{ scale: animation.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) }],
    };

    return (
        <>
            <Modal
                transparent={true}
                visible={isVisible && !isPermissionModalVisible}
                onShow={fetchLocation}
                onRequestClose={onClose}
            >
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                >
                    <Pressable style={styles.overlay} onPress={onClose}>
                        <Animated.View style={[styles.modalContent, modalStyle]}>
                            <Pressable>
                                <View>
                                    <View style={styles.header}>
                                        <Text style={styles.title}>Emergency Contacts</Text>
                                    </View>
                                    <Text style={styles.subtitle}>Available Pawtners for Immediate Help</Text>
                                    <View style={styles.searchContainer}>
                                        <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
                                        <TextInput
                                            placeholder="Search for clinics or vets..."
                                            style={styles.searchInput}
                                            placeholderTextColor={colors.textSecondary}
                                            value={searchQuery}
                                            onChangeText={setSearchQuery}
                                        />
                                    </View>
                                </View>
                                
                                <View style={styles.listContainer}>
                                    {isLoading ? (
                                        <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 40 }} />
                                    ) : (
                                        <FlatList
                                            data={filteredContacts}
                                            renderItem={({ item }) => <ContactItem {...item} />}
                                            keyExtractor={(item) => item.id}
                                            showsVerticalScrollIndicator={false}
                                            ListEmptyComponent={() => (
                                                <View style={styles.emptyContainer}>
                                                    <Ionicons name="sad-outline" size={48} color={colors.textSecondary} />
                                                    <Text style={styles.emptyTitle}>No Pawtners Nearby</Text>
                                                    <Text style={styles.emptySubtitle}>There are no available pawtners in a 15km radius.</Text>
                                                </View>
                                            )}
                                        />
                                    )}
                                </View>
                            </Pressable>
                        </Animated.View>
                    </Pressable>
                </KeyboardAvoidingView>
            </Modal>
            <ActionModal
                isVisible={isPermissionModalVisible}
                onClose={handleCloseAllModals}
                title="Location Permission Required"
                message="To find nearby emergency pawtners, Pawtner needs access to your device's location."
                buttons={[
                    { text: 'Cancel', style: 'secondary', onPress: handleCloseAllModals, color: colors.alertNegative },
                    { text: 'Open Settings', style: 'primary', color: colors.accent,
                      onPress: () => { Linking.openSettings(); handleCloseAllModals(); },
                    },
                ]}
            />
        </>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        width: '100%',
        maxHeight: '80%',
        backgroundColor: colors.appBackground,
        borderRadius: 24,
        padding: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 10,
        flexDirection: 'column', // This is key for flex layout
    },
    header: {
        alignItems: 'center',
        marginBottom: 4,
    },
    title: {
        fontFamily: 'Besley_600SemiBold',
        fontSize: 24,
        color: colors.textPrimary,
        textAlign: 'center',
    },
    subtitle: {
        fontFamily: 'Nunito_600SemiBold',
        fontSize: 15,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: 20,
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.appBackground,
        borderRadius: 12,
        marginBottom: 15,
        paddingHorizontal: 15,
        borderWidth: 1,
        borderColor: colors.inputBorder,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        height: 50,
        fontSize: 15,
        fontFamily: 'Nunito_400Regular',
        color: colors.textPrimary,
    },
    listContainer: {
        flex: 1, // This makes the list container take up the remaining space
    },
    itemContainer: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.buttonSecondaryBg,
    },
    itemIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: colors.emergencyBackground,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 15,
    },
    infoContainer: {
        flex: 1,
    },
    itemName: {
        fontSize: 16,
        fontFamily: 'Nunito_600SemiBold',
        color: colors.textPrimary,
    },
    itemDetail: {
        fontSize: 14,
        fontFamily: 'Nunito_400Regular',
        color: colors.textSecondary,
        marginTop: 2,
    },
    callButton: {
        backgroundColor: colors.accent,
        paddingVertical: 8,
        paddingHorizontal: 20,
        borderRadius: 20,
    },
    callButtonText: {
        color: '#FFFFFF',
        fontFamily: 'Nunito_700Bold',
        fontSize: 14,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptyTitle: {
        fontFamily: 'Besley_600SemiBold',
        fontSize: 18,
        color: colors.textPrimary,
        marginTop: 16,
        textAlign: 'center',
    },
    emptySubtitle: {
        fontFamily: 'Nunito_400Regular',
        fontSize: 14,
        color: colors.textSecondary,
        textAlign: 'center',
        marginTop: 8,
        paddingHorizontal: 20,
    },
});

export default EmergencyCallModal;