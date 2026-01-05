import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
    ActivityIndicator,
    RefreshControl,
    Alert,
} from 'react-native';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';
import api from '../../services/api';

const TABS = ['Nuevos', 'Preparando', 'Listos'];

const VendorOrdersScreen = ({ navigation }: any) => {
    const [activeTab, setActiveTab] = useState('Nuevos');
    const [orders, setOrders] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/order');
            setOrders(response.data);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const onRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await fetchOrders();
        setIsRefreshing(false);
    }, []);

    const updateOrderStatus = async (orderId: string, newStatus: string) => {
        try {
            await api.patch(`/order/${orderId}/status`, { status: newStatus });
            // Refresh local list
            setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
            Alert.alert('Éxito', `Pedido actualizado a: ${newStatus}`);
        } catch (error) {
            Alert.alert('Error', 'No se pudo actualizar el estado del pedido');
        }
    };

    const getFilteredOrders = () => {
        const statusMap: any = {
            'Nuevos': 'PENDING',
            'Preparando': 'PREPARING',
            'Listos': 'READY',
        };
        return orders.filter(o => o.status === statusMap[activeTab]);
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Gestión de Pedidos</Text>
            <TouchableOpacity onPress={onRefresh}>
                <Ionicons name="refresh" size={22} color={Colors.text} />
            </TouchableOpacity>
        </View>
    );

    const renderTabs = () => (
        <View style={styles.tabContainer}>
            {TABS.map((tab) => (
                <TouchableOpacity
                    key={tab}
                    style={[styles.tab, activeTab === tab && styles.activeTab]}
                    onPress={() => setActiveTab(tab)}
                >
                    <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
                    {activeTab === tab && <View style={styles.tabIndicator} />}
                </TouchableOpacity>
            ))}
        </View>
    );

    const renderOrderItem = ({ item }: { item: any }) => (
        <View style={styles.orderCard}>
            <View style={styles.orderHeader}>
                <View>
                    <Text style={styles.orderNumber}>Pedido #{item.id.slice(0, 8)}</Text>
                    <Text style={styles.orderTime}>{new Date(item.createdAt).toLocaleTimeString()}</Text>
                </View>
                <Text style={styles.orderPrice}>${item.total.toFixed(2)}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.orderItems}>
                {item.products?.map((op: any, index: number) => (
                    <Text key={index} style={styles.itemText}>
                        {op.quantity}x {op.product?.name || 'Producto'}
                    </Text>
                ))}
            </View>

            <View style={styles.actionRow}>
                {activeTab === 'Nuevos' ? (
                    <>
                        <TouchableOpacity
                            style={[styles.actionBtn, styles.rejectBtn]}
                            onPress={() => updateOrderStatus(item.id, 'CANCELLED')}
                        >
                            <Text style={styles.rejectText}>Rechazar</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionBtn, styles.acceptBtn]}
                            onPress={() => updateOrderStatus(item.id, 'PREPARING')}
                        >
                            <Text style={styles.acceptText}>Aceptar</Text>
                        </TouchableOpacity>
                    </>
                ) : activeTab === 'Preparando' ? (
                    <TouchableOpacity
                        style={[styles.actionBtn, styles.doneBtn]}
                        onPress={() => updateOrderStatus(item.id, 'READY')}
                    >
                        <Text style={styles.doneText}>Listo para retirar</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={[styles.actionBtn, styles.deliverBtn]}
                        onPress={() => updateOrderStatus(item.id, 'DELIVERED')}
                    >
                        <Text style={styles.deliverText}>Marcar como Entregado</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            {renderHeader()}
            {renderTabs()}
            {isLoading ? (
                <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 50 }} />
            ) : (
                <FlatList
                    data={getFilteredOrders()}
                    renderItem={renderOrderItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Ionicons name="receipt-outline" size={60} color={Colors.lightGrey} />
                            <Text style={styles.emptyText}>No hay pedidos en esta sección</Text>
                        </View>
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
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: Colors.white,
        paddingHorizontal: 10,
        borderBottomWidth: 1,
        borderBottomColor: Colors.lightGrey,
    },
    tab: {
        flex: 1,
        paddingVertical: 15,
        alignItems: 'center',
        position: 'relative',
    },
    activeTab: {},
    tabText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    activeTabText: {
        color: Colors.primary,
    },
    tabIndicator: {
        position: 'absolute',
        bottom: 0,
        width: '60%',
        height: 3,
        backgroundColor: Colors.primary,
        borderRadius: 3,
    },
    list: {
        padding: 20,
    },
    orderCard: {
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 15,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    orderNumber: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.text,
    },
    orderTime: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    orderPrice: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.background,
        marginVertical: 12,
    },
    orderItems: {
        marginBottom: 15,
    },
    itemText: {
        fontSize: 14,
        color: Colors.text,
        marginBottom: 4,
    },
    actionRow: {
        flexDirection: 'row',
        gap: 10,
    },
    actionBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    rejectBtn: {
        backgroundColor: Colors.background,
    },
    rejectText: {
        color: Colors.textSecondary,
        fontWeight: 'bold',
    },
    acceptBtn: {
        backgroundColor: Colors.primary,
    },
    acceptText: {
        color: Colors.white,
        fontWeight: 'bold',
    },
    doneBtn: {
        backgroundColor: '#16a34a',
    },
    doneText: {
        color: Colors.white,
        fontWeight: 'bold',
    },
    deliverBtn: {
        backgroundColor: Colors.secondary,
    },
    deliverText: {
        color: Colors.white,
        fontWeight: 'bold',
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 100,
    },
    emptyText: {
        marginTop: 10,
        color: Colors.textSecondary,
        fontSize: 14,
    },
});

export default VendorOrdersScreen;
