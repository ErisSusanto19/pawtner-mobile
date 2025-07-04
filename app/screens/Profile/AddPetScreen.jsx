import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../../constants/colors';

const AddPetScreen = ({ navigation }) => {
    const [petImage, setPetImage] = useState(null);

    const handleChoosePhoto = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
        });

        if (!result.canceled) {
        setPetImage(result.assets[0].uri);
        }
    };

    const handleSave = () => {
        console.log('Pet data saved!');
        navigation.goBack();
    };

    return (
        <SafeAreaView style={styles.safeArea}>
        <ScrollView>
            <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Icon name="close" size={24} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Add Pet</Text>
            <View style={{ width: 24 }} />
            </View>

            <View style={styles.container}>
            <TouchableOpacity onPress={handleChoosePhoto} style={styles.imageUploader}>
                {petImage ? (
                <Image source={{ uri: petImage }} style={styles.petImage} />
                ) : (
                <Icon name="camera" size={40} color="#ccc" />
                )}
            </TouchableOpacity>
            
            <Text style={styles.label}>Pet Name</Text>
            <TextInput placeholder="Enter pet's name" style={styles.input} />

            <Text style={styles.label}>Species</Text>
            <TextInput placeholder="Select species" style={styles.input} />

            <Text style={styles.label}>Breed</Text>
            <TextInput placeholder="Enter breed" style={styles.input} />
            
            <View style={styles.genderContainer}>
                <TouchableOpacity style={styles.genderButton}>
                <Text>Male</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.genderButton}>
                <Text>Female</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.label}>Birth Date</Text>
            <TextInput placeholder="Select date" style={styles.input} />

            <Text style={styles.label}>Special Notes</Text>
            <TextInput
                placeholder="Any special notes about your pet"
                style={[styles.input, styles.textArea]}
                multiline
            />

            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            </View>
        </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.appBackground,
        marginTop: 30,
    },
    container: {
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    imageUploader: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: colors.appBackground,
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        marginBottom: 20,
    },
    petImage: {
        width: '100%',
        height: '100%',
        borderRadius: 60,
    },
    label: {
        fontSize: 16,
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: colors.placeholder,
        borderRadius: 8,
        padding: 12,
        marginBottom: 16,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    genderContainer: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    genderButton: {
        borderWidth: 1,
        borderColor: colors.buttonSecondaryText,
        borderRadius: 20,
        paddingVertical: 10,
        paddingHorizontal: 20,
        marginRight: 10,
    },
    saveButton: {
        backgroundColor: colors.buttonPrimaryBg,
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 10,
    },
    saveButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    cancelButton: {
        backgroundColor: colors.textSecondary,
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#000',
    }
});

export default AddPetScreen;