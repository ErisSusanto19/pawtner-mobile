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
import { colors } from '../../constants/colors';
import { formatRupiah } from '../../utils/formatters';

const OperatingHours = ({ hours }) => {
    if (!hours || typeof hours !== 'object' || Object.keys(hours).length === 0) {
        return <Text style={styles.infoText}>Not available</Text>;
    }

    const weekDays = [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
    ];

    return (
        <View style={styles.hoursContainer}>
        {weekDays.map((day) => (
            <View key={day} style={styles.hoursRow}>
            <Text style={styles.dayText}>{day}</Text>
            <Text
                style={[
                styles.hoursText,
                !hours[day.toLowerCase()] && styles.hoursTextClosed,
                ]}
            >
                {hours[day.toLowerCase()] || 'Closed'}
            </Text>
            </View>
        ))}
        </View>
    );
};

const InfoRow = ({ icon, text, children }) => (
    <View style={styles.infoRow}>
        <Ionicons name={icon} size={22} color="#555" style={styles.infoIcon} />
        {text ? <Text style={styles.infoText}>{text}</Text> : children}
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
            {business.tagline && <Text style={styles.tagline}>{business.tagline}</Text>}
            {business.rating && (
            <View style={styles.ratingContainer}>
                <Ionicons name="star" size={16} color="#FFC107" />
                <Text style={styles.ratingText}>
                {business.rating} • {business.reviewCount} reviews
                </Text>
            </View>
            )}
        </View>

        <View style={styles.detailsContainer}>
            {business.about && (
            <>
                <Text style={styles.sectionTitle}>About</Text>
                <Text style={styles.aboutText}>{business.about}</Text>
                <View style={styles.divider} />
            </>
            )}

            {business.address && (
            <InfoRow icon="location-outline" text={business.address} />
            )}

            <InfoRow icon="time-outline">
            <OperatingHours hours={business.operationHours} />
            </InfoRow>

            {business.phoneNumber && (
            <InfoRow icon="call-outline" text={business.phoneNumber} />
            )}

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
            {products.length > 0 && (
                <View style={styles.listContainer}>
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
                />
                </View>
            )}

            {services.length > 0 && (
                <View style={styles.listContainer}>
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
                />
                </View>
            )}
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
    container: { flex: 1, backgroundColor: colors.appBackground },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: colors.appBackground,
    },
    itemsLoadingContainer: { padding: 40, alignItems: 'center' },
    errorText: {
        color: colors.alertNegative,
        fontSize: 16,
        fontFamily: 'Nunito_600SemiBold',
        textAlign: 'center',
        marginBottom: 10,
    },
    backButtonText: {
        color: colors.textLink,
        fontSize: 16,
        fontFamily: 'Nunito_700Bold',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: colors.appBackground,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.buttonSecondaryBg,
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
        backgroundColor: colors.inputBackground,
        marginBottom: 16,
        borderWidth: 2,
        borderColor: colors.appBackground,
    },
    businessName: {
        fontSize: 24,
        color: colors.textTitle,
        fontFamily: 'Besley_700Bold',
        marginBottom: 4,
    },
    tagline: {
        fontSize: 14,
        color: colors.textPrimary,
        fontFamily: 'Nunito_500Medium',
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
        color: colors.textSecondary,
        fontFamily: 'Nunito_400Regular',
    },
    detailsContainer: {
        paddingHorizontal: 24,
        marginBottom: 16,
    },
    listContainer: {
        paddingLeft: 24,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 20,
        color: colors.textTitle,
        fontFamily: 'Besley_600SemiBold',
        marginBottom: 16,
    },
    aboutText: {
        fontSize: 15,
        lineHeight: 24,
        color: colors.textPrimary,
        fontFamily: 'Nunito_400Regular',
    },
    divider: {
        height: 1,
        backgroundColor: colors.inputBackground,
        marginVertical: 24,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    infoIcon: {
        marginRight: 18,
        marginTop: 2,
    },
    infoText: {
        fontSize: 15,
        color: colors.textPrimary,
        flex: 1,
        lineHeight: 24,
        fontFamily: 'Nunito_400Regular',
    },
    hoursContainer: {
        flex: 1,
    },
    hoursRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    dayText: {
        fontSize: 15,
        color: colors.textPrimary,
        fontFamily: 'Nunito_500Medium',
    },
    hoursText: {
        fontSize: 15,
        color: colors.textPrimary,
        fontFamily: 'Nunito_600SemiBold',
    },
    hoursTextClosed: {
        color: colors.textSecondary,
        fontFamily: 'Nunito_400Regular',
    },
    card: {
        width: 150,
        marginRight: 16,
        backgroundColor: 'white',
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.inputBackground,
        paddingBottom: 10,
    },
    cardImage: {
        width: '100%',
        height: 120,
        backgroundColor: colors.inputBackground,
    },
    cardName: {
        fontSize: 14,
        color: colors.textPrimary,
        fontFamily: 'Nunito_600SemiBold',
        marginTop: 8,
        marginHorizontal: 10,
        minHeight: 34,
    },
    cardPrice: {
        fontSize: 14,
        color: colors.textBrown,
        fontFamily: 'Nunito_700Bold',
        marginTop: 4,
        marginHorizontal: 10,
    },
    emptyText: {
        color: colors.textSecondary,
        fontFamily: 'Nunito_400Regular',
        paddingLeft: 24,
    },
});

export default BusinessDetailScreen;