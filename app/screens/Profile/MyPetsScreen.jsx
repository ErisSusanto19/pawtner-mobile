import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../../constants/colors';
import PetDetailsModal from '../../components/modals/PetDetailsModal';
import { usePets } from '../../context/PetContext';

const PetItem = ({ pet }) => (
    <View style={styles.petItemContainer}>
        <View style={styles.petImageContainer}>
            {pet.image_url ? (
                <Image source={{ uri: pet.image_url }} style={styles.petImage} />
            ) : (
                <Icon name="paw-outline" size={40} color={colors.textSecondary} />
            )}
        </View>
        <View style={styles.petInfo}>
            <Text style={styles.petName}>{pet.name}</Text>
            <Text style={styles.petDetails}>{pet.species} • {pet.breed}</Text>
        </View>
    </View>
);

const MyPetScreen = () => {
    const navigation = useNavigation();
    const { pets, isLoading } = usePets();

    const [isModalVisible, setModalVisible] = useState(false);
    const [selectedPet, setSelectedPet] = useState(null);

    const handlePetPress = (pet) => {
        const fullPetDetails = { ...pet, birthDate: pet.birth_date };
        setSelectedPet(fullPetDetails);
        setModalVisible(true);
    };

    const handleCloseModal = () => {
        setModalVisible(false);
        setSelectedPet(null);
    };

    const renderEmptyState = () => (
        <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>You haven't added any pets yet.</Text>
            <TouchableOpacity
                style={styles.addButton}
                onPress={() => navigation.navigate('AddPet')}
            >
                <Icon name="add" size={32} color="#fff" />
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.headerButton} onPress={() => navigation.goBack()}>
                    <Icon name="arrow-back" size={24} color={colors.iconBrown} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Pets</Text>
                <TouchableOpacity style={styles.headerButton} onPress={() => navigation.navigate('AddPet')}>
                    <Icon name="add" size={28} color={colors.iconBrown} />
                </TouchableOpacity>
            </View>
            <FlatList
                data={pets}
                renderItem={({ item }) => (
                    <TouchableOpacity onPress={() => handlePetPress(item)}>
                        <PetItem pet={item} />
                    </TouchableOpacity>
                )}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContainer}
                ListEmptyComponent={!isLoading && renderEmptyState}
            />

            <PetDetailsModal
                visible={isModalVisible}
                onClose={handleCloseModal}
                pet={selectedPet}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.appBackground,
        paddingTop: 5,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 16,
        backgroundColor: colors.appBackground
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.textBrown
    },
    headerButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: colors.buttonSecondaryBg,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContainer: {
        paddingHorizontal: 16,
        paddingTop: 10,
        flexGrow: 1
    },
    petItemContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 12
    },
    petImageContainer: {
        width: 80,
        height: 80,
        borderRadius: 12,
        backgroundColor: colors.buttonSecondaryBg,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden'
    },
    petImage: {
        width: '100%',
        height: '100%',
    },
    petInfo: {
        marginLeft: 15,
        flex: 1
    },
    petName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.textPrimary
    },
    petDetails: {
        fontSize: 14,
        color: colors.textSecondary,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 30,
    },
    emptyText: {
        fontSize: 20,
        marginBottom: 20,
        fontWeight: "bold",
        color: colors.textPrimary,
    },
    addButton: {
        backgroundColor: colors.buttonPrimaryBg,
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default MyPetScreen;