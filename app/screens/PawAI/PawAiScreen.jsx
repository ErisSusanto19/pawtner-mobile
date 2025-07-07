import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ActivityIndicator,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import EmergencyCallModal from "../../components/modals/EmergencyCallModal";
import TopBar from "../../components/TopBar/TopBar";
import { useAuth } from "../../context/AuthContext"; // [MODIFIED] Import useAuth

const PawAiScreen = () => {
  const { token } = useAuth(); // [MODIFIED] Get the auth token from context
  const [messages, setMessages] = useState([
    {
      id: "1",
      text: "Hello! I am PawAI, your personal pet assistant. How can I help you and your furry friend today?",
      sender: "ai",
    },
  ]);
  const [input, setInput] = useState("");
  const [isEmergencyModalVisible, setEmergencyModalVisible] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const flatListRef = useRef(null);

  const YOUR_BACKEND_API_URL = process.env.EXPO_PUBLIC_API_URL + "/api/ai/chat";

  const handleSend = async () => {
    if (input.trim().length === 0 || !token) return; // [MODIFIED] Guard against no token

    const userMessageText = input;
    const userMessage = {
      id: `${Date.now()}-user`,
      text: userMessageText,
      sender: "user",
    };

    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);

    const lowerCaseInput = userMessageText.toLowerCase();
    const keywords = [
      "sick",
      "emergency",
      "symptom",
      "vomit",
      "lethargic",
      "pain",
      "ill",
      "injury",
      "urgent",
    ];

    if (keywords.some((keyword) => lowerCaseInput.includes(keyword))) {
      const emergencyResponse = {
        id: `${Date.now()}-ai-emergency`,
        text: "It sounds like you have a serious concern. For any medical emergencies, it's safest to contact a professional vet immediately. You can use the buttons below to find help.",
        sender: "ai",
        isEmergency: true,
      };
      setMessages((prevMessages) => [...prevMessages, emergencyResponse]);
      setIsTyping(false);
      return;
    }

    try {
      const response = await fetch(YOUR_BACKEND_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // [MODIFIED] Add Authorization header
        },
        body: JSON.stringify({ message: userMessageText }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `HTTP error! status: ${response.status}, body: ${errorText}`
        );
      }

      const responseData = await response.json();

      // [THE FIX] Access the reply directly from the response data, as per the documentation
      // The AI endpoint does NOT use the CommonResponse wrapper.
      const aiReply =
        responseData.reply || "I am not sure how to respond to that.";

      const aiResponse = {
        id: `${Date.now()}-ai`,
        text: aiReply,
        sender: "ai",
      };

      setMessages((prevMessages) => [...prevMessages, aiResponse]);
    } catch (error) {
      console.error("Failed to fetch AI response from backend:", error);
      const errorResponse = {
        id: `${Date.now()}-error`,
        text: "Sorry, I am having trouble connecting. Please try again later.",
        sender: "ai",
      };
      setMessages((prevMessages) => [...prevMessages, errorResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const renderMessage = ({ item }) => {
    if (item.sender === "ai") {
      return (
        <View style={styles.aiMessageRow}>
          <View style={styles.aiMessageContent}>
            <Text style={styles.aiMessageText}>{item.text}</Text>
            {item.isEmergency && (
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.actionButtonPrimary}
                  onPress={() => setEmergencyModalVisible(true)}
                >
                  <Text style={styles.actionButtonPrimaryText}>
                    Find Emergency Vets
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButtonSecondary}>
                  <Text style={styles.actionButtonSecondaryText}>
                    I'll decide later
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      );
    }

    return (
      <View style={styles.userMessageRow}>
        <View style={styles.userMessageContainer}>
          <Text style={styles.userMessageText}>{item.text}</Text>
        </View>
      </View>
    );
  };

  const TypingIndicator = () => (
    <View style={styles.aiMessageRow}>
      <View style={[styles.aiMessageContent, styles.typingIndicator]}>
        <ActivityIndicator size="small" color={colors.textSecondary} />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <TopBar
        centerComponent={
          <View style={styles.headerLogoContainer}>
            <Image
              source={require("../../../assets/paw.png")}
              style={styles.pawLogo}
            />
            <Text style={styles.headerTitle}>AI</Text>
          </View>
        }
      />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          ListFooterComponent={isTyping ? <TypingIndicator /> : null}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
        />
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Ask something about your pet..."
            placeholderTextColor={colors.textSecondary}
            multiline
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              !input.trim() && styles.sendButtonDisabled,
            ]}
            onPress={handleSend}
            disabled={!input.trim()}
          >
            <Ionicons
              name="arrow-up"
              size={24}
              color={!input ? colors.appBackground : colors.iconBrown}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
      <EmergencyCallModal
        isVisible={isEmergencyModalVisible}
        onClose={() => setEmergencyModalVisible(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  logo: {
    width: 127,
    height: 36,
    resizeMode: "contain",
  },
  headerLogoContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  pawLogo: {
    width: 28,
    height: 28,
    marginRight: 2,
    tintColor: colors.iconBrown,
    bottom: 6,
  },
  headerTitle: {
    fontFamily: "Besley_800ExtraBold",
    fontSize: 25,
    color: colors.textPrimary,
  },
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  aiMessageRow: {
    flexDirection: "row",
    marginBottom: 20,
    justifyContent: "flex-start",
  },
  aiMessageContent: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2.0,
    elevation: 1,
  },
  aiMessageText: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: colors.textPrimary,
    lineHeight: 24,
  },
  userMessageRow: {
    flexDirection: "row",
    marginBottom: 20,
    justifyContent: "flex-end",
  },
  userMessageContainer: {
    backgroundColor: colors.accent,
    borderRadius: 20,
    borderBottomRightRadius: 4,
    paddingVertical: 12,
    paddingHorizontal: 18,
    maxWidth: "85%",
  },
  userMessageText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: "#FFFFFF",
    lineHeight: 22,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.appBackground,
  },
  input: {
    flex: 1,
    backgroundColor: colors.buttonSecondaryBg,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingTop: Platform.OS === "ios" ? 14 : 10,
    paddingBottom: Platform.OS === "ios" ? 14 : 10,
    fontSize: 16,
    fontFamily: "Nunito_400Regular",
    color: colors.textPrimary,
    maxHeight: 120,
    marginRight: 10,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.accent,
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonDisabled: {
    backgroundColor: colors.textSecondary,
  },
  buttonContainer: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.inputBorder,
    paddingTop: 16,
  },
  actionButtonPrimary: {
    backgroundColor: colors.alertNegative,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
  },
  actionButtonPrimaryText: {
    color: "#FFFFFF",
    fontFamily: "Nunito_700Bold",
    fontSize: 15,
  },
  actionButtonSecondary: {
    backgroundColor: colors.buttonSecondaryBg,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  actionButtonSecondaryText: {
    color: colors.textPrimary,
    fontFamily: "Nunito_600SemiBold",
    fontSize: 15,
  },
  typingIndicator: {
    width: 80,
    height: 50,
    justifyContent: "center",
    alignItems: "flex-start",
  },
});

export default PawAiScreen;
