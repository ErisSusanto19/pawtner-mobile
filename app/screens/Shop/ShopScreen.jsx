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
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useCart } from "../../context/CartContext";

const colors = {
    appBackground: "#F8F9FA",
    primaryText: "#495057",
    secondaryText: "#ADB5BD",
    searchBarBackground: "#E9ECEF",
    activeFilterBackground: "#E98074",
    inactiveFilterBackground: "#E9ECEF",
    white: '#FFFFFF',
    accent: "#E98074",
    buttonText: "#6F4E37",
    iconBrown: "#6F4E37",
};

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
]

// This header component contains all the non-scrolling UI
const ShopScreenHeader = ({ activeFilter, setActiveFilter, onNotificationPress, onCartPress, cartItemCount }) => (
    <View style={styles.headerOuterContainer}>
        <TopBar
            onNotificationPress={onNotificationPress}
            onCartPress={onCartPress}
            cartItemCount={cartItemCount}
        />
        <View style={styles.greetingContainer}>
            <Text style={styles.greetingHeader}>Treats for your Buddy!</Text>
        </View>

        <View style={styles.searchBarContainer}>
            <Ionicons name="search-outline" size={20} color={colors.secondaryText} />
            <TextInput
                style={styles.searchInput}
                placeholder="dry foods, toys, obedience, grooming, etc..."
                placeholderTextColor={colors.secondaryText}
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
            <Ionicons name="swap-vertical" size={18} color={colors.primaryText} />
        </TouchableOpacity>
    </View>
);

const ProductCard = ({ item, onPress }) => (
    <TouchableOpacity style={styles.cardContainer} onPress={onPress}>
        <Image source={item.image} style={styles.cardImage} />
        <Text style={styles.cardTitle}>{item.name}</Text>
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
        <SafeAreaView style={styles.container} edges={['top']}>
        <ShopScreenHeader 
            activeFilter={activeFilter} 
            setActiveFilter={setActiveFilter}
            onNotificationPress={handleNotificationPress}
            onCartPress={handleCartPress}
            cartItemCount={cartItemCount}
        />
        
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
    headerOuterContainer: {
        paddingHorizontal: 20,
        backgroundColor: colors.appBackground,
    },
    greetingContainer: {
        marginTop: 10,
        marginBottom: 20,
    },
    greetingHeader: {
        fontFamily: "Besley_600SemiBold",
        fontSize: 26,
        color: colors.primaryText,
    },
    searchBarContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.searchBarBackground,
        borderColor: colors.secondaryText,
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
        color: colors.primaryText,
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
        backgroundColor: colors.activeFilterBackground,
    },
    inactiveFilterButton: {
        backgroundColor: colors.inactiveFilterBackground,
    },
    activeFilterText: {
        color: colors.buttonText,
        fontFamily: "Nunito_700Bold",
    },
    inactiveFilterText: {
        color: colors.secondaryText,
        fontFamily: "Nunito_600SemiBold",
    },
    sortContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: colors.inactiveFilterBackground,
        paddingHorizontal: 15,
        paddingVertical: 12,
        borderRadius: 8,
        marginBottom: 10,
    },
    sortText: {
        fontFamily: "Nunito_600SemiBold",
        color: colors.primaryText,
    },
    listContentContainer: {
        paddingHorizontal: 12,
    },
    cardContainer: {
        flex: 1,
        margin: 8,
        backgroundColor: colors.white,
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
        color: colors.primaryText,
    },
    cardPrice: {
        fontFamily: "Nunito_600SemiBold",
        fontSize: 14,
        color: colors.secondaryText,
        marginTop: 4,
    },
});