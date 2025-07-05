import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform } from "react-native";
import { colors } from '../../constants/colors';
import EmergencyCallModal from '../../components/modals/EmergencyCallModal';

const PawAiScreen = () => {
    const [messages, setMessages] = useState([
        { id: '1', text: 'Hello! How can I help you with your pet today?', sender: 'ai' }
    ]);
    const [input, setInput] = useState('');
    const [isEmergencyModalVisible, setEmergencyModalVisible] = useState(false);

    // URL Backend Anda (gunakan ngrok URL untuk pengujian)
    const YOUR_BACKEND_API_URL = 'https://ea85-180-248-33-245.ngrok-free.app/api/ai/chat';

    const handleSend = async () => {
        if (input.trim().length === 0) return;

        const userMessageText = input;
        const userMessage = { id: Math.random().toString(), text: userMessageText, sender: 'user' };
        setMessages(prevMessages => [...prevMessages, userMessage]);
        setInput('');

        // Logika deteksi kata kunci darurat tetap di frontend untuk respons cepat
        const lowerCaseInput = userMessageText.toLowerCase();
        const keywords = ['sick', 'emergency', 'symptom', 'vomit', 'lethargic', 'pain'];

        if (keywords.some(keyword => lowerCaseInput.includes(keyword))) {
            console.log("Detected emergency keywords. Displaying emergency message.");
            const emergencyResponse = {
                id: Math.random().toString(),
                text: "I'm sorry to hear that. For any medical concerns, it's best to consult with a professional. Please use the emergency call button below to find a nearby vet clinic.",
                sender: 'ai',
                isEmergency: true
            };
            setMessages(prevMessages => [...prevMessages, emergencyResponse]);
            return; // Hentikan eksekusi, jangan panggil backend
        }

        // Tampilkan indikator "mengetik..."
        const typingMessage = { id: 'typing', text: 'Pawtner is typing...', sender: 'ai' };
        setMessages(prevMessages => [...prevMessages, typingMessage]);
        console.log("Sending message to backend:", userMessageText);

        try {
            const response = await fetch(YOUR_BACKEND_API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: userMessageText })
            });

            console.log("Received response from backend. Status:", response.status);

            if (!response.ok) {
                const errorText = await response.text(); // Coba baca body error
                console.error("Backend response not OK. Status:", response.status, "Body:", errorText);
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log("Parsed JSON data from backend:", data);

            const aiReply = data.reply; // Ambil balasan dari properti 'reply'
            console.log("Extracted AI reply:", aiReply);

            const aiResponse = { id: Math.random().toString(), text: aiReply, sender: 'ai' };

            // Hapus indikator "mengetik" dan tambahkan respons AI
            setMessages(prevMessages => [...prevMessages.filter(m => m.id !== 'typing'), aiResponse]);
            console.log("AI response displayed.");

        } catch (error) {
            console.error("Failed to fetch AI response from backend:", error);
            const errorResponse = { id: Math.random().toString(), text: 'Sorry, I am having trouble connecting to the AI service. Please try again later.', sender: 'ai' };
            setMessages(prevMessages => [...prevMessages.filter(m => m.id !== 'typing'), errorResponse]);
        }
    };

    const renderMessage = ({ item }) => (
        <View style={[
            styles.messageContainer,
            item.sender === 'ai' ? styles.aiMessageContainer : styles.userMessageContainer
        ]}>
            <Text style={item.sender === 'ai' ? styles.aiMessageText : styles.userMessageText}>
                {item.text}
            </Text>
            {item.isEmergency && (
                <View style={styles.emergencyButtonContainer}>
                    <TouchableOpacity style={styles.emergencyButton} onPress={() => setEmergencyModalVisible(true)}>
                        <Text style={styles.emergencyButtonText}>Emergency Call</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.emergencyButton, styles.laterButton]}>
                        <Text style={styles.laterButtonText}>Later</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );

    return (
        <KeyboardAvoidingView 
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
        >
            <FlatList
                data={messages}
                renderItem={renderMessage}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.messagesList}
            />
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    value={input}
                    onChangeText={setInput}
                    placeholder="Ask something..."
                    placeholderTextColor={colors.textSecondary}
                />
                <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
                    <Text style={styles.sendButtonText}>Send</Text>
                </TouchableOpacity>
            </View>
            <EmergencyCallModal 
                isVisible={isEmergencyModalVisible} 
                onClose={() => setEmergencyModalVisible(false)} 
            />
        </KeyboardAvoidingView>
    );
}

export default PawAiScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.appBackground,
        marginTop: 30
    },
    messagesList: {
        padding: 10,
    },
    messageContainer: {
        padding: 15,
        borderRadius: 20,
        marginBottom: 10,
        maxWidth: '80%',
    },
    aiMessageContainer: {
        backgroundColor: colors.emergencyBackground,
        alignSelf: 'flex-start',
        borderBottomLeftRadius: 0,
    },
    userMessageContainer: {
        backgroundColor: colors.buttonPrimaryBg,
        alignSelf: 'flex-end',
        borderBottomRightRadius: 0,
    },
    aiMessageText: {
        color: colors.textPrimary,
    },
    userMessageText: {
        color: colors.buttonPrimaryText,
    },
    inputContainer: {
        flexDirection: 'row',
        padding: 10,
        borderTopWidth: 1,
        borderTopColor: colors.inputBorder,
        backgroundColor: colors.offWhite,
    },
    input: {
        flex: 1,
        height: 40,
        backgroundColor: colors.inputBackground,
        borderRadius: 20,
        paddingHorizontal: 15,
        marginRight: 10,
        color: colors.textPrimary,
    },
    sendButton: {
        backgroundColor: colors.accent,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    sendButtonText: {
        color: colors.buttonPrimaryText,
        fontWeight: 'bold',
    },
    emergencyButtonContainer: {
        flexDirection: 'row',
        marginTop: 10,
    },
    emergencyButton: {
        backgroundColor: colors.alertNegative,
        borderRadius: 20,
        paddingVertical: 10,
        paddingHorizontal: 15,
        marginRight: 10,
    },
    emergencyButtonText: {
        color: colors.offWhite,
        fontWeight: 'bold',
    },
    laterButton: {
        backgroundColor: colors.buttonSecondaryBg,
    },
    laterButtonText: {
        color: colors.textPrimary,
        fontWeight: 'bold',
    },
});
