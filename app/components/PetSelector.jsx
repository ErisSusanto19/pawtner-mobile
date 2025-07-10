import React, { memo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DynamicImage from "./DynamicImage";
import { colors } from "../constants/colors";

const PetSelectorCard = memo(({ pet, isSelected, onPress }) => (
  <TouchableOpacity
    style={[styles.petCard, isSelected && styles.petCardSelected]}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <DynamicImage
      imageUrl={pet.imageUrl}
      fallbackIcon="paw"
      style={styles.petImage}
      iconSize={20}
    />
    <Text
      style={[styles.petName, isSelected && styles.petNameSelected]}
      numberOfLines={1}
    >
      {pet.name}
    </Text>
  </TouchableOpacity>
));

const AddPetButton = memo(({ onPress }) => (
  <TouchableOpacity style={styles.addPetButton} onPress={onPress}>
    <Ionicons name="add" size={24} color={colors.textSecondary} />
  </TouchableOpacity>
));

const PetSelector = ({ pets, selectedPetId, onSelectPet, navigation }) => {
  return (
    <View style={styles.container}>
      <FlatList
        data={pets || []}
        renderItem={({ item: pet }) => (
          <PetSelectorCard
            pet={pet}
            isSelected={selectedPetId === pet.id}
            onPress={() => onSelectPet(pet.id)}
          />
        )}
        keyExtractor={(pet) => pet.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        ListFooterComponent={
          <AddPetButton onPress={() => navigation.navigate("AddPet")} />
        }
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.inputBorder,
  },
  listContainer: {
    paddingHorizontal: 20,
  },
  petCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.buttonSecondaryBg,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    borderBottomWidth: 0,
  },
  petCardSelected: {
    backgroundColor: "white",
    borderColor: colors.inputBorder,
    borderBottomColor: "white",
    marginBottom: -1.5,
    paddingVertical: 9.5,
  },
  petImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  petName: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 15,
    color: colors.textSecondary,
  },
  petNameSelected: {
    fontFamily: "Nunito_700Bold",
    color: colors.textPrimary,
  },
  addPetButton: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
    marginLeft: 4,
    marginTop: 15,
    // paddingBottom: 8,
  },
});

export default memo(PetSelector);
