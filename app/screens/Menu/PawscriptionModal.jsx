import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, SafeAreaView, Pressable } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';

const InfoRow = ({ label, value }) => (
    <Text style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}: </Text>
        <Text style={styles.infoValue}>{value}</Text>
    </Text>
);
const PawscriptionModal = ({ isVisible, onClose }) => {
  const pawscriptionData = {
        issuedAt: '2025-06-20',
        pet: {
            name: 'Max',
            species: 'Dog',
            breed: 'GSD',
            gender: 'M, neut.',
            color: 'Brown',
            age: '4Y3M',
            weight: '49kg',
        },
        medication: {
            name: 'Metronidazole @500mg',
            instructions: '1 tablet to be given twice a day with food.',
        },
    };


  return (
    <Modal
            animationType="slide"
            transparent={true}
            visible={isVisible}
            onRequestClose={onClose}
        >
            <Pressable style={styles.overlay} onPress={onClose}>
                <Pressable style={styles.modalContainer}>
                    <SafeAreaView>
                        <View style={styles.header}>
                            <Text style={styles.title}>Pawscription</Text>
                            <TouchableOpacity onPress={onClose} style={styles.closeIcon}>
                                <Icon name="times" size={24} color="#888" />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.issuedText}>*issued at {pawscriptionData.issuedAt}</Text>

                        <View style={styles.card}>
                            <Text style={styles.sectionTitle}>Pet Information</Text>
                            <View style={styles.infoGrid}>
                                <View style={styles.infoColumn}>
                                    <InfoRow label="Name" value={pawscriptionData.pet.name} />
                                    <InfoRow label="Species" value={pawscriptionData.pet.species} />
                                    <InfoRow label="Breed" value={pawscriptionData.pet.breed} />
                                    <InfoRow label="Gender" value={pawscriptionData.pet.gender} />
                                </View>
                                <View style={styles.infoColumn}>
                                    <InfoRow label="Color" value={pawscriptionData.pet.color} />
                                    <InfoRow label="Age" value={pawscriptionData.pet.age} />
                                    <InfoRow label="Weight" value={pawscriptionData.pet.weight} />
                                </View>
                            </View>

                            <Text style={styles.sectionTitle}>Medication</Text>
                            <Text style={styles.medicationName}>{pawscriptionData.medication.name}</Text>
                            <InfoRow label="Instructions" value={pawscriptionData.medication.instructions} />
                        </View>
                    </SafeAreaView>
                </Pressable>
            </Pressable>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 20,
        paddingBottom: 40,
        width: '100%',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 10,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        marginBottom: 10,
    },
    title: {
        fontFamily: 'Besley_700Bold',
        fontSize: 32,
        color: '#6F4E37',
        textAlign: 'center',
    },
    closeIcon: {
        position: 'absolute',
        right: 0,
        top: '50%',
        transform: [{ translateY: -12 }],
    },
    issuedText: {
        fontFamily: 'Nunito_400Regular',
        fontStyle: 'italic',
        color: '#ADB5BD',
        marginBottom: 15,
    },
    card: {
        backgroundColor: '#F8F9FA',
        borderRadius: 12,
        padding: 20,
    },
    sectionTitle: {
        fontFamily: 'Besley_600SemiBold',
        fontSize: 22,
        color: '#495057',
        marginBottom: 15,
    },
    infoGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    infoColumn: {
        flex: 1,
    },
    infoText: {
        fontSize: 16,
        fontFamily: 'Nunito_400Regular',
        marginBottom: 8,
        lineHeight: 24,
    },
    infoLabel: {
        color: '#D37A7C',
    },
    infoValue: {
        color: '#6F4E37',
        fontWeight: '600',
    },
    medicationName: {
        fontSize: 16,
        fontFamily: 'Nunito_600SemiBold',
        color: '#495057',
        marginBottom: 8,
    },
});


export default PawscriptionModal;
