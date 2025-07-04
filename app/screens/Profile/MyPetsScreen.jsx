import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../../constants/colors';
import PetDetailsModal from '../../components/modals/PetDetailsModal';

const petsData = [
    {
        id: '1',
        name: 'Buddy',
        species: 'Dog',
        breed: 'Golden Retriever',
        gender: 'Male',
        age: '3 years old',
        birthDate: '15-01-2022',
        image: require('../../../assets/dog.jpg'),
    },
    {
        id: '2',
        name: 'Whiskers',
        species: 'Cat',
        breed: 'Domestic Shorthair',
        gender: 'Female',
        age: '5 years old',
        birthDate: '20-05-2020',
        image: require('../../../assets/cat.jpg'),
    },
    {
        id: '3',
        name: 'Chirpy',
        species: 'Bird',
        breed: 'Cockatiel',
        gender: 'Male',
        age: '1 year old',
        birthDate: '10-11-2023',
        image: require('../../../assets/dog.jpg'),
    },
];

const PetItem = ({ pet }) => (
    <View style={styles.petItemContainer}>
        <Image source={pet.image} style={styles.petImage} />
        <View style={styles.petInfo}>
            <Text style={styles.petName}>{pet.name}</Text>
            <Text style={styles.petDetails}>{pet.species} • {pet.age}</Text>
        </View>
    </View>
);

const MyPetScreen = () => {
    const navigation = useNavigation();

    const [isModalVisible, setModalVisible] = useState(false);
    const [selectedPet, setSelectedPet] = useState(null);

    const handlePetPress = (pet) => {
        setSelectedPet(pet);
        setModalVisible(true);
    };

    const handleCloseModal = () => {
        setModalVisible(false);
        setSelectedPet(null);
    };

    const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Belum ada hewan peliharaan</Text>
        <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('AddPet')}
        >
            <Icon name="add" size={32} color="#fff" />
        </TouchableOpacity>
    </View>
    )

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
                data={petsData}
                renderItem={({ item }) => (
                    <TouchableOpacity onPress={() => handlePetPress(item)}>
                        <PetItem pet={item} />
                    </TouchableOpacity>
                )}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContainer}
                ListEmptyComponent={renderEmptyState}
            />

            <PetDetailsModal
                visible={isModalVisible}
                onClose={handleCloseModal}
                pet={selectedPet}
            />
        </SafeAreaView>
    )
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
    petImage: {
        width: 80,
        height: 80,
        borderRadius: 12,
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