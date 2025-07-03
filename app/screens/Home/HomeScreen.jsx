import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Dimensions,
  FlatList,
  RefreshControl,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import TopBar from "../../components/TopBar/TopBar";
import EmergencyContactsModal from "../../components/modals/EmergencyCallModals";
import { useCart } from "../../context/CartContext";

const { width } = Dimensions.get("window");
const CONTENT_WIDTH = width - 40;

const colors = {
  appBackground: "#F8F9FA",
  primaryText: "#495057",
  secondaryText: "#ADB5BD",
  searchBarBackground: "#E9ECEF",
  placeholderGray: "#D9D9D9",
  emergencyBackground: "#C3D3E0",
  accent: "#E98074",
  buttonText: "#6F4E37",
  iconBrown: "#6F4E37",
};

const dummyFeaturedProducts = [
  { id: "1" },
  { id: "2" },
  { id: "3" },
  { id: "4" },
  { id: "5" },
  { id: "6" },
];

const dummyNearbyServices = [{ id: "1" }, { id: "2" }, { id: "3" }];

const HomeScreenHeader = ({ onFindNowPress }) => (
  <>
    <View style={styles.greetingContainer}>
      <Text style={styles.greetingHeader}>Hello, Olivia!</Text>
      <Text style={styles.greetingSubheader}>
        How can we help you and Buddy today?
      </Text>
    </View>

    <View style={styles.searchBarContainer}>
      <Ionicons name="search-outline" size={22} color={colors.secondaryText} />
      <TextInput
        style={styles.searchInput}
        placeholder="search for service, products, etc..."
        placeholderTextColor={colors.secondaryText}
      />
    </View>

    <View style={styles.carouselPlaceholder} />

    <View style={styles.emergencyContainer}>
      <View style={styles.emergencyTexts}>
        <Text style={styles.emergencyTitle}>🚨🚑🐾</Text>
        <Text style={styles.emergencyTitle}>Emergency Help</Text>
        <Text style={styles.emergencySubtitle}>
          Find nearby 24/7 available pet care
        </Text>
      </View>
      <TouchableOpacity
        style={styles.findNowButton}
        onPress={(onFindNowPress)}
      >
        <Text style={styles.findNowButtonText}>Find now</Text>
      </TouchableOpacity>
    </View>

    <View style={styles.section}>
      <Text style={styles.sectionHeader}>Nearby Services</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 20 }}
      >
        {dummyNearbyServices.map((item) => (
          <View key={item.id} style={styles.nearbyServiceCard} />
        ))}
      </ScrollView>
    </View>

    <Text style={styles.sectionHeader}>Featured Products</Text>
  </>
);

export default function HomeScreen({ navigation }) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isEmergencyModalVisible, setEmergencyModalVisible] = useState(false);
  const { cartItemCount } = useCart();

  const handleNotificationPress = () => {
    console.log("Navigate to Notifications");
  };

  const handleCartPress = () => {
    navigation.navigate("Cart");
    console.log("Navigate to Cart");
  };

  const handleOpenEmergencyModal = () => {
    setEmergencyModalVisible(true);
  };

  const handleCloseEmergencyModal = () => {
    setEmergencyModalVisible(false);
  }

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 2000);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBarWrapper}>
        <TopBar
          onNotificationPress={handleNotificationPress}
          onCartPress={handleCartPress}
          cartItemCount={cartItemCount}
        />
      </View>

      <FlatList
        data={dummyFeaturedProducts}
        renderItem={() => <View style={styles.featuredProductCard} />}
        keyExtractor={(item) => item.id}
        numColumns={2}
        ListHeaderComponent={<HomeScreenHeader onFindNowPress={handleOpenEmergencyModal} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContentContainer}
        columnWrapperStyle={styles.columnWrapper}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[colors.accent]}
            tintColor={colors.accent}
          />
        }
      />

      <EmergencyContactsModal 
      isVisible={isEmergencyModalVisible}
      onClose={handleCloseEmergencyModal}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  topBarWrapper: {
    paddingHorizontal: 20,
    backgroundColor: colors.appBackground,
  },
  listContentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  greetingContainer: {
    marginTop: 10,
    marginBottom: 10,
  },
  greetingHeader: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.primaryText,
    letterSpacing: 0,
  },
  greetingSubheader: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.primaryText,
  },
  // Search Bar
  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.searchBarBackground,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 2,
    borderColor: colors.secondaryText,
    height: 48,
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    letterSpacing: -0.5,
    color: colors.secondaryText,
    marginLeft: 10,
  },
  // Carousel Placeholder
  carouselPlaceholder: {
    height: 200,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.secondaryText,
    backgroundColor: colors.placeholderGray,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    marginHorizontal: -5,
  },
  // Emergency Help Banner
  emergencyContainer: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    backgroundColor: colors.emergencyBackground,
    borderRadius: 10,
    paddingVertical: 20,
    paddingHorizontal: 15,
    marginBottom: 20,
    marginHorizontal: -5,
  },
  emergencyTexts: {
    flex: 1,
    alignItems: "flex-start",
    flexWrap: "wrap",
    paddingRight: 15,
  },
  emergencyTitle: {
    fontFamily: "Besley_500Medium",
    fontSize: 22,
    color: colors.primaryText,
    letterSpacing: 0,
  },
  emergencySubtitle: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.primaryText,
  },
  findNowButton: {
    backgroundColor: colors.accent,
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  findNowButtonText: {
    fontFamily: "Nunito_700Bold",
    color: colors.buttonText,
    fontSize: 14,
  },
  // Sections
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    fontSize: 22,
    fontFamily: "Besley_500Medium",
    color: colors.primaryText,
    marginBottom: 15,
    letterSpacing: 0,
  },
  // Nearby Service Card (Placeholder)
  nearbyServiceCard: {
    width: 180,
    height: 130,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.secondaryText,
    backgroundColor: colors.placeholderGray,
  },
  // Featured Product Grid (Placeholder)
  featuredProductCard: {
    width: (CONTENT_WIDTH - 25) / 2,
    height: 130,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.secondaryText,
    backgroundColor: colors.placeholderGray,
    marginBottom: 15,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
});
