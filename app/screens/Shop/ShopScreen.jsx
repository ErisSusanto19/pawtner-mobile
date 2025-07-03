import React, { useState, useCallback, useMemo } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    FlatList,
    TouchableOpacity,
    Image,
    RefreshControl,
    SafeAreaView,
} from "react-native";
import TopBar from "../../components/TopBar/TopBar";
import CartIconWithBadge from "../../components/TopBar/CartIconWithBadge";
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useCart } from "../../context/CartContext";
import { colors } from "../../constants/colors";

const productsData = [
    { id: 'p1', type: 'product', name: 'Premium Dog Food', price: 29.99, image: require('../../../assets/premium-dog-food.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "High-quality, nutrient-rich dog food for all breeds." },
    { id: 'p2', type: 'product', name: 'Food Puppy', price: 14.99, image: require('../../../assets/food-puppy.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "A refreshing bath and brush service for your furry friend." },
    { id: 'p3', type: 'product', name: 'Premium Dog Food', price: 29.99, image: require('../../../assets/premium-dog-food.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "High-quality, nutrient-rich dog food for all breeds." },
    { id: 'p4', type: 'product', name: 'Food Puppy', price: 14.99, image: require('../../../assets/food-puppy.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "A refreshing bath and brush service for your furry friend." },
    { id: 'p5', type: 'product', name: 'Premium Dog Food', price: 29.99, image: require('../../../assets/premium-dog-food.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "High-quality, nutrient-rich dog food for all breeds." },
    { id: 'p6', type: 'product', name: 'Food Puppy', price: 14.99, image: require('../../../assets/food-puppy.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "A refreshing bath and brush service for your furry friend." },
    { id: 'p7', type: 'product', name: 'Whiskas', price: 29.99, image: require('../../../assets/whiskas.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "High-quality, nutrient-rich dog food for all breeds." },
    { id: 'p8', type: 'product', name: 'Whiskas', price: 14.99, image: require('../../../assets/whiskas.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "A refreshing bath and brush service for your furry friend." },
];

const servicesData = [
    { id: 's1', type: 'service', name: 'Full Grooming', price: 80.00, image: require('../../../assets/full-grooming.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "High-quality, nutrient-rich dog food for all breeds." },
    { id: 's2', type: 'service', name: 'Bath & Brush', price: 50.00, image: require('../../../assets/bath-brush.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "High-quality, nutrient-rich dog food for all breeds." },
    { id: 's3', type: 'service', name: 'Nail Clipping', price: 25.00, image: require('../../../assets/nail-clipping.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "High-quality, nutrient-rich dog food for all breeds." },
    { id: 's4', type: 'service', name: 'Full Grooming', price: 80.00, image: require('../../../assets/full-grooming.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "High-quality, nutrient-rich dog food for all breeds." },
    { id: 's5', type: 'service', name: 'Bath & Brush', price: 50.00, image: require('../../../assets/bath-brush.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "High-quality, nutrient-rich dog food for all breeds." },
    { id: 's6', type: 'service', name: 'Nail Clipping', price: 25.00, image: require('../../../assets/nail-clipping.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "High-quality, nutrient-rich dog food for all breeds."  },
];

const ProductCard = ({ item, onPress }) => (
    <TouchableOpacity style={styles.cardContainer} onPress={onPress}>
        <Image source={item.image} style={styles.cardImage} />
        <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.cardPrice}>${item.price.toFixed(2)}</Text>
    </TouchableOpacity>
);

const ShopScreen = ({ navigation }) => {
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [activeFilter, setActiveFilter] = useState("All");
    const { cartItemCount } = useCart();

    const displayedData = useMemo(() => {
        switch (activeFilter) {
            case 'Products':
                return productsData;
            case 'Services':
                return servicesData;
            case 'All':
            default:
                return [...productsData, ...servicesData];
        }
    }, [activeFilter]);

    const handleNotificationPress = () => {
        console.log("Navigate to Notifications");
    };

    const handleCartPress = () => {
        navigation.navigate("Cart");
    };

    const onRefresh = useCallback(() => {
        setIsRefreshing(true);
        setTimeout(() => {
            setIsRefreshing(false);
        }, 2000);
    }, []);

    const handleProductPress = (item) => {
        if (item.type === 'product') {
            navigation.navigate("ProductDetailScreen", { product: item });
        } else if (item.type === 'service') {
            navigation.navigate("ServiceDetailScreen", { service: item })
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* --- Start of Non-Scrolling Header Area --- */}
            <TopBar
                leftComponent={
                    <Image
                        source={require('../../../assets/pawtner-logo.png')}
                        style={styles.logo}
                    />
                }
                rightComponent={
                    <View style={styles.navIcons}>
                         <TouchableOpacity onPress={handleNotificationPress}>
                            <Ionicons name="notifications-outline" size={26} color={colors.iconBrown}/>
                        </TouchableOpacity>
                        <CartIconWithBadge
                            onPress={handleCartPress}
                            itemCount={cartItemCount}
                        />
                    </View>
                }
            />
            <View style={styles.headerContentContainer}>
                <View style={styles.greetingContainer}>
                    <Text style={styles.greetingHeader}>Treats for your Buddy!</Text>
                </View>

                <View style={styles.searchBarContainer}>
                    <Ionicons name="search-outline" size={20} color={colors.textSecondary} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="dry foods, toys, obedience, grooming, etc..."
                        placeholderTextColor={colors.textSecondary}
                    />
                </View>

                <View style={styles.filterContainer}>
                    {['All', 'Products', 'Services'].map((item) => (
                        <TouchableOpacity
                            key={item}
                            style={[styles.filterButton, activeFilter === item ? styles.activeFilterButton : styles.inactiveFilterButton]}
                            onPress={() => setActiveFilter(item)}
                        >
                            <Text style={activeFilter === item ? styles.activeFilterText : styles.inactiveFilterText}>{item}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
                
                <TouchableOpacity style={styles.sortContainer}>
                    <Text style={styles.sortText}>Name A-Z</Text>
                    <Ionicons name="swap-vertical" size={18} color={colors.textPrimary} />
                </TouchableOpacity>
            </View>
            {/* --- End of Non-Scrolling Header Area --- */}
            
            <FlatList
                data={displayedData}
                renderItem={({ item }) => 
                    <ProductCard 
                        item={item} 
                        onPress={() => handleProductPress(item)}
                    />
                }
                keyExtractor={item => item.id}
                numColumns={2}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContentContainer}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={onRefresh}
                        colors={[colors.accent]}
                        tintColor={colors.accent}
                    />
                }
            />
        </SafeAreaView>
    );
}

export default ShopScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.appBackground,
    },
    headerContentContainer: {
        paddingHorizontal: 20,
        backgroundColor: colors.appBackground,
        paddingBottom: 10,
    },
    logo: {
        width: 127,
        height: 36,
        resizeMode: "contain",
    },
    navIcons: {
        flexDirection: "row",
        alignItems: "center",
        gap: 15,
    },
    greetingContainer: {
        marginTop: 10,
        marginBottom: 20,
    },
    greetingHeader: {
        fontFamily: "Besley_600SemiBold",
        fontSize: 26,
        color: colors.textPrimary,
    },
    searchBarContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.appBackground,
        borderColor: colors.inputBorder,
        borderRadius: 12,
        height: 48,
        paddingHorizontal: 15,
        marginBottom: 20,
        borderWidth: 1,
        elevation: 2,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        fontFamily: "Nunito_400Regular",
        color: colors.textPrimary,
        marginLeft: 10,
    },
    filterContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 20,
    },
    filterButton: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 20,
        alignItems: "center",
        marginHorizontal: 4,
    },
    activeFilterButton: {
        backgroundColor: colors.accent,
    },
    inactiveFilterButton: {
        backgroundColor: colors.buttonSecondaryBg,
    },
    activeFilterText: {
        color: colors.buttonPrimaryText,
        fontFamily: "Nunito_700Bold",
    },
    inactiveFilterText: {
        color: colors.textSecondary,
        fontFamily: "Nunito_600SemiBold",
    },
    sortContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: colors.buttonSecondaryBg,
        paddingHorizontal: 15,
        paddingVertical: 12,
        borderRadius: 8,
        marginBottom: 10,
    },
    sortText: {
        fontFamily: "Nunito_600SemiBold",
        color: colors.textPrimary,
    },
    listContentContainer: {
        paddingHorizontal: 12,
        paddingTop: 10,
    },
    cardContainer: {
        flex: 1,
        margin: 8,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 10,
        alignItems: "flex-start",
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 1 },
    },
    cardImage: {
        width: "100%",
        height: 120,
        borderRadius: 8,
        marginBottom: 10,
        backgroundColor: "#F1F1F1"
    },
    cardTitle: {
        fontFamily: "Nunito_700Bold",
        fontSize: 15,
        color: colors.textPrimary,
    },
    cardPrice: {
        fontFamily: "Nunito_600SemiBold",
        fontSize: 14,
        color: colors.textSecondary,
        marginTop: 4,
    },
});