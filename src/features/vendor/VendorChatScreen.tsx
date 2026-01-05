import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
    TextInput,
    Image,
} from 'react-native';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';

const VendorChatScreen = ({ navigation }: any) => {
    const [search, setSearch] = useState('');

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Mensajes</Text>
            <TouchableOpacity>
                <Ionicons name="create-outline" size={24} color={Colors.primary} />
            </TouchableOpacity>
        </View>
    );

    const renderChatItem = ({ item }: { item: any }) => (
        <TouchableOpacity style={styles.chatCard}>
            <View style={styles.avatarContainer}>
                <Image
                    source={{ uri: `https://i.pravatar.cc/150?u=${item}` }}
                    style={styles.avatar}
                />
                <View style={styles.onlineBadge} />
            </View>
            <View style={styles.chatInfo}>
                <View style={styles.chatHeader}>
                    <Text style={styles.customerName}>Cliente #{item}24</Text>
                    <Text style={styles.chatTime}>10:45 AM</Text>
                </View>
                <Text style={styles.lastMessage} numberOfLines={1}>
                    Hola, quería saber si el café de Etiopía está disponible...
                </Text>
                <View style={styles.chatFooter}>
                    <View style={styles.orderLabel}>
                        <Ionicons name="receipt-outline" size={12} color={Colors.textSecondary} />
                        <Text style={styles.orderLabelText}>Pedido #240{item}</Text>
                    </View>
                    {item === 1 && (
                        <View style={styles.unreadBadge}>
                            <Text style={styles.unreadText}>3</Text>
                        </View>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            {renderHeader()}
            <View style={styles.searchWrapper}>
                <View style={styles.searchContainer}>
                    <Ionicons name="search" size={20} color={Colors.grey} />
                    <TextInput
                        placeholder="Buscar conversaciones..."
                        style={styles.searchInput}
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
            </View>
            <FlatList
                data={[1, 2, 3, 4, 5]}
                renderItem={renderChatItem}
                keyExtractor={(item) => item.toString()}
                contentContainerStyle={styles.list}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 15,
        backgroundColor: Colors.white,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
    },
    searchWrapper: {
        padding: 20,
        backgroundColor: Colors.white,
        borderBottomWidth: 1,
        borderBottomColor: Colors.lightGrey,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.background,
        borderRadius: 12,
        paddingHorizontal: 15,
        height: 44,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 14,
        color: Colors.text,
    },
    list: {
        paddingVertical: 10,
    },
    chatCard: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: Colors.white,
        borderBottomWidth: 1,
        borderBottomColor: Colors.background,
    },
    avatarContainer: {
        position: 'relative',
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: Colors.lightGrey,
    },
    onlineBadge: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#16a34a',
        borderWidth: 2,
        borderColor: Colors.white,
    },
    chatInfo: {
        flex: 1,
        marginLeft: 15,
        justifyContent: 'center',
    },
    chatHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    customerName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.text,
    },
    chatTime: {
        fontSize: 12,
        color: Colors.textSecondary,
    },
    lastMessage: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginTop: 4,
    },
    chatFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
    },
    orderLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: Colors.background,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    orderLabelText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: Colors.textSecondary,
    },
    unreadBadge: {
        backgroundColor: Colors.primary,
        width: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    unreadText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: Colors.white,
    },
});

export default VendorChatScreen;
