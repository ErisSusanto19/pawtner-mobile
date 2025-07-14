import React, { useState, useEffect, useCallback } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { apiGetBusinessById } from "../../services/api";
import { useBusiness } from "../../context/BusinessContext";
import { colors } from "../../constants/colors";
import { formatRupiah } from "../../utils/formatters";

const SkeletonLoader = ({ style }) => <View style={[styles.skeleton, style]} />;
const CardSkeleton = () => (
  <View style={styles.card}>
    <SkeletonLoader style={styles.cardImage} />
    <SkeletonLoader style={{ height: 20, margin: 10, width: "80%" }} />
    <SkeletonLoader
      style={{ height: 16, marginHorizontal: 10, width: "50%" }}
    />
  </View>
);
const Section = ({ title, onSeeAll, children }) => (
  <View style={styles.listContainer}>
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {onSeeAll && (
        <TouchableOpacity onPress={onSeeAll}>
          <Text style={styles.seeAllText}>See All</Text>
        </TouchableOpacity>
      )}
    </View>
    {children}
  </View>
);
const EmptyState = ({ message }) => (
  <View style={styles.emptyContainer}>
    <Text style={styles.emptyText}>{message}</Text>
  </View>
);
const InfoCard = ({
  icon,
  title,
  content,
  children,
  onPress,
  isEmergency = false,
}) => (
  <TouchableOpacity
    onPress={onPress}
    disabled={!onPress}
    style={[styles.infoCard, isEmergency && styles.emergencyCard]}
  >
    <View style={styles.infoCardHeader}>
      <Ionicons
        name={icon}
        size={20}
        color={isEmergency ? colors.alertNegative : colors.textSecondary}
        style={styles.infoCardIcon}
      />
      <Text
        style={[styles.infoCardTitle, isEmergency && styles.emergencyCardTitle]}
      >
        {title}
      </Text>
    </View>
    <View style={styles.infoCardBody}>
      {content ? (
        <Text style={[styles.infoCardContent, onPress && styles.linkText]}>
          {content}
        </Text>
      ) : (
        children
      )}
    </View>
  </TouchableOpacity>
);
const OperatingHours = ({ hours }) => {
  if (!hours || typeof hours !== "object" || Object.keys(hours).length === 0) {
    return <Text style={styles.infoCardContent}>Not available</Text>;
  }

  const weekDays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  const formatDayHours = (dayKey) => {
    const dayHours = hours[dayKey];
    if (!dayHours) {
      return "Closed";
    }
    if (typeof dayHours === "object" && dayHours.open && dayHours.close) {
      return `${dayHours.open} - ${dayHours.close}`;
    }
    return String(dayHours);
  };

  return (
    <View>
      {weekDays.map((day) => (
        <View key={day} style={styles.hoursRow}>
          <Text style={styles.dayText}>{day}</Text>
          <Text
            style={[
              styles.hoursText,
              !hours[day.toLowerCase()] && styles.hoursTextClosed,
            ]}
          >
            {formatDayHours(day.toLowerCase())}
          </Text>
        </View>
      ))}
    </View>
  );
};
const ProductCard = ({ product, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={onPress}>
    <Image source={{ uri: product.imageUrl }} style={styles.cardImage} />
    <View style={styles.cardContent}>
      <Text style={styles.cardName} numberOfLines={2}>
        {product.name}
      </Text>
      <Text style={styles.cardPrice}>{formatRupiah(product.price)}</Text>
    </View>
  </TouchableOpacity>
);
const ServiceCard = ({ service, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={onPress}>
    <Image source={{ uri: service.imageUrl }} style={styles.cardImage} />
    <View style={styles.cardContent}>
      <Text style={styles.cardName} numberOfLines={2}>
        {service.name}
      </Text>
      <Text style={styles.cardPrice}>{formatRupiah(service.price)}</Text>
    </View>
  </TouchableOpacity>
);

const BusinessDetailScreen = ({ route, navigation }) => {
  const { businessId } = route.params;

  const {
    products,
    services,
    isLoading: areItemsLoading,
    error: itemsError,
    fetchBusinessData: fetchBusinessItems,
  } = useBusiness();

  const [business, setBusiness] = useState(null);
  const [isLoadingBusiness, setIsLoadingBusiness] = useState(true);
  const [businessError, setBusinessError] = useState(null);

  useEffect(() => {
    const fetchBusinessDetails = async () => {
      if (!businessId) {
        setBusinessError("Business ID not provided.");
        setIsLoadingBusiness(false);
        return;
      }
      try {
        setIsLoadingBusiness(true);
        const businessData = await apiGetBusinessById(businessId);
        setBusiness(businessData);
        setBusinessError(null);
      } catch (err) {
        setBusinessError(err.message || "Failed to fetch business details.");
        console.error("Business fetch error:", err);
      } finally {
        setIsLoadingBusiness(false);
      }
    };

    fetchBusinessDetails();
    fetchBusinessItems(businessId);
  }, [businessId, fetchBusinessItems]);

  const handlePressCall = useCallback((phoneNumber) => {
    if (phoneNumber) Linking.openURL(`tel:${phoneNumber}`);
  }, []);

  const handlePressAddress = useCallback((address) => {
    if (address) {
        const url = `https://maps.google.com/?q=$${encodeURIComponent(address)}`;
        Linking.openURL(url);
    }
  }, []);

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Ionicons name="arrow-back" size={24} color="#495057" />
      </TouchableOpacity>
    </View>
  );

  if (isLoadingBusiness) {
    return (
      <SafeAreaView style={styles.container}>
        {renderHeader()}
        <ScrollView contentContainerStyle={styles.contentContainer}>
          <View style={styles.profileCard}>
            <View style={{ alignItems: "center" }}>
              <SkeletonLoader
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 50,
                  marginBottom: 16,
                }}
              />
              <SkeletonLoader
                style={{
                  height: 28,
                  width: "70%",
                  marginBottom: 8,
                  borderRadius: 6,
                }}
              />
              <SkeletonLoader
                style={{
                  height: 20,
                  width: "50%",
                  marginBottom: 12,
                  borderRadius: 6,
                }}
              />
            </View>
          </View>
          <SkeletonLoader
            style={{
              height: 80,
              width: "100%",
              marginVertical: 8,
              borderRadius: 12,
            }}
          />
          <SkeletonLoader
            style={{
              height: 80,
              width: "100%",
              marginVertical: 8,
              borderRadius: 12,
            }}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (businessError) {
    return (
      <SafeAreaView style={styles.container}>
        {renderHeader()}
        <View style={styles.centered}>
          <Text style={styles.errorText}>{businessError}</Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }
  if (!business) {
    return (
      <SafeAreaView style={styles.container}>
        {renderHeader()}
        <View style={styles.centered}>
          <Text>Business data not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const renderBusinessDetails = () => (
    <>
      <View style={styles.profileCard}>
        <View style={styles.profileHeader}>
          <Image
            source={{ uri: business.businessImageUrl }}
            style={styles.logo}
          />
          <Text style={styles.businessName}>{business.businessName}</Text>
          {business.tagline && (
            <Text style={styles.tagline}>{business.tagline}</Text>
          )}
          {business.rating && (
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={16} color="#FFC107" />
              <Text style={styles.ratingText}>
                {business.rating} • {business.reviewCount} reviews
              </Text>
            </View>
          )}
        </View>
        {business.about && (
          <>
            <View style={styles.profileDivider} />
            <View style={styles.profileBody}>
              <Text style={styles.aboutTitle}>About</Text>
              <Text style={styles.aboutText}>{business.about}</Text>
            </View>
          </>
        )}
      </View>
      <View style={styles.detailsContainer}>
        {business.address && (
          <InfoCard
            icon="location-outline"
            title="Address"
            content={business.address}
            onPress={() => handlePressAddress(business.address)}
          />
        )}
        <InfoCard icon="time-outline" title="Operating Hours">
          <OperatingHours hours={business.operationHours} />
        </InfoCard>
        {business.phoneNumber && (
          <InfoCard
            icon="call-outline"
            title="Phone"
            content={business.phoneNumber}
            onPress={() => handlePressCall(business.phoneNumber)}
          />
        )}
        {business.hasEmergencyServices && business.emergencyPhoneNumber && (
          <InfoCard
            icon="medkit-outline"
            title="Emergency Call"
            content={business.emergencyPhoneNumber}
            onPress={() => handlePressCall(business.emergencyPhoneNumber)}
            isEmergency={true}
          />
        )}
      </View>
    </>
  );

  const renderItems = () => {
    if (areItemsLoading) {
      return (
        <Section title="Loading Products & Services...">
          <FlatList
            data={[1, 2, 3]}
            renderItem={() => <CardSkeleton />}
            keyExtractor={(_, index) => `skel-item-${index}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingVertical: 10, paddingLeft: 24 }}
          />
        </Section>
      );
    }

    if (itemsError) {
      return (
        <Section title="Products & Services">
          <EmptyState message={`Failed to load items: ${itemsError}`} />
        </Section>
      );
    }

    const hasItems = products.length > 0 || services.length > 0;
    if (!hasItems) {
      return (
        <Section title="Products & Services">
          <EmptyState message="No products or services are available at this time." />
        </Section>
      );
    }

    return (
      <>
        {products.length > 0 && (
          <Section
            title="Featured Products"
            onSeeAll={() =>
              navigation.navigate("AllProductsScreen", { businessId })
            }
          >
            <FlatList
              data={products}
              renderItem={({ item }) => (
                <ProductCard
                  product={item}
                  onPress={() =>
                    // Perbaikan: Menambahkan businessId saat navigasi
                    navigation.navigate("ProductDetailScreen", {
                      product: item,
                      businessId: businessId,
                    })
                  }
                />
              )}
              keyExtractor={(item) => `product-${item.id}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingVertical: 10,
                paddingHorizontal: 24,
              }}
            />
          </Section>
        )}
        {services.length > 0 && (
          <Section
            title="Available Services"
            onSeeAll={() =>
              navigation.navigate("AllServicesScreen", { businessId })
            }
          >
            <FlatList
              data={services}
              renderItem={({ item }) => (
                <ServiceCard
                  service={item}
                  onPress={() =>
                    // Perbaikan: Menambahkan businessId saat navigasi
                    navigation.navigate("ServiceDetailScreen", {
                      service: item,
                      businessId: businessId,
                    })
                  }
                />
              )}
              keyExtractor={(item) => `service-${item.id}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingVertical: 10,
                paddingHorizontal: 24,
              }}
            />
          </Section>
        )}
      </>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {renderBusinessDetails()}
        {(products.length > 0 || services.length > 0 || areItemsLoading) && (
          <View style={styles.sectionSeparator} />
        )}
        {renderItems()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.appBackground },
  contentContainer: { paddingBottom: 24 },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    color: colors.alertNegative,
    fontSize: 16,
    fontFamily: "Nunito_600SemiBold",
    textAlign: "center",
    marginBottom: 10,
  },
  backButtonText: {
    color: colors.textLink,
    fontSize: 16,
    fontFamily: "Nunito_700Bold",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.buttonSecondaryBg,
    justifyContent: "center",
    alignItems: "center",
  },
  profileCard: {
    backgroundColor: "white",
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 8,
    paddingVertical: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  profileHeader: { alignItems: "center", paddingHorizontal: 20 },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.inputBackground,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: "white",
  },
  businessName: {
    fontSize: 24,
    color: colors.textTitle,
    fontFamily: "Besley_700Bold",
    textAlign: "center",
    marginBottom: 4,
  },
  tagline: {
    fontSize: 14,
    color: colors.textPrimary,
    fontFamily: "Nunito_500Medium",
    textAlign: "center",
    marginBottom: 12,
  },
  ratingContainer: { flexDirection: "row", alignItems: "center" },
  ratingText: {
    marginLeft: 6,
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: "Nunito_400Regular",
  },
  profileDivider: {
    height: 1,
    backgroundColor: colors.inputBackground,
    marginVertical: 20,
    marginHorizontal: 24,
  },
  profileBody: { paddingHorizontal: 24 },
  aboutTitle: {
    fontSize: 18,
    fontFamily: "Besley_600SemiBold",
    color: colors.textTitle,
    marginBottom: 8,
  },
  aboutText: {
    fontSize: 15,
    lineHeight: 24,
    color: colors.textPrimary,
    fontFamily: "Nunito_400Regular",
  },
  detailsContainer: { marginHorizontal: 16, marginTop: 12 },
  infoCard: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.inputBackground,
  },
  emergencyCard: {
    borderColor: colors.alertNegative,
    backgroundColor: "#FFF8F8",
  },
  infoCardHeader: { flexDirection: "row", alignItems: "center" },
  infoCardIcon: { marginRight: 12 },
  infoCardTitle: {
    fontSize: 16,
    fontFamily: "Nunito_600SemiBold",
    color: colors.textTitle,
  },
  emergencyCardTitle: { color: colors.alertNegative },
  infoCardBody: { marginTop: 8, paddingLeft: 32 },
  infoCardContent: {
    fontSize: 15,
    color: colors.textPrimary,
    lineHeight: 22,
    fontFamily: "Nunito_400Regular",
  },
  linkText: { color: colors.textLink, textDecorationLine: "underline" },
  hoursRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  dayText: {
    fontSize: 15,
    color: colors.textPrimary,
    fontFamily: "Nunito_500Medium",
  },
  hoursText: {
    fontSize: 15,
    color: colors.textPrimary,
    fontFamily: "Nunito_600SemiBold",
  },
  hoursTextClosed: {
    color: colors.textSecondary,
    fontFamily: "Nunito_400Regular",
    fontStyle: "italic",
  },
  sectionSeparator: {
    height: 1,
    backgroundColor: colors.inputBackground,
    marginHorizontal: 24,
    marginVertical: 24,
  },
  listContainer: { marginBottom: 24 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 20,
    color: colors.textTitle,
    fontFamily: "Besley_600SemiBold",
  },
  seeAllText: {
    color: colors.textLink,
    fontFamily: "Nunito_700Bold",
    fontSize: 14,
  },
  card: {
    width: 150,
    marginRight: 16,
    backgroundColor: "white",
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.inputBackground,
  },
  cardImage: {
    width: "100%",
    height: 100,
    backgroundColor: colors.inputBackground,
  },
  cardContent: { padding: 10 },
  cardName: {
    fontSize: 14,
    color: colors.textPrimary,
    fontFamily: "Nunito_600SemiBold",
    minHeight: 34,
  },
  cardPrice: {
    fontSize: 14,
    color: colors.textBrown,
    fontFamily: "Nunito_700Bold",
    marginTop: 4,
  },
  emptyContainer: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
    marginHorizontal: 24,
  },
  emptyText: {
    color: colors.textSecondary,
    fontFamily: "Nunito_400Regular",
    textAlign: "center",
  },
  skeleton: { backgroundColor: "#E1E9EE", borderRadius: 4 },
});

export default BusinessDetailScreen;