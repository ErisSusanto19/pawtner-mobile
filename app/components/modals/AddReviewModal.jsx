import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  Image,
  Pressable,
  Animated,
  Easing,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
  Keyboard,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";

const MAX_COMMENT_LENGTH = 250;

const StarRating = ({ rating, onRate }) => {
  return (
    <View style={styles.starContainer}>
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity key={star} onPress={() => onRate(star)}>
          <Ionicons
            name={star <= rating ? "star" : "star-outline"}
            size={36}
            color={star <= rating ? colors.accent : colors.inputBorder}
            style={styles.star}
          />
        </TouchableOpacity>
      ))}
    </View>
  );
};

const AddReviewModal = ({ visible, onClose, onSubmit, orderDetails }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const slideAnim = useRef(new Animated.Value(600)).current;

  useEffect(() => {
    if (visible) {
      setRating(0);
      setComment("");
      setIsSubmitting(false);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 600,
        duration: 250,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  if (!orderDetails) {
    return null;
  }

  const handleSubmit = async () => {
    if (rating === 0 || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onSubmit({ rating, comment, ...orderDetails });
    } catch (error) {
    } finally {
      setIsSubmitting(false);
    }
  };

  const isSubmitDisabled = rating === 0 || isSubmitting;

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingContainer}
      >
        <Pressable style={styles.modalOverlay} onPress={onClose}>
          <Animated.View
            style={[
              styles.modalContainer,
              { transform: [{ translateY: slideAnim }] },
            ]}
          >
            <Pressable onPress={Keyboard.dismiss}>
              <SafeAreaView>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.scrollContentContainer}
                >
                  <View style={styles.contentContainer}>
                    <Text style={styles.modalTitle}>Leave a Review</Text>

                    <View style={styles.serviceInfo}>
                      {orderDetails.image && (
                        <Image
                          source={orderDetails.image}
                          style={styles.serviceImage}
                        />
                      )}
                      <View style={styles.serviceTextContainer}>
                        <Text style={styles.serviceName} numberOfLines={2}>
                          {orderDetails.serviceName}
                        </Text>
                        <Text style={styles.serviceDate}>
                          {orderDetails.date}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.ratingPrompt}>Tap a star to rate</Text>
                    <StarRating rating={rating} onRate={setRating} />

                    <View>
                      <TextInput
                        style={styles.commentInput}
                        placeholder="Share your thoughts... (optional)"
                        placeholderTextColor={colors.textSecondary}
                        multiline
                        value={comment}
                        onChangeText={setComment}
                        maxLength={MAX_COMMENT_LENGTH}
                      />
                      <Text style={styles.charCount}>
                        {comment.length} / {MAX_COMMENT_LENGTH}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={[
                        styles.submitButton,
                        isSubmitDisabled && styles.disabledButton,
                      ]}
                      onPress={handleSubmit}
                      disabled={isSubmitDisabled}
                    >
                      {isSubmitting ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text style={styles.submitButtonText}>
                          Submit Review
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </SafeAreaView>
            </Pressable>
          </Animated.View>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  keyboardAvoidingContainer: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: colors.appBackground,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    width: "100%",
    maxHeight: "90%",
  },
  scrollContentContainer: {
    paddingBottom: Platform.OS === "ios" ? 40 : 20,
  },
  contentContainer: {
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  modalTitle: {
    fontFamily: "Besley_700Bold",
    fontSize: 24,
    color: colors.textBrown,
    marginBottom: 20,
    textAlign: "center",
  },
  serviceInfo: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 20,
    backgroundColor: "white",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  serviceImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    marginRight: 15,
  },
  serviceTextContainer: {
    flex: 1,
  },
  serviceName: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  serviceDate: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  ratingPrompt: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: 10,
  },
  starContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 24,
  },
  star: {
    marginHorizontal: 8,
  },
  commentInput: {
    width: "100%",
    height: 140,
    backgroundColor: "white",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    paddingHorizontal: 15,
    paddingTop: 15,
    textAlignVertical: "top",
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  charCount: {
    textAlign: "right",
    fontFamily: "Nunito_400Regular",
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
    marginRight: 8,
  },
  submitButton: {
    backgroundColor: colors.accent,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
    marginTop: 20,
  },
  disabledButton: {
    backgroundColor: colors.buttonSecondaryBg,
  },
  submitButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: "white",
  },
});

export default AddReviewModal;
