import React from "react";
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    SafeAreaView,
    FlatList,
    TextInput,
} from "react-native";
import Icon from "react-native-vector-icons/Feather";

const dummyContacts = [
    {
        id: "1",
        type: "clinic",
        name: "Pet Emergency Clinic",
        detail: "123 Main St, Anytown",
    },
    {
        id: "2",
        type: "vet",
        name: "Dr. Emily Carter, DVM",
        detail: "5 miles away",
    },
    {
        id: "3",
        type: "clinic",
        name: "Animal Urgent Care",
        detail: "456 Oak Ave, Anytown",
    },
    {
        id: "4",
        type: "vet",
        name: "Dr. Robert Davis, DVM",
        detail: "10 miles away",
    },
    {
        id: "5",
        type: "helpline",
        name: "24/7 Pet Helpline",
        detail: "789 Pine Ln, Anytown",
    },
    {
        id: "6",
        type: "vet",
        name: "Dr. Sarah Evans, DVM",
        detail: "15 miles away",
    },
];

const ContactItem = ({ name, detail, onPressCall }) => (
    <View style={styles.itemContainer}>
        <View style={styles.iconContainer}>
        <Icon name="phone" size={20} color="#333" />
        </View>
        <View style={styles.infoContainer}>
        <Text style={styles.itemName}>{name}</Text>
        <Text style={styles.itemDetail}>{detail}</Text>
        </View>
        <TouchableOpacity style={styles.callButton} onPress={onPressCall}>
        <Text style={styles.callButtonText}>Call Now</Text>
        </TouchableOpacity>
    </View>
);

const EmergencyContactsModal = ({ isVisible, onClose }) => {
    return (
        <Modal
        animationType="slide"
        transparent={true}
        visible={isVisible}
        onRequestClose={onClose}
        >
        <SafeAreaView style={styles.modalContainer}>
            <View style={styles.header}>
            <View style={styles.handleBar} />
            <Text style={styles.title}>Emergency Contacts</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeIcon}>
                <Icon name="x" size={28} color="#333" />
            </TouchableOpacity>
            </View>

            <View style={styles.searchContainer}>
            <Icon name="search" size={20} color="#888" style={styles.searchIcon} />
            <TextInput
                placeholder="Search for clinics or vets"
                style={styles.searchInput}
                placeholderTextColor="#888"
            />
            </View>

            <FlatList
            data={dummyContacts}
            renderItem={({ item }) => (
                <ContactItem
                name={item.name}
                detail={item.detail}
                onPressCall={() => alert(`Calling ${item.name}...`)} 
                />
            )}
            keyExtractor={(item) => item.id}
            style={styles.list}
            />
        </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
        backgroundColor: "#F8F9FA",
    },
    header: {
        paddingTop: 12,
        paddingBottom: 12,
        alignItems: "center",
        position: "relative",
        borderBottomWidth: 1,
        borderBottomColor: '#E9ECEF',
    },
    handleBar: {
        width: 40,
        height: 5,
        backgroundColor: '#D3D3D3',
        borderRadius: 3,
        position: 'absolute',
        top: 8,
    },
    title: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#1C1C1E",
        marginTop: 20,
    },
    closeIcon: {
        position: "absolute",
        right: 20,
        top: "50%",
        transform: [{ translateY: -5 }],
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#E9ECEF",
        borderRadius: 12,
        marginHorizontal: 20,
        marginTop: 20,
        marginBottom: 10,
        paddingHorizontal: 15,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        height: 50,
        fontSize: 16,
        color: '#000',
    },
    list: {
        paddingHorizontal: 20,
    },
    itemContainer: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 15,
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#E9ECEF",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 15,
    },
    infoContainer: {
        flex: 1,
    },
    itemName: {
        fontSize: 16,
        fontWeight: "600",
        color: "#1C1C1E",
    },
    itemDetail: {
        fontSize: 14,
        color: "#6C757D",
        marginTop: 2,
    },
    callButton: {
        backgroundColor: "#E9ECEF",
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
    },
    callButtonText: {
        color: "#1C1C1E",
        fontWeight: "600",
        fontSize: 14,
    },
});

export default EmergencyContactsModal;