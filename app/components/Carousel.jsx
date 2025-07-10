import React, { useState, useRef, useEffect, useCallback, memo } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import DynamicImage from "./DynamicImage";
import { colors } from "../constants/colors";

const { width } = Dimensions.get("window");
const CONTENT_WIDTH = width - 40;

const CarouselItem = memo(({ item, onPress }) => (
  <TouchableOpacity
    activeOpacity={0.9}
    onPress={() => onPress(item)}
    style={styles.carouselItem}
  >
    <DynamicImage
      imageUrl={item.imageUrl}
      fallbackIcon={item.icon || "star"}
      style={styles.carouselItemImage}
      placeholderColor={item.bgColor}
      iconSize={80}
    />
    <LinearGradient
      colors={["transparent", "rgba(0,0,0,0.6)", "rgba(0,0,0,0.8)"]}
      style={styles.overlayContainer}
    >
      <Text style={styles.overlayTitle} numberOfLines={2}>
        {item.name}
      </Text>
      <Text style={styles.overlaySubtitle}>
        {item.type === "product" ? "Featured Product" : "Popular Service"}
      </Text>
    </LinearGradient>
  </TouchableOpacity>
));

const Carousel = ({ items, navigation, isLoading }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef(null);
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) setActiveIndex(viewableItems[0].index);
  }).current;

  useEffect(() => {
    if (items.length <= 1 || !flatListRef.current) return;
    const interval = setInterval(() => {
      if (flatListRef.current) {
        const nextIndex = (activeIndex + 1) % items.length;
        flatListRef.current.scrollToIndex({ index: nextIndex, animated: true });
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [activeIndex, items.length]);

  const handlePress = useCallback(
    (item) => {
      const screen =
        item.type === "product" ? "ProductDetailScreen" : "ServiceDetailScreen";
      navigation.navigate(
        screen,
        item.type === "product" ? { product: item } : { service: item }
      );
    },
    [navigation]
  );

  const getItemLayout = (_, index) => ({
    length: CONTENT_WIDTH,
    offset: CONTENT_WIDTH * index,
    index,
  });

  if (isLoading)
    return (
      <View
        style={[
          styles.carouselContainer,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  if (!items || items.length === 0) return null;

  return (
    <View style={styles.carouselContainer}>
      <FlatList
        ref={flatListRef}
        data={items}
        renderItem={({ item }) => (
          <CarouselItem item={item} onPress={handlePress} />
        )}
        keyExtractor={(item) => `${item.type}-${item.id}`}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
        getItemLayout={getItemLayout}
      />
      <View style={styles.pagination}>
        {items.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === activeIndex ? styles.dotActive : {}]}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  carouselContainer: {
    height: 200,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    overflow: "hidden",
    backgroundColor: colors.placeholder,
    marginBottom: 30,
  },
  carouselItem: {
    width: CONTENT_WIDTH,
    height: "100%",
    justifyContent: "flex-end",
  },
  carouselItemImage: { ...StyleSheet.absoluteFillObject },
  overlayContainer: { padding: 16, paddingTop: 40 },
  overlayTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: "white",
    textShadowColor: "rgba(0, 0, 0, 0.75)",
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  overlaySubtitle: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 4,
  },
  pagination: {
    flexDirection: "row",
    position: "absolute",
    bottom: 10,
    alignSelf: "center",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.5)",
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.2)",
  },
  dotActive: { backgroundColor: colors.appBackground },
});

export default memo(Carousel);
