import React, { useEffect, useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ActivityIndicator,
    Keyboard,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { setMessages, addMessage, setLoading } from './chatSlice';
import socketService from '../../services/socket';
import api from '../../services/api';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';

const ChatScreen = ({ route, navigation }: any) => {
    const { receiverId, receiverName } = route.params;
    const { user } = useSelector((state: RootState) => state.auth);
    const { messages, isLoading } = useSelector((state: RootState) => state.chat);
    const dispatch = useDispatch();

    const [content, setContent] = useState('');
    const flatListRef = useRef<FlatList>(null);

    useEffect(() => {
        navigation.setOptions({ title: receiverName || 'Chat' });
        fetchHistory();

        // Configure Socket
        socketService.connect();
        socketService.authenticate();

        // Listen for new messages
        const handleMessageReceived = (message: any) => {
            // Only add if it belongs to this conversation
            if (
                user &&
                ((message.senderId === user.userId && message.receiverId === receiverId) ||
                (message.senderId === receiverId && message.receiverId === user.userId))
            ) {
                dispatch(addMessage(message));
            }
        };

        socketService.on('messageReceived', handleMessageReceived);

        return () => {
            socketService.off('messageReceived', handleMessageReceived);
        };
    }, [receiverId, user]);

    const fetchHistory = async () => {
        dispatch(setLoading(true));
        try {
            const response = await api.get(`/chat/history/${receiverId}`);
            dispatch(setMessages(response.data));
        } catch (error) {
            console.error('Error fetching chat history:', error);
        } finally {
            dispatch(setLoading(false));
        }
    };

    const handleSend = () => {
        if (!content.trim() || !user) return;

        const text = content.trim();

        // Optimistic update
        const tempMessage = {
            id: `temp-${Date.now()}`,
            senderId: user.userId || user.id, // Fallback to id if userId is missed
            receiverId,
            content: text,
            createdAt: new Date().toISOString()
        };
        dispatch(addMessage(tempMessage));

        socketService.emit('sendMessage', {
            receiverId,
            content: text,
        });

        setContent('');
        Keyboard.dismiss();
    };

    const renderMessage = ({ item }: { item: any }) => {
        const isMine = user && item.senderId === (user.userId || user.id);
        return (
            <View style={[styles.messageBubble, isMine ? styles.myMessage : styles.theirMessage]}>
                <Text style={[styles.messageText, isMine ? styles.myMessageText : styles.theirMessageText]}>
                    {item.content}
                </Text>
                <Text style={[styles.timestamp, isMine ? styles.myTimestamp : styles.theirTimestamp]}>
                    {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Ionicons name="chevron-back" size={28} color={Colors.primary} />
                    </TouchableOpacity>
                    <View style={styles.headerInfo}>
                        <Text style={styles.headerName}>{receiverName}</Text>
                        <Text style={styles.headerStatus}>Online</Text>
                    </View>
                    <TouchableOpacity style={styles.moreBtn}>
                        <Ionicons name="ellipsis-vertical" size={20} color={Colors.grey} />
                    </TouchableOpacity>
                </View>

                {isLoading ? (
                    <View style={styles.centered}>
                        <ActivityIndicator size="large" color={Colors.primary} />
                    </View>
                ) : (
                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        renderItem={renderMessage}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={styles.listContent}
                        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                    />
                )}

                <View style={styles.inputContainer}>
                    <TouchableOpacity style={styles.attachBtn}>
                        <Ionicons name="add" size={24} color={Colors.grey} />
                    </TouchableOpacity>
                    <TextInput
                        style={styles.input}
                        placeholder="Type a message..."
                        value={content}
                        onChangeText={setContent}
                        multiline
                    />
                    <TouchableOpacity
                        style={[styles.sendBtn, !content.trim() && styles.sendBtnDisabled]}
                        onPress={handleSend}
                        disabled={!content.trim()}
                    >
                        <Ionicons name="send" size={20} color={Colors.white} />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    flex: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 12,
        backgroundColor: Colors.white,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    backBtn: {
        padding: 5,
    },
    headerInfo: {
        flex: 1,
        marginLeft: 10,
    },
    headerName: {
        fontSize: 17,
        fontWeight: 'bold',
        color: Colors.primaryDark,
    },
    headerStatus: {
        fontSize: 12,
        color: '#4CAF50',
        fontWeight: '600',
    },
    moreBtn: {
        padding: 5,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 20,
        paddingBottom: 10,
    },
    messageBubble: {
        maxWidth: '80%',
        padding: 12,
        borderRadius: 20,
        marginBottom: 10,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    myMessage: {
        alignSelf: 'flex-end',
        backgroundColor: Colors.primary,
        borderBottomRightRadius: 2,
    },
    theirMessage: {
        alignSelf: 'flex-start',
        backgroundColor: Colors.white,
        borderBottomLeftRadius: 2,
    },
    messageText: {
        fontSize: 15,
        lineHeight: 20,
    },
    myMessageText: {
        color: Colors.white,
    },
    theirMessageText: {
        color: Colors.primaryDark,
    },
    timestamp: {
        fontSize: 10,
        marginTop: 4,
        alignSelf: 'flex-end',
    },
    myTimestamp: {
        color: 'rgba(255, 255, 255, 0.7)',
    },
    theirTimestamp: {
        color: Colors.grey,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: Colors.white,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    attachBtn: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        backgroundColor: '#F3F4F6',
        borderRadius: 22,
        paddingHorizontal: 15,
        paddingVertical: 8,
        maxHeight: 100,
        fontSize: 15,
        color: Colors.primaryDark,
    },
    sendBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 10,
    },
    sendBtnDisabled: {
        backgroundColor: Colors.grey,
    },
});

export default ChatScreen;
