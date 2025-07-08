import React, { useState } from "react";
import { View, StyleSheet, ActivityIndicator } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../constants/colors";

const DynamicImage = ({
  imageUrl,
  fallbackIcon,
  style,
  iconSize = 60,
  iconColor = colors.iconBrown,
  placeholderColor = colors.placeholder,
}) => {
  const [hasError, setHasError] = useState(!imageUrl);

  if (hasError) {
    return (
      <View
        style={[
          style,
          styles.fallbackContainer,
          { backgroundColor: placeholderColor },
        ]}
      >
        <Ionicons name={fallbackIcon} size={iconSize} color={iconColor} />
      </View>
    );
  }

  return (
    <Image
      source={imageUrl}
      style={style}
      contentFit="cover"
      transition={300}
      placeholder={{ blurhash: "L6PZfSi_.AyE_3t7t7Rk00Rj~p%2" }}
      onError={() => {
        console.log(`[Image Error] Setting fallback for: ${imageUrl}`);
        setHasError(true);
      }}
    />
  );
};

const styles = StyleSheet.create({
  fallbackContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
});

export default DynamicImage;
