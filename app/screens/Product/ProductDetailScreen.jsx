import React from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import TopBar from '../../components/TopBar/TopBar';
import CartIconWithBadge from '../../components/TopBar/CartIconWithBadge';
import { useCart } from '../../context/CartContext';
import { colors } from '../../constants/colors';

const StarRating = ({ rating }) => {
    const totalStars = 5;
    const fullStars = Math.floor(rating);
    const emptyStars = totalStars - Math.ceil(rating);
    const halfStar = (rating % 1 !== 0);

    return (
        <View style={styles.starContainer}>
            {[...Array(fullStars)].map((_, i) => <Ionicons key={`full_${i}`} name="star" size={20} color={colors.accent} />)}
            {halfStar && <Ionicons name="star-half-sharp" size={20} color={colors.accent} />}
            {[...Array(emptyStars)].map((_, i) => <Ionicons key={`empty_${i}`} name="star-outline" size={20} color={colors.accent} />)}
        </View>
    );
};

const ProductDetailScreen = ({ route, navigation }) => { 
    const { product } = route.params;
    const { addToCart, cartItemCount } = useCart();

    const handleBackPress = () => navigation.goBack();
    const handleCartPress = () => navigation.navigate('Cart');
    const handleViewComments = () => console.log("Navigating to comments for product:", product.id);

    return (
        <View style={styles.safeArea}>
            <TopBar
                leftComponent={
                    <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
                    </TouchableOpacity>
                }
                centerComponent={
                    <Text style={styles.headerTitle}>Merchant Petshop</Text>
                }
                rightComponent={
                    <CartIconWithBadge 
                        onPress={handleCartPress} 
                        itemCount={cartItemCount} 
                    />
                }
            />
            <ScrollView style={styles.scrollContainer}>
                <View style={styles.container}>
                    <Image
                        source={product.image} 
                        style={styles.productImage}
                    />
                    <Text style={styles.title}>{product.name}</Text>
                    <Text style={styles.description}>{product.description}</Text>

                    <View style={styles.priceContainer}>
                        <Text style={styles.label}>Price</Text>
                        <Text style={styles.price}>${product.price.toFixed(2)}</Text>
                    </View>

                    <View style={styles.detailsRow}>
                        <View>
                            <Text style={styles.label}>Rating <Text style={styles.boldText}>{product.ratingCount}</Text></Text>
                            <StarRating rating={product.rating} />
                        </View>
                        <View style={styles.commentsContainer}>
                            <Text style={styles.label}>Comments <Text style={styles.boldText}>{product.commentCount}</Text></Text>
                            <TouchableOpacity onPress={handleViewComments}>
                                <Text style={styles.viewAll}>View all</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <TouchableOpacity style={styles.addButton} onPress={() => addToCart(product)}>
                        <Text style={styles.addButtonText}>Add to cart</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.appBackground,
    },
    scrollContainer: {
        flex: 1,
    },
    backButton: {
        backgroundColor: colors.buttonSecondaryBg, 
        borderRadius: 20, 
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 22, 
        fontWeight: "600", 
        color: colors.textBrown, 
        fontFamily: "Besley_600SemiBold"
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
        color: colors.textBrown,
        marginBottom: 8,
    },
    description: {
        fontSize: 16,
        color: colors.textPrimary,
        lineHeight: 22,
    },
    priceContainer: {
        marginTop: 24,
    },
    label: {
        fontSize: 16,
        color: colors.textPrimary,
        marginBottom: 4,
    },
    price: {
        fontSize: 26,
        fontWeight: 'bold',
        color: colors.textBrown,
    },
    detailsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: 24,
    },
    boldText: {
        fontWeight: 'bold',
        color: colors.textPrimary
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
        color: colors.textLink,
        fontWeight: 'bold',
        marginTop: 6,
    },
    addButton: {
        backgroundColor: colors.buttonPrimaryBg,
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
    addButtonText: {
        color: colors.buttonPrimaryText,
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default ProductDetailScreen;