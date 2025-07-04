import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';

const petsData = [
    {
        id: '1',
        name: 'Buddy',
        species: 'Dog',
        age: '3 years old',
        image: require('../../../assets/dog.jpg'),
    },
    {
        id: '2',
        name: 'Whiskers',
        species: 'Cat',
        age: '5 years old',
        image: require('../../../assets/cat.jpg'),
    },
    {
        id: '3',
        name: 'Chirpy',
        species: 'Bird',
        age: '1 year old',
        image: require('../../../assets/dog.jpg'),
    },
    {
        id: '3',
        name: 'Whiskers',
        species: 'Cat',
        age: '5 years old',
        image: require('../../../assets/cat.jpg'),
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
                <Text style={styles.headerTitle}>My Pets</Text>
                <TouchableOpacity onPress={() => navigation.navigate('AddPet')}>
                <Icon name="add" size={32} color="#333" />
                </TouchableOpacity>
            </View>
            <FlatList
                data={petsData}
                renderItem={({ item }) => <PetItem pet={item} />}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContainer}
                ListEmptyComponent={renderEmptyState}
            />
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    listContainer: {
        paddingHorizontal: 20,
    },
    petItemContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    petImage: {
        width: 80,
        height: 80,
        borderRadius: 12,
    },
    petInfo: {
        marginLeft: 15,
    },
    petName: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    petDetails: {
        fontSize: 14,
        color: '#666',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100,
    },
    emptyText: {
        fontSize: 18,
        marginBottom: 20,
    },
    addButton: {
        backgroundColor: '#007bff',
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default MyPetScreen;