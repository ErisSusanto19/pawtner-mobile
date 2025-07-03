import React from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import TopBarProducts from '../../components/TopBar/TopBarProducts';

const colors = {
    primaryText: '#6F4E37',
    secondaryText: '#495057',
    star: '#E98074',
    button: '#E98074', 
    buttonText: '#6F4E37',
    background: '#F8F9FA',
    link: '#D37A7C' 
};

const StarRating = ({ rating }) => {
    const totalStars = 5;
    const fullStars = Math.floor(rating);
    const emptyStars = totalStars - Math.ceil(rating);
    const halfStar = (rating % 1 !== 0);

    return (
        <View style={styles.starContainer}>
            {[...Array(fullStars)].map((_, i) => <Ionicons key={`full_${i}`} name="star" size={20} color={colors.star} />)}
            {halfStar && <Ionicons name="star-half-sharp" size={20} color={colors.star} />}
            {[...Array(emptyStars)].map((_, i) => <Ionicons key={`empty_${i}`} name="star-outline" size={20} color={colors.star} />)}
        </View>
    );
};

const ServiceDetailScreen = ({ route, navigation }) => { 
    // Menggunakan 'service' sebagai nama parameter
    const { service } = route.params;

    const handleBackPress = () => navigation.goBack();
    const handleCartPress = () => console.log("Cart button pressed"); // Fungsi ini bisa disesuaikan
    const handleViewComments = () => console.log("Navigating to comments for service:", service.id);
    const handleBooking = () => console.log("Booking service:", service.id);

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView style={styles.scrollContainer}>
                <TopBarProducts onBackPress={handleBackPress} onCartPress={handleCartPress} />

                <View style={styles.container}>
                    <Image
                        source={service.image} 
                        style={styles.productImage}
                    />
                    <Text style={styles.title}>{service.name}</Text>
                    <Text style={styles.description}>{service.description}</Text>

                    <View style={styles.priceContainer}>
                        <Text style={styles.label}>Price</Text>
                        <Text style={styles.price}>${service.price.toFixed(2)}</Text>
                    </View>

                    <View style={styles.detailsRow}>
                        <View>
                            {/* Pastikan service memiliki properti ratingCount & rating */}
                            <Text style={styles.label}>Rating <Text style={styles.boldText}>{service.ratingCount}</Text></Text>
                            <StarRating rating={service.rating} />
                        </View>
                        <View style={styles.commentsContainer}>
                             {/* Pastikan service memiliki properti commentCount */}
                            <Text style={styles.label}>Comments <Text style={styles.boldText}>{service.commentCount}</Text></Text>
                            <TouchableOpacity onPress={handleViewComments}>
                                <Text style={styles.viewAll}>View all</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Tombol diubah menjadi 'Book Now' */}
                    <TouchableOpacity style={styles.bookButton} onPress={handleBooking}>
                        <Text style={styles.bookButtonText}>Book Now</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.background,
    },
    scrollContainer: {
        flex: 1,
    },
    container: {
        paddingHorizontal: 24,
    },
    productImage: {
        width: '100%',
        height: 340,
        borderRadius: 16,
        resizeMode: 'cover',
        marginVertical: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: colors.primaryText,
        marginBottom: 8,
    },
    description: {
        fontSize: 16,
        color: colors.secondaryText,
        lineHeight: 22,
    },
    priceContainer: {
        marginTop: 24,
    },
    label: {
        fontSize: 16,
        color: colors.secondaryText,
        marginBottom: 4,
    },
    price: {
        fontSize: 26,
        fontWeight: 'bold',
        color: colors.primaryText,
    },
    detailsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: 24,
    },
    boldText: {
        fontWeight: 'bold',
        color: colors.primaryText
    },
    starContainer: {
        flexDirection: 'row',
        marginTop: 6,
    },
    commentsContainer: {
        alignItems: 'flex-end',
    },
    viewAll: {
        fontSize: 16,
        color: colors.link,
        fontWeight: 'bold',
        marginTop: 6,
    },
    // Mengganti nama style untuk kejelasan (opsional, tapi disarankan)
    bookButton: {
        backgroundColor: colors.button,
        paddingVertical: 18,
        borderRadius: 30, 
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 40,
        marginBottom: 30,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.15,
        shadowRadius: 3.84,
        elevation: 5,
    },
    bookButtonText: {
        color: colors.buttonText,
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default ServiceDetailScreen;