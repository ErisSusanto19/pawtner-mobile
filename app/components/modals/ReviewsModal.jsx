import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  FlatList,
  SafeAreaView,
  Animated,
  Easing,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";

const StarRating = ({ rating = 0, size = 16 }) => (
    <View style={styles.starContainer}>
        {[...Array(Math.floor(rating))].map((_, i) => (
            <Ionicons key={`full_${i}`} name="star" size={size} color={colors.accent} />
        ))}
        {rating % 1 !== 0 && (
            <Ionicons name="star-half-sharp" size={size} color={colors.accent} />
        )}
        {[...Array(5 - Math.ceil(rating))].map((_, i) => (
            <Ionicons
                key={`empty_${i}`}
                name="star-outline"
                size={size}
                color={colors.iconBrown}
            />
        ))}
    </View>
);

const ReviewItem = ({ review }) => (
    <View style={styles.reviewItemContainer}>
        <View style={styles.reviewHeader}>
            <Ionicons name="person-circle-outline" size={40} color={colors.textSecondary} style={styles.avatar} />
            <View style={styles.reviewerInfo}>
                <Text style={styles.reviewerName}>{review.reviewerName || "Anonymous"}</Text>
                <StarRating rating={review.rating} />
            </View>
        </View>
        <Text style={styles.reviewComment}>{review.comment}</Text>
    </View>
);

const ReviewsModal = ({ isVisible, onClose, reviews = [] }) => {
    const slideAnim = useRef(new Animated.Value(500)).current;

    useEffect(() => {
        if (isVisible) {
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 300,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            }).start();
        } else {
            Animated.timing(slideAnim, {
                toValue: 500,
                duration: 250,
                easing: Easing.in(Easing.ease),
                useNativeDriver: true,
            }).start();
        }
    }, [isVisible]);

    const modalContainerStyle = {
        transform: [{ translateY: slideAnim }],
    };

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={isVisible}
            onRequestClose={onClose}
        >
            <Pressable style={styles.overlay} onPress={onClose}>
                <Animated.View style={[styles.modalContainer, modalContainerStyle]}>
                    <Pressable>
                        {/* --- MODIFICATION: Removed flex: 1 from SafeAreaView --- */}
                        <SafeAreaView>
                            <View style={styles.header}>
                                <Text style={styles.headerTitle}>Reviews</Text>
                                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                                    <Ionicons name="close" size={28} color={colors.textPrimary} />
                                </TouchableOpacity>
                            </View>
                            <FlatList
                                data={reviews}
                                keyExtractor={(item, index) => item.id?.toString() || index.toString()}
                                renderItem={({ item }) => <ReviewItem review={item} />}
                                contentContainerStyle={styles.listContentContainer}
                                ListEmptyComponent={
                                    <View style={styles.emptyContainer}>
                                        <Ionicons name="chatbubbles-outline" size={60} color={colors.textSecondary} />
                                        <Text style={styles.emptyText}>No reviews yet.</Text>
                                        <Text style={styles.emptySubText}>Be the first to leave a review!</Text>
                                    </View>
                                }
                            />
                        </SafeAreaView>
                    </Pressable>
                </Animated.View>
            </Pressable>
        </Modal>
    );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContainer: {
    backgroundColor: colors.appBackground,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    // --- MODIFICATION: Changed height to maxHeight ---
    maxHeight: "85%",
    padding: 20,
    // Add this to ensure the container itself can shrink
    alignSelf: 'stretch',
  },
  header: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    position: "relative",
  },
  headerTitle: {
    fontFamily: "Besley_700Bold",
    fontSize: 22,
    color: colors.textBrown,
  },
  closeButton: {
    position: "absolute",
    right: 0,
  },
  listContentContainer: {
    paddingBottom: 20,
  },
  reviewItemContainer: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.buttonSecondaryBg,
  },
  reviewHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
  },
  avatar: {
      marginRight: 12,
  },
  reviewerInfo: {
      flex: 1,
  },
  reviewerName: {
      fontFamily: 'Nunito_700Bold',
      fontSize: 16,
      color: colors.textPrimary,
  },
  starContainer: {
      flexDirection: 'row',
      marginTop: 2,
  },
  reviewComment: {
      fontFamily: 'Nunito_400Regular',
      fontSize: 15,
      color: colors.textPrimary,
      lineHeight: 21,
      paddingLeft: 52,
  },
  emptyContainer: {
    // This container doesn't need flex: 1 anymore
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40, // Give it some space
  },
  emptyText: {
    fontFamily: 'Besley_600SemiBold',
    fontSize: 20,
    color: colors.textPrimary,
    marginTop: 16,
  },
  emptySubText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 4,
  }
});

export default ReviewsModal;