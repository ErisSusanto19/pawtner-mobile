import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";
import { colors } from "../../constants/colors";
import PetDetailsModal from "../../components/modals/PetDetailsModal";
import ActionModal from "../../components/modals/ActionModal";
import { usePets } from "../../context/PetContext";
import TopBar from "../../components/TopBar/TopBar";
import DynamicImage from "../../components/DynamicImage";

const PetItem = ({ pet, onPress }) => (
  <TouchableOpacity style={styles.petItemContainer} onPress={onPress}>
    <DynamicImage
      imageUrl={pet.imageUrl}
      fallbackIcon="paw"
      style={styles.petImageContainer}
      iconSize={40}
    />
    <View style={styles.petInfo}>
      <Text style={styles.petName}>{pet.name}</Text>
      <Text style={styles.petDetails}>
        {pet.species} • {pet.breed || "N/A"}
      </Text>
    </View>
    <Icon name="chevron-forward" size={24} color={colors.textSecondary} />
  </TouchableOpacity>
);

const renderEmptyState = () => (
  <View style={styles.emptyContainer}>
    <Icon name="paw-outline" size={80} color={colors.placeholder} />
    <Text style={styles.emptyText}>No pets added yet.</Text>
    <Text style={styles.emptySubText}>Add your first pet to get started!</Text>
  </View>
);

const MyPetScreen = () => {
  const navigation = useNavigation();
  const { pets, isLoading, deletePet, refreshPets } = usePets();
  const petList = pets?.content || [];

  const [isDetailsModalVisible, setDetailsModalVisible] = useState(false);
  const [selectedPet, setSelectedPet] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleteConfirmVisible, setDeleteConfirmVisible] = useState(false);

  const onRefresh = useCallback(async () => {
    console.log("[MyPetsScreen] Refreshing pet list...");
    setIsRefreshing(true);
    await refreshPets();
    setIsRefreshing(false);
    console.log("[MyPetsScreen] Pet list refreshed.");
  }, [refreshPets]);

  const handlePetPress = (pet) => {
    setSelectedPet(pet);
    setDetailsModalVisible(true);
  };

  const handleCloseDetailsModal = () => {
    setDetailsModalVisible(false);
    setSelectedPet(null);
  };

  const handleEdit = () => {
    if (!selectedPet) return;
    handleCloseDetailsModal();
    navigation.navigate("AddPet", { petToEdit: selectedPet });
  };

  const handleDelete = () => {
    if (!selectedPet) return;
    handleCloseDetailsModal();
    setTimeout(() => setDeleteConfirmVisible(true), 250);
  };

  const performDelete = async () => {
    if (!selectedPet) return;
    const petName = selectedPet.name;
    setDeleteConfirmVisible(false);
    setIsDeleting(true);
    console.log(`[MyPetsScreen] Deleting pet: ${selectedPet.name}`);
    const result = await deletePet(selectedPet.id);
    setIsDeleting(false);
    if (result.error && result.error.includes("Data integrity violation")) {
      Alert.alert(
        "Deletion Failed",
        `Could not delete ${petName}. This pet might be linked to existing bookings or orders. Please contact support if you believe this is an error.`
      );
    }
    if (!result.success) {
      console.error(`[MyPetsScreen] Failed to delete pet:`, result.error);
    } else {
      console.log(`[MyPetsScreen] Successfully deleted pet.`);
    }
    setSelectedPet(null);
  };

  const renderContent = () => {
    if (isLoading && !isRefreshing) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      );
    }
    return (
      <FlatList
        data={petList}
        renderItem={({ item }) => (
          <PetItem pet={item} onPress={() => handlePetPress(item)} />
        )}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[colors.accent]}
            tintColor={colors.accent}
          />
        }
      />
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <TopBar
        leftComponent={
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.goBack()}
          >
            <Icon name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        }
        title="My Pets"
        rightComponent={
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.navigate("AddPet")}
          >
            <Icon name="add" size={28} color={colors.textPrimary} />
          </TouchableOpacity>
        }
      />

      {renderContent()}

      <PetDetailsModal
        visible={isDetailsModalVisible}
        onClose={handleCloseDetailsModal}
        pet={selectedPet}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isDeleting={isDeleting}
      />

      <ActionModal
        isVisible={isDeleteConfirmVisible}
        onClose={() => setDeleteConfirmVisible(false)}
        title="Delete Pet"
        message={`Are you sure you want to delete ${selectedPet?.name}? This action cannot be undone.`}
        buttons={[
          {
            text: "Cancel",
            style: "secondary",
            onPress: () => setDeleteConfirmVisible(false),
          },
          {
            text: "Delete",
            style: "primary",
            color: colors.alertNegative,
            onPress: performDelete,
          },
        ]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.buttonSecondaryBg,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContainer: {
    padding: 30,
    flexGrow: 1,
  },
  petItemContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  petImageContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: colors.buttonSecondaryBg,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    marginRight: 15,
  },
  petImage: {
    width: "100%",
    height: "100%",
  },
  petInfo: {
    flex: 1,
  },
  petName: {
    fontSize: 18,
    fontFamily: "Besley_600SemiBold",
    color: colors.textBrown,
  },
  petDetails: {
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    color: colors.textSecondary,
    textTransform: "capitalize",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  emptyText: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 22,
    color: colors.textPrimary,
    marginTop: 16,
    textAlign: "center",
  },
  emptySubText: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
  },
});

export default MyPetScreen;
