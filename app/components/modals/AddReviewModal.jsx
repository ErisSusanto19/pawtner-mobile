import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    TextInput,
    Image,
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
        {/* UPDATED: Menggunakan ( ) untuk implicit return dan memperbaiki nama ikon */}
        {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => onRate(star)}>
            <Ionicons
                name={star <= rating ? "star" : "star-outline"} // FIX: 'star-outline' bukan 'star-online'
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

    if (!orderDetails) {
        return null;
    }

    const handleSubmit = () => {
        onSubmit({ rating, comment, orderId: orderDetails.id });
        setRating(0);
        setComment("");
        onClose();
    };

    return (
        <Modal
        animationType="slide"
        transparent={true}
        visible={visible}
        onRequestClose={onClose}
        >
        <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Add Review</Text>

            <View style={styles.serviceInfo}>
                {/* Menambahkan pengecekan jika gambar tidak ada */}
                {orderDetails.image && (
                <Image source={orderDetails.image} style={styles.serviceImage} />
                )}
                <View style={styles.serviceTextContainer}>
                <Text style={styles.serviceName}>{orderDetails.serviceName}</Text>
                <Text style={styles.serviceDate}>{orderDetails.date}</Text>
                <TouchableOpacity>
                    <Text style={styles.detailsLink}>Details</Text>
                </TouchableOpacity>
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

            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
                <Text style={styles.submitButtonText}>Submit</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Ionicons name="close-circle" size={30} color={colors.textMuted} />
            </TouchableOpacity>
            </View>
        </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalContainer: {
        width: "90%",
        backgroundColor: colors.background,
        borderRadius: 20,
        padding: 20,
        alignItems: "center",
        position: "relative",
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
    detailsLink: {
        fontFamily: "Nunito_600SemiBold",
        fontSize: 14,
        color: colors.accent,
        textDecorationLine: "underline",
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
    closeButton: {
        position: "absolute",
        top: 15,
        right: 15,
    },
});

export default AddReviewModal;