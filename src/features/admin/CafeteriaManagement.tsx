import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
    Image,
    ActivityIndicator,
    RefreshControl,
    Alert,
} from 'react-native';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';
import api from '../../services/api';

const TABS = ['Activas', 'Inactivas'];

const CafeteriaManagement = ({ navigation }: any) => {
    const [activeTab, setActiveTab] = useState('Activas');
    const [cafeterias, setCafeterias] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        fetchCafeterias();
    }, []);

    const fetchCafeterias = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/cafeteria/admin/all');
            setCafeterias(response.data);
        } catch (error) {
            console.error('Error fetching cafeterias:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const onRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await fetchCafeterias();
        setIsRefreshing(false);
    }, []);

    const toggleCafeteriaStatus = async (id: string, currentActive: boolean) => {
        try {
            await api.patch(`/cafeteria/${id}`, { isActive: !currentActive });
            Alert.alert('Éxito', `Cafetería ${!currentActive ? 'activada' : 'desactivada'} correctamente`);
            fetchCafeterias();
        } catch (error) {
            Alert.alert('Error', 'No se pudo actualizar el estado de la cafetería');
        }
    };

    const getFilteredCafeterias = () => {
        return cafeterias.filter(c =>
            activeTab === 'Activas' ? c.isActive : !c.isActive
        );
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Gestión de Cafeterías</Text>
            <TouchableOpacity onPress={onRefresh}>
                <Ionicons name="filter-outline" size={22} color={Colors.text} />
            </TouchableOpacity>
        </View>
    );

    const renderCafeteriaItem = ({ item }: { item: any }) => (
        <View style={styles.storeCard}>
            <Image
                source={{ uri: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=150&q=80' }}
                style={styles.storeImage}
            />
            <View style={styles.storeInfo}>
                <Text style={styles.storeName}>{item.name}</Text>
                <Text style={styles.storeOwner}>Dueño: {item.owner?.firstName} {item.owner?.lastName}</Text>
                <View style={[
                    styles.statusBadge,
                    { backgroundColor: item.isActive ? '#dcfce7' : '#fee2e2' }
                ]}>
                    <Text style={[
                        styles.statusText,
                        { color: item.isActive ? '#15803d' : '#b91c1c' }
                    ]}>{item.isActive ? 'ACTIVA' : 'INACTIVA'}</Text>
                </View>
            </View>
            <View style={styles.actionColumn}>
                <TouchableOpacity
                    style={[styles.approveBtn, { backgroundColor: item.isActive ? Colors.error : '#16a34a' }]}
                    onPress={() => toggleCafeteriaStatus(item.id, item.isActive)}
                >
                    <Ionicons name={item.isActive ? "close" : "checkmark"} size={18} color={Colors.white} />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            {renderHeader()}
            <View style={styles.tabBar}>
                {TABS.map(tab => (
                    <TouchableOpacity
                        key={tab}
                        style={[styles.tab, activeTab === tab && styles.activeTab]}
                        onPress={() => setActiveTab(tab)}
                    >
                        <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
                    </TouchableOpacity>
                ))}
            </View>
            {isLoading ? (
                <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 50 }} />
            ) : (
                <FlatList
                    data={getFilteredCafeterias()}
                    renderItem={renderCafeteriaItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.list}
                    refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>No hay cafeterías en esta sección</Text>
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
    tabBar: {
        flexDirection: 'row',
        backgroundColor: Colors.white,
        paddingHorizontal: 15,
        borderBottomWidth: 1,
        borderBottomColor: Colors.lightGrey,
    },
    tab: {
        paddingVertical: 12,
        paddingHorizontal: 15,
        marginRight: 10,
    },
    activeTab: {
        borderBottomWidth: 3,
        borderBottomColor: Colors.primary,
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    activeTabText: {
        color: Colors.primary,
    },
    list: {
        padding: 20,
    },
    storeCard: {
        flexDirection: 'row',
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 15,
        marginBottom: 15,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    storeImage: {
        width: 60,
        height: 60,
        borderRadius: 12,
    },
    storeInfo: {
        flex: 1,
        marginLeft: 15,
    },
    storeName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.text,
    },
    storeOwner: {
        fontSize: 11,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    statusBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        marginTop: 8,
    },
    statusText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    actionColumn: {
        gap: 8,
    },
    approveBtn: {
        width: 40,
        height: 40,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        textAlign: 'center',
        color: Colors.textSecondary,
        marginTop: 50,
    },
});

export default CafeteriaManagement;
