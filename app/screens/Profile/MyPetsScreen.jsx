import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";
import { colors } from "../../constants/colors";
import PetDetailsModal from "../../components/modals/PetDetailsModal";
import { usePets } from "../../context/PetContext";

const PetItem = ({ pet, onPress }) => (
  <TouchableOpacity style={styles.petItemContainer} onPress={onPress}>
    <View style={styles.petImageContainer}>
      {pet.imageUrl ? (
        <Image source={{ uri: pet.imageUrl }} style={styles.petImage} />
      ) : (
        <Icon name="paw" size={40} color={colors.textSecondary} />
      )}
    </View>
    <View style={styles.petInfo}>
      <Text style={styles.petName}>{pet.name}</Text>
      <Text style={styles.petDetails}>
        {pet.species} • {pet.breed || "N/A"}
      </Text>
    </View>
    <Icon name="chevron-forward" size={24} color={colors.textSecondary} />
  </TouchableOpacity>
);

const MyPetScreen = () => {
  const navigation = useNavigation();
  const { pets, isLoading, deletePet, refreshPets } = usePets();
  const petList = pets?.content || [];

  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedPet, setSelectedPet] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false); // [NEW]

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await refreshPets();
    setIsRefreshing(false);
  }, [refreshPets]);

  const handlePetPress = (pet) => {
    setSelectedPet(pet);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedPet(null);
  };

  const handleEdit = () => {
    if (!selectedPet) return;
    handleCloseModal();
    navigation.navigate("AddPet", { petToEdit: selectedPet });
  };

  // [MODIFIED] Updated delete handler
  const handleDelete = () => {
    if (!selectedPet) return;

    Alert.alert(
      "Delete Pet",
      `Are you sure you want to delete ${selectedPet.name}? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setIsDeleting(true);
            await deletePet(selectedPet.id);
            setIsDeleting(false);
            handleCloseModal();
          },
        },
      ]
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Icon name="paw" size={80} color={colors.placeholder} />
      <Text style={styles.emptyText}>No pets yet</Text>
      <Text style={styles.emptySubText}>
        Add your first pet by tapping the '+' button above.
      </Text>
    </View>
  );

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
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Pets</Text>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => navigation.navigate("AddPet")}
        >
          <Icon name="add" size={28} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {renderContent()}

      {/* [MODIFIED] Pass isDeleting state to the modal */}
      <PetDetailsModal
        visible={isModalVisible}
        onClose={handleCloseModal}
        pet={selectedPet}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isDeleting={isDeleting}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: colors.appBackground,
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: "Besley_600SemiBold",
    color: colors.textPrimary,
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
