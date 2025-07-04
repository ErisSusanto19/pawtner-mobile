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
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from '@react-navigation/native';
import TopBar from "../../components/TopBar/TopBar";
import CartIconWithBadge from "../../components/TopBar/CartIconWithBadge";
import EmergencyContactsModal from "../../components/modals/EmergencyCallModals";
import { useCart } from "../../context/CartContext";
import { colors } from "../../constants/colors";

const { width } = Dimensions.get("window");
const CONTENT_WIDTH = width - 40;

const dummyFeaturedProducts = [
  { id: "1" }, { id: "2" }, { id: "3" }, { id: "4" }, { id: "5" }, { id: "6" },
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
      <Ionicons name="search-outline" size={22} color={colors.textSecondary} />
      <TextInput
        style={styles.searchInput}
        placeholder="search for service, products, etc..."
        placeholderTextColor={colors.textSecondary}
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

export default function HomeScreen() {
  const navigation = useNavigation();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isEmergencyModalVisible, setEmergencyModalVisible] = useState(false);
  const { cartItemCount } = useCart();

  const handleNotificationPress = () => {
    console.log("Navigate to Notifications");
  };

  const handleCartPress = () => {
    navigation.navigate("Cart");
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
    <View style={styles.container}>
      <TopBar
        leftComponent={
            <Image
                source={require("../../../assets/pawtner-logo.png")}
                style={styles.logo}
            />
        }
        rightComponent={
            <View style={styles.navIcons}>
                <TouchableOpacity onPress={handleNotificationPress}>
                    <Ionicons
                        name="notifications-outline"
                        size={26}
                        color={colors.iconBrown}
                        onPress={() => navigation.navigate("NotificationScreen")}
                    />
                </TouchableOpacity>
                <CartIconWithBadge 
                    onPress={handleCartPress} 
                    itemCount={cartItemCount} 
                />
            </View>
        }
      />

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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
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
    color: colors.textPrimary,
    letterSpacing: 0,
  },
  greetingSubheader: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.appBackground,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 2,
    borderColor: colors.inputBorder,
    height: 48,
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    letterSpacing: -0.5,
    color: colors.textSecondary,
    marginLeft: 10,
  },
  carouselPlaceholder: {
    height: 200,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.textSecondary,
    backgroundColor: colors.placeholder,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    marginHorizontal: -5,
  },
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
    color: colors.textPrimary,
    letterSpacing: 0,
  },
  emergencySubtitle: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textPrimary,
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
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    fontSize: 22,
    fontFamily: "Besley_500Medium",
    color: colors.textPrimary,
    marginBottom: 15,
    letterSpacing: 0,
  },
  nearbyServiceCard: {
    width: 180,
    height: 130,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.textSecondary,
    backgroundColor: colors.placeholder,
  },
  featuredProductCard: {
    width: (CONTENT_WIDTH - 25) / 2,
    height: 130,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.textSecondary,
    backgroundColor: colors.placeholder,
    marginBottom: 15,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
});