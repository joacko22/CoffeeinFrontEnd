import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
    TextInput,
    ActivityIndicator,
    RefreshControl,
    Alert,
} from 'react-native';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';
import api from '../../services/api';

const UserManagement = ({ navigation }: any) => {
    const [search, setSearch] = useState('');
    const [users, setUsers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/admin/users');
            setUsers(response.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const onRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await fetchUsers();
        setIsRefreshing(false);
    }, []);

    const handleRoleChange = async (userId: string, currentRole: string) => {
        const newRole = currentRole === 'VENDOR' ? 'CUSTOMER' : 'VENDOR';
        const endpoint = currentRole === 'VENDOR' ? 'demote-customer' : 'promote-vendor';

        Alert.alert(
            'Confirmar cambio',
            `¿Deseas cambiar el rol de este usuario a ${newRole}?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Confirmar',
                    onPress: async () => {
                        try {
                            await api.patch(`/admin/user/${userId}/${endpoint}`);
                            Alert.alert('Éxito', 'Rol actualizado correctamente');
                            fetchUsers();
                        } catch (error) {
                            Alert.alert('Error', 'No se pudo actualizar el rol');
                        }
                    }
                }
            ]
        );
    };

    const getFilteredUsers = () => {
        return users.filter(user =>
            `${user.firstName} ${user.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
            user.email.toLowerCase().includes(search.toLowerCase())
        );
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Gestión de Usuarios</Text>
            <TouchableOpacity onPress={onRefresh}>
                <Ionicons name="refresh" size={22} color={Colors.primary} />
            </TouchableOpacity>
        </View>
    );

    const renderUserItem = ({ item }: { item: any }) => (
        <View style={styles.userCard}>
            <View style={styles.userAvatar}>
                <Text style={styles.avatarText}>
                    {(item.firstName?.[0] || '') + (item.lastName?.[0] || '') || 'U'}
                </Text>
            </View>
            <View style={styles.userInfo}>
                <Text style={styles.userName}>{item.firstName} {item.lastName}</Text>
                <Text style={styles.userEmail}>{item.email}</Text>
                <View style={[
                    styles.roleBadge,
                    { backgroundColor: item.role === 'ADMIN' ? Colors.primary + '20' : Colors.background }
                ]}>
                    <Text style={[
                        styles.roleText,
                        { color: item.role === 'ADMIN' ? Colors.primary : Colors.textSecondary }
                    ]}>{item.role}</Text>
                </View>
            </View>
            <TouchableOpacity
                style={styles.moreBtn}
                onPress={() => handleRoleChange(item.id, item.role)}
            >
                <Ionicons name="swap-horizontal" size={20} color={Colors.primary} />
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            {renderHeader()}
            <View style={styles.searchWrapper}>
                <View style={styles.searchContainer}>
                    <Ionicons name="search" size={20} color={Colors.grey} />
                    <TextInput
                        placeholder="Buscar por nombre o email..."
                        style={styles.searchInput}
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
            </View>
            {isLoading ? (
                <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 50 }} />
            ) : (
                <FlatList
                    data={getFilteredUsers()}
                    renderItem={renderUserItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.list}
                    refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>No se encontraron usuarios</Text>
                    }
                />
            )}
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
        padding: 20,
    },
    userCard: {
        flexDirection: 'row',
        backgroundColor: Colors.white,
        borderRadius: 15,
        padding: 15,
        marginBottom: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    userAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.primary + '20',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    userInfo: {
        flex: 1,
        marginLeft: 15,
    },
    userName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.text,
    },
    userEmail: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    roleBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        marginTop: 6,
    },
    roleText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    moreBtn: {
        padding: 10,
    },
    emptyText: {
        textAlign: 'center',
        color: Colors.textSecondary,
        marginTop: 50,
    },
});

export default UserManagement;
