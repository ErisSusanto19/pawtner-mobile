import React, { useState, useCallback } from "react";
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

const mockData = [
    { id: '1', name: 'Premium Dog Food', price: 80.00, image: require('../../../assets/premium-dog-food.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "High-quality, nutrient-rich dog food for all breeds." },
    { id: '2', name: 'Bath & Brush', price: 50.00, image: require('../../../assets/food-puppy.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "A refreshing bath and brush service for your furry friend." },
    { id: '3', name: 'Full Grooming', price: 80.00, image: require('../../../assets/food-puppy.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "Complete grooming package including bath, haircut, and nail trim." },
    { id: '4', name: 'Nail Clipping', price: 25.00, image: require('../../../assets/food-puppy.png'), rating: 4.9, ratingCount: 600, commentCount: 8, description: "Professional and safe nail clipping service." },
    { id: '5', name: 'Catnip Toy', price: 8.50, image: require('../../../assets/food-puppy.png'), rating: 4.7, ratingCount: 300, commentCount: 12, description: "An irresistible catnip toy for hours of fun." },
    { id: '6', name: 'Plush Squeaky Toy', price: 12.00, image: require('../../../assets/food-puppy.png'), rating: 4.8, ratingCount: 450, commentCount: 10, description: "A durable and fun squeaky toy for dogs." },
];

// This header component contains all the non-scrolling UI
const ShopScreenHeader = ({ activeFilter, setActiveFilter, onNotificationPress, onCartPress }) => (
    <View style={styles.headerOuterContainer}>
      <TopBar
        onNotificationPress={onNotificationPress}
        onCartPress={onCartPress}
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

  const handleNotificationPress = () => {
    // navigation.navigate("Notifications");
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

  const handleProductPress = (product) => {
    navigation.navigate("ProductScreen", { product: product });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* The Header is now rendered outside the FlatList, so it will be "frozen" */}
      <ShopScreenHeader 
          activeFilter={activeFilter} 
          setActiveFilter={setActiveFilter}
          onNotificationPress={handleNotificationPress}
          onCartPress={handleCartPress}
      />
      
      {/* The FlatList now only contains the scrollable product cards */}
      <FlatList
          data={mockData}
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
  // The header now has its own container style with padding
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
    marginBottom: 20,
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