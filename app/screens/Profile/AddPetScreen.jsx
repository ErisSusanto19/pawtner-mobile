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
    const [gender, setGender] = useState(null);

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
        console.log('Pet data saved!', { petImage, gender });
        navigation.goBack();
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Icon name="arrow-back" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Pets</Text>
                <View style={{ width: 24 }} />
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.container}>
                    <TouchableOpacity onPress={handleChoosePhoto} style={styles.imageUploader}>
                        {petImage ? (
                        <Image source={{ uri: petImage }} style={styles.petImage} />
                        ) : (
                        <View style={styles.imagePlaceholder}>
                            <Icon name="add" size={48} color={colors.textSecondary} />
                        </View>
                        )}
                    </TouchableOpacity>
                    
                    <Text style={styles.label}>Pet Name</Text>
                    <TextInput placeholder="Enter pet's name" style={styles.input} />

                    <Text style={styles.label}>Species</Text>
                    <TextInput placeholder="Select species" style={styles.input} />

                    <Text style={styles.label}>Breed</Text>
                    <TextInput placeholder="Enter breed" style={styles.input} />
                    
                    <Text style={styles.label}>Gender</Text>
                    <View style={styles.genderContainer}>
                        <TouchableOpacity 
                            style={[styles.genderButton, gender === 'male' && styles.genderButtonActive]}
                            onPress={() => setGender('male')}
                        >
                            <Text style={[styles.genderButtonText, gender === 'male' && styles.genderButtonTextActive]}>Male</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={[styles.genderButton, gender === 'female' && styles.genderButtonActive]}
                            onPress={() => setGender('female')}
                        >
                            <Text style={[styles.genderButtonText, gender === 'female' && styles.genderButtonTextActive]}>Female</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.label}>Birth Date</Text>
                    <TextInput placeholder="Select date (DD-MM-YYYY)" style={styles.input} />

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
        paddingTop: 10, 
    },
    container: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: colors.inputBorder,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.textPrimary,
    },
    imageUploader: {
        width: 120,
        height: 120,
        borderRadius: 60,
        alignSelf: 'center',
        marginBottom: 30,
        marginTop: 20,
        overflow: 'hidden', 
    },
    imagePlaceholder: {
        width: '100%',
        height: '100%',
        borderRadius: 60,
        backgroundColor: colors.buttonSecondaryBg, 
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: colors.inputBorder,
        borderStyle: 'dashed',
    },
    petImage: {
        width: '100%',
        height: '100%',
        borderRadius: 60,
    },
    label: {
        fontSize: 16,
        color: colors.textPrimary,
        marginBottom: 8,
        fontWeight: '600',
    },
    input: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: colors.inputBorder,
        borderRadius: 8,
        padding: 12,
        marginBottom: 20,
        fontSize: 16,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    genderContainer: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    genderButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: colors.inputBorder,
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        marginRight: 10,
        backgroundColor: '#FFFFFF',
    },
    genderButtonText: {
        color: colors.textPrimary,
        fontWeight: '600',
    },
    genderButtonActive: {
        backgroundColor: colors.accent,
        borderColor: colors.accent,
    },
    genderButtonTextActive: {
        color: '#FFFFFF',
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
        fontSize: 16,
    },
    cancelButton: {
        backgroundColor: 'transparent', 
        borderRadius: 8,
        alignItems: 'center',
        paddingVertical: 10,
    },
    cancelButtonText: {
        color: colors.textSecondary,
        fontWeight: 'bold',
    }
});

export default AddPetScreen;