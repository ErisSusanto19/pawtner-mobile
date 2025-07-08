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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const colors = {
  background: "#FFFFFF",
  textPrimary: "#495057",
  textSecondary: "#6F4E37",
  textMuted: "#6c757d",
  accent: "#E98074",
  starDefault: "#D3D3D3",
  starSelected: "#FFD700",
  inputBg: "#F8F9FA",
  borderColor: "#E0E6EB",
};

const StarRating = ({ rating, onRate }) => {
  return (
    <View style={styles.starContainer}>
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity key={star} onPress={() => onRate(star)}>
          <Ionicons
            name={star <= rating ? "star" : "star-outline"}
            size={30}
            color={star <= rating ? colors.starSelected : colors.starDefault}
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
  const slideAnim = useRef(new Animated.Value(500)).current;

  useEffect(() => {
    if (visible) {
      setRating(0);
      setComment("");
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
  }, [visible]);

  if (!orderDetails) {
    return null;
  }

  const handleSubmit = () => {
    onSubmit({ rating, comment, orderId: orderDetails.id });
    onClose();
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Animated.View
          style={[
            styles.modalContainer,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Pressable>
            <SafeAreaView>
              <Text style={styles.modalTitle}>Add Review</Text>

              <View style={styles.serviceInfo}>
                {orderDetails.image && (
                  <Image
                    source={orderDetails.image}
                    style={styles.serviceImage}
                  />
                )}
                <View style={styles.serviceTextContainer}>
                  <Text style={styles.serviceName}>
                    {orderDetails.serviceName}
                  </Text>
                  <Text style={styles.serviceDate}>{orderDetails.date}</Text>
                </View>
              </View>

              <StarRating rating={rating} onRate={setRating} />

              <TextInput
                style={styles.commentInput}
                placeholder="write comments here"
                multiline
                value={comment}
                onChangeText={setComment}
              />

              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleSubmit}
              >
                <Text style={styles.submitButtonText}>Submit</Text>
              </TouchableOpacity>
            </SafeAreaView>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
    alignItems: "center",
  },
  modalTitle: {
    fontFamily: "Besley_700Bold",
    fontSize: 24,
    color: colors.textSecondary,
    marginBottom: 20,
  },
  serviceInfo: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 20,
  },
  serviceImage: {
    width: 70,
    height: 70,
    borderRadius: 15,
    marginRight: 15,
  },
  serviceTextContainer: {
    flex: 1,
  },
  serviceName: {
    fontFamily: "Nunito_700Bold",
    fontSize: 18,
    color: colors.textPrimary,
  },
  serviceDate: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textMuted,
    marginVertical: 2,
  },
  starContainer: {
    flexDirection: "row",
    marginBottom: 20,
  },
  star: {
    marginHorizontal: 5,
  },
  commentInput: {
    width: "100%",
    height: 120,
    backgroundColor: colors.inputBg,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderColor,
    padding: 15,
    textAlignVertical: "top",
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    marginBottom: 20,
  },
  submitButton: {
    backgroundColor: colors.accent,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
  },
  submitButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: "white",
  },
});

export default AddReviewModal;
