import React, { memo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DynamicImage from "./DynamicImage";
import { colors } from "../constants/colors";

const { width: screenWidth } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;
const ADD_BUTTON_AREA = 52;
const CARD_MARGIN_RIGHT = 8;

const PetSelectorCard = memo(({ pet, isSelected, onPress, style }) => (
  <TouchableOpacity
    style={[styles.petCard, isSelected && styles.petCardSelected, style]}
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
  <TouchableOpacity
    style={[styles.petCard, styles.addPetButton]}
    onPress={onPress}
  >
    <Ionicons name="add" size={24} color={colors.accent} />
  </TouchableOpacity>
));

const PetSelector = ({ pets, selectedPetId, onSelectPet, navigation }) => {
  const petList = pets || [];
  const petCount = petList.length;

  let cardStyle = {};

  if (petCount > 0 && petCount < 3) {
    const containerWidth = screenWidth - HORIZONTAL_PADDING * 2;
    const availableWidthForTabs = containerWidth - ADD_BUTTON_AREA;
    let calculatedWidth;

    if (petCount === 1) {
      calculatedWidth = availableWidthForTabs;
    } else {
      calculatedWidth = (availableWidthForTabs - CARD_MARGIN_RIGHT) / 2;
    }
    cardStyle = { width: calculatedWidth };
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={petList}
        renderItem={({ item: pet }) => (
          <PetSelectorCard
            pet={pet}
            isSelected={selectedPetId === pet.id}
            onPress={() => onSelectPet(pet.id)}
            style={cardStyle}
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
    height: 50,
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
    height: "100%",
    justifyContent: "center",
  },
  petCardSelected: {
    backgroundColor: colors.appBackground,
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
    width: 60,
    alignItems: "center",
    backgroundColor: colors.appBackground,
  },
});

export default memo(PetSelector);
