import React, { useState, useEffect } from 'react';
import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    Image,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacity,
    FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiGetBusinessById } from '../../services/api';

const formatOperationHours = (hoursObject) => {
    if (!hoursObject || typeof hoursObject !== 'object') {
        return 'Not available';
    }
    return Object.entries(hoursObject)
        .map(([day, hours]) => {
            const formattedDay = day.charAt(0).toUpperCase() + day.slice(1);
            return `${formattedDay}: ${hours || 'Closed'}`;
        })
        .join('\n'); 
};


const InfoRow = ({ icon, text }) => (
    <View style={styles.infoRow}>
        <Ionicons name={icon} size={22} color="#555" style={styles.infoIcon} />
        <Text style={styles.infoText}>{text || 'N/A'}</Text>
    </View>
);

const ProductCard = ({ product }) => (
    <View style={styles.productCard}>
        <Image source={{ uri: product.imageUrl }} style={styles.productImage} />
        <Text style={styles.productName}>{product.name}</Text>
        <Text style={styles.productPrice}>${product.price.toFixed(2)}</Text>
    </View>
);

const BusinessDetailScreen = ({ route, navigation }) => {
    const { businessId } = route.params;

    const [business, setBusiness] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchBusinessData = async () => {
            if (!businessId) {
                setError('Business ID not provided.');
                setIsLoading(false);
                return;
            }
            try {
                setIsLoading(true);
                const data = await apiGetBusinessById(businessId);
                setBusiness(data);
                setError(null);
            } catch (err) {
                setError(err.message || 'Failed to fetch business details.');
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchBusinessData();
    }, [businessId]);

    if (isLoading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#8A5B45" />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (!business) {
        return (
            <View style={styles.centered}>
                <Text>No business data found.</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color="#333" />
                    </TouchableOpacity>
                </View>

                <View style={styles.infoContainer}>
                    <Image
                        source={{ uri: business.logoUrl }}
                        style={styles.logo}
                    />
                    <Text style={styles.businessName}>{business.businessName}</Text>
                    <Text style={styles.tagline}>{business.tagline}</Text>
                    <View style={styles.ratingContainer}>
                        <Ionicons name="star" size={16} color="#FFC107" />
                        <Text style={styles.ratingText}>{business.rating} • {business.reviewCount} reviews</Text>
                    </View>
                </View>

                <View style={styles.detailsContainer}>
                    <Text style={styles.sectionTitle}>About</Text>
                    <Text style={styles.aboutText}>{business.about}</Text>
                    <View style={styles.divider} />
                    <InfoRow icon="location-outline" text={business.address} />
                    <InfoRow icon="time-outline" text={formatOperationHours(business.operationHours)} />
                    <InfoRow icon="call-outline" text={business.phoneNumber} />
                </View>

                <View style={styles.detailsContainer}>
                    <Text style={styles.sectionTitle}>Featured Products</Text>
                    <FlatList
                        data={business.products}
                        renderItem={({ item }) => <ProductCard product={item} />}
                        keyExtractor={(item) => item.id.toString()}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingVertical: 10 }}
                        ListEmptyComponent={<Text style={{color: '#888'}}>No products available.</Text>}
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F8F8',
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        color: 'red',
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 10,
    },
    backButtonText: {
        color: '#8A5B45',
        fontSize: 16,
        fontWeight: 'bold',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    backButton: {
        padding: 5,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        flex: 1,
        textAlign: 'center',
        marginHorizontal: 10,
    },
    infoContainer: {
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 20,
    },
    logo: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#EFEBEA',
        marginBottom: 16,
        borderWidth: 2,
        borderColor: 'white',
    },
    businessName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    tagline: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginBottom: 8,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ratingText: {
        marginLeft: 6,
        fontSize: 14,
        color: '#555',
    },
    detailsContainer: {
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 12,
    },
    aboutText: {
        fontSize: 15,
        lineHeight: 22,
        color: '#555',
    },
    divider: {
        height: 1,
        backgroundColor: '#EAEAEA',
        marginVertical: 20,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'flex-start', 
        marginBottom: 16,
    },
    infoIcon: {
        marginRight: 16,
        marginTop: 2,
    },
    infoText: {
        fontSize: 15,
        color: '#555',
        flex: 1, 
        lineHeight: 22, 
    },
    productCard: {
        width: 150,
        marginRight: 16,
        backgroundColor: 'white',
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#eee'
    },
    productImage: {
        width: '100%',
        height: 120,
        backgroundColor: '#F0F0F0',
    },
    productName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginTop: 8,
        marginHorizontal: 10,
    },
    productPrice: {
        fontSize: 14,
        color: '#8A5B45',
        fontWeight: 'bold',
        margin: 10,
    },
});

export default BusinessDetailScreen;