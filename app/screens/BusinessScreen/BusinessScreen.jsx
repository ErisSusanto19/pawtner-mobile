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
import {
    apiGetBusinessById,
    apiGetAllProducts,
    apiGetAllServices,
} from '../../services/api';
import { formatRupiah } from '../../utils/formatters';

const formatOperationHours = (hoursObject) => {
    if (!hoursObject || typeof hoursObject !== 'object') return 'Not available';
    return Object.entries(hoursObject)
        .map(
        ([day, hours]) =>
            `${day.charAt(0).toUpperCase() + day.slice(1)}: ${hours || 'Closed'}`
        )
        .join('\n');
};

const InfoRow = ({ icon, text }) => (
  <View style={styles.infoRow}>
    <Ionicons name={icon} size={22} color="#555" style={styles.infoIcon} />
    <Text style={styles.infoText}>{text || 'N/A'}</Text>
  </View>
);

const ProductCard = ({ product, onPress }) => (
    <TouchableOpacity style={styles.card} onPress={onPress}>
        <Image source={{ uri: product.imageUrl }} style={styles.cardImage} />
        <Text style={styles.cardName} numberOfLines={2}>
        {product.name}
        </Text>
        <Text style={styles.cardPrice}>{formatRupiah(product.price)}</Text>
    </TouchableOpacity>
);

const ServiceCard = ({ service, onPress }) => (
    <TouchableOpacity style={styles.card} onPress={onPress}>
        <Image source={{ uri: service.imageUrl }} style={styles.cardImage} />
        <Text style={styles.cardName} numberOfLines={2}>
        {service.name}
        </Text>
        <Text style={styles.cardPrice}>{formatRupiah(service.price)}</Text>
    </TouchableOpacity>
);

const BusinessDetailScreen = ({ route, navigation }) => {
    const { businessId } = route.params;

    const [business, setBusiness] = useState(null);
    const [products, setProducts] = useState([]);
    const [services, setServices] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isItemsLoading, setIsItemsLoading] = useState(true);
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
            setIsItemsLoading(true);

            const businessData = await apiGetBusinessById(businessId);
            setBusiness(businessData);

            const [productsResponse, servicesResponse] = await Promise.all([
            apiGetAllProducts({ businessId }),
            apiGetAllServices({ businessId }),
            ]);

            setProducts(productsResponse.content || []);
            setServices(servicesResponse.content || []);
            setError(null);
        } catch (err) {
            setError(err.message || 'Failed to fetch details.');
            console.error(err);
        } finally {
            setIsLoading(false);
            setIsItemsLoading(false);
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

    const renderContent = () => (
        <>
        <View style={styles.infoContainer}>
            <Image source={{ uri: business.businessImageUrl }} style={styles.logo} />
            <Text style={styles.businessName}>{business.businessName}</Text>
            <Text style={styles.tagline}>{business.tagline}</Text>
            <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color="#FFC107" />
            <Text style={styles.ratingText}>
                {business.rating} • {business.reviewCount} reviews
            </Text>
            </View>
        </View>

        <View style={styles.detailsContainer}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.aboutText}>{business.about}</Text>
            <View style={styles.divider} />
            
            <InfoRow icon="location-outline" text={business.address} />
            
            <InfoRow
            icon="time-outline"
            text={formatOperationHours(business.operationHours)}
            />
            
            <InfoRow icon="call-outline" text={business.phoneNumber} />

            {business.hasEmergencyServices && business.emergencyPhoneNumber && (
            <InfoRow
                icon="alert-circle-outline"
                text={business.emergencyPhoneNumber}
            />
            )}
        </View>

        {isItemsLoading ? (
            <View style={styles.itemsLoadingContainer}>
            <ActivityIndicator color="#8A5B45" />
            </View>
        ) : (
            <>
            <View style={styles.detailsContainer}>
                <Text style={styles.sectionTitle}>Featured Products</Text>
                <FlatList
                data={products}
                renderItem={({ item }) => (
                    <ProductCard
                    product={item}
                    onPress={() =>
                        navigation.navigate('ProductDetailScreen', { product: item })
                    }
                    />
                )}
                keyExtractor={(item) => `product-${item.id}`}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingVertical: 10 }}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>No products available.</Text>
                }
                />
            </View>

            <View style={styles.detailsContainer}>
                <Text style={styles.sectionTitle}>Available Services</Text>
                <FlatList
                data={services}
                renderItem={({ item }) => (
                    <ServiceCard
                    service={item}
                    onPress={() =>
                        navigation.navigate('ServiceDetailScreen', { service: item })
                    }
                    />
                )}
                keyExtractor={(item) => `service-${item.id}`}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingVertical: 10 }}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>No services available.</Text>
                }
                />
            </View>
            </>
        )}
        </>
    );

    return (
        <SafeAreaView style={styles.container}>
        <View style={styles.header}>
            <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            >
            <Ionicons name="arrow-back" size={24} color="#495057" />
            </TouchableOpacity>
        </View>
        <ScrollView showsVerticalScrollIndicator={false}>
            {renderContent()}
        </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F8F8' },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    itemsLoadingContainer: { padding: 40, alignItems: 'center' },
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
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#E9ECEF',
        justifyContent: 'center',
        alignItems: 'center',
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
    card: {
        width: 150,
        marginRight: 16,
        backgroundColor: 'white',
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#eee',
        paddingBottom: 10,
    },
    cardImage: {
        width: '100%',
        height: 120,
        backgroundColor: '#F0F0F0',
    },
    cardName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginTop: 8,
        marginHorizontal: 10,
        minHeight: 34,
    },
    cardPrice: {
        fontSize: 14,
        color: '#8A5B45',
        fontWeight: 'bold',
        marginTop: 4,
        marginHorizontal: 10,
    },
    emptyText: {
        color: '#888',
    },
});

export default BusinessDetailScreen;