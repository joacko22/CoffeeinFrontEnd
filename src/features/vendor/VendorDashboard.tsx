import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
    Dimensions,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';
import api from '../../services/api';

const { width } = Dimensions.get('window');

const VendorDashboard = ({ navigation }: any) => {
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [stats, setStats] = useState({
        sales: 0,
        pendingOrders: 0,
        rating: 0,
        outOfStock: 0,
    });
    const [recentOrders, setRecentOrders] = useState<any[]>([]);
    const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setIsLoading(true);
        try {
            // Fetch my cafeterias to get products and rating
            const cafeteriaRes = await api.get('/cafeteria/owner/my');
            const myCafeteria = cafeteriaRes.data[0]; // Assuming one for now

            // Fetch orders
            const ordersRes = await api.get('/order');
            const orders = ordersRes.data;

            // Calculate Stats
            const deliveredOrders = orders.filter((o: any) => o.status === 'DELIVERED');
            const monthlySales = deliveredOrders.reduce((acc: number, o: any) => acc + o.total, 0);
            const pending = orders.filter((o: any) => ['PENDING', 'PREPARING', 'READY'].includes(o.status)).length;

            const outOfStock = myCafeteria?.products.filter((p: any) => p.stock === 0).length || 0;
            const lowStock = myCafeteria?.products.filter((p: any) => p.stock > 0 && p.stock <= 5) || [];

            setStats({
                sales: monthlySales,
                pendingOrders: pending,
                rating: 4.8, // Mock for now until reviews are aggregated
                outOfStock: outOfStock,
            });

            setRecentOrders(orders.slice(0, 3));
            setLowStockProducts(lowStock);
        } catch (error) {
            console.error('Error fetching vendor dashboard:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const onRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await fetchDashboardData();
        setIsRefreshing(false);
    }, []);

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Dashboard Vendedor</Text>
            <TouchableOpacity onPress={onRefresh}>
                <Ionicons name="refresh-outline" size={22} color={Colors.text} />
            </TouchableOpacity>
        </View>
    );

    const renderKPIs = () => (
        <View style={styles.kpiContainer}>
            <View style={styles.kpiRow}>
                <View style={[styles.kpiCard, { backgroundColor: Colors.primary }]}>
                    <Text style={styles.kpiValue}>${stats.sales.toFixed(2)}</Text>
                    <Text style={styles.kpiLabel}>Ventas (Total)</Text>
                    <Ionicons name="trending-up" size={40} color="rgba(255,255,255,0.2)" style={styles.kpiIcon} />
                </View>
                <View style={[styles.kpiCard, { backgroundColor: Colors.secondary }]}>
                    <Text style={styles.kpiValue}>{stats.pendingOrders}</Text>
                    <Text style={styles.kpiLabel}>Pedidos Pendientes</Text>
                    <Ionicons name="time" size={40} color="rgba(255,255,255,0.2)" style={styles.kpiIcon} />
                </View>
            </View>
            <View style={styles.kpiRow}>
                <View style={[styles.kpiCard, { backgroundColor: '#16a34a' }]}>
                    <Text style={styles.kpiValue}>{stats.rating}</Text>
                    <Text style={styles.kpiLabel}>Valoración Media</Text>
                    <Ionicons name="star" size={40} color="rgba(255,255,255,0.2)" style={styles.kpiIcon} />
                </View>
                <View style={[styles.kpiCard, { backgroundColor: Colors.error }]}>
                    <Text style={styles.kpiValue}>{stats.outOfStock}</Text>
                    <Text style={styles.kpiLabel}>Agotados</Text>
                    <Ionicons name="alert-circle" size={40} color="rgba(255,255,255,0.2)" style={styles.kpiIcon} />
                </View>
            </View>
        </View>
    );

    const renderRecentOrders = () => (
        <View style={styles.section}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Pedidos Recientes</Text>
                <TouchableOpacity onPress={() => navigation.navigate('VendorOrders')}>
                    <Text style={styles.seeAll}>Ver todos</Text>
                </TouchableOpacity>
            </View>
            <View style={styles.orderList}>
                {recentOrders.length > 0 ? recentOrders.map((order) => (
                    <TouchableOpacity
                        key={order.id}
                        style={styles.orderItem}
                        onPress={() => navigation.navigate('VendorOrders')}
                    >
                        <View style={styles.orderIcon}>
                            <Ionicons name="receipt" size={20} color={Colors.primary} />
                        </View>
                        <View style={styles.orderInfo}>
                            <Text style={styles.orderCustomer}>Pedido #{order.id.slice(0, 6)}</Text>
                            <Text style={styles.orderDetails}>{order.products?.length || 0} productos • ${order.total.toFixed(2)}</Text>
                        </View>
                        <View style={[
                            styles.orderStatusBadge,
                            { backgroundColor: order.status === 'PENDING' ? Colors.warning + '20' : Colors.primary + '20' }
                        ]}>
                            <Text style={[
                                styles.orderStatusText,
                                { color: order.status === 'PENDING' ? Colors.warning : Colors.primary }
                            ]}>{order.status}</Text>
                        </View>
                    </TouchableOpacity>
                )) : (
                    <Text style={styles.emptyText}>No hay pedidos recientes</Text>
                )}
            </View>
        </View>
    );

    const renderStockAlerts = () => (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Alertas de Inventario</Text>
            {lowStockProducts.length > 0 ? lowStockProducts.map((p) => (
                <View key={p.id} style={styles.alertCard}>
                    <Ionicons name="warning" size={24} color={Colors.warning} />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.alertTitle}>Stock bajo: {p.name}</Text>
                        <Text style={styles.alertSub}>Solo quedan {p.stock} unidades.</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => navigation.navigate('VendorProducts')}
                    >
                        <Text style={styles.actionBtnText}>Reponer</Text>
                    </TouchableOpacity>
                </View>
            )) : (
                <View style={styles.alertCardSuccess}>
                    <Ionicons name="checkmark-circle" size={24} color="#16a34a" />
                    <Text style={styles.alertSuccessText}>Todo el inventario está al día.</Text>
                </View>
            )}
        </View>
    );

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scroll}
                refreshControl={
                    <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
                }
            >
                {renderHeader()}
                {renderKPIs()}
                {renderRecentOrders()}
                {renderStockAlerts()}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.background,
    },
    scroll: {
        paddingBottom: 30,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 20,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
    },
    kpiContainer: {
        paddingHorizontal: 15,
        gap: 12,
    },
    kpiRow: {
        flexDirection: 'row',
        gap: 12,
    },
    kpiCard: {
        flex: 1,
        borderRadius: 20,
        padding: 20,
        height: 120,
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
    },
    kpiValue: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.white,
    },
    kpiLabel: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 4,
    },
    kpiIcon: {
        position: 'absolute',
        bottom: -10,
        right: -10,
    },
    section: {
        marginTop: 25,
        paddingHorizontal: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 15,
    },
    seeAll: {
        fontSize: 13,
        color: Colors.primary,
        fontWeight: 'bold',
    },
    orderList: {
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 10,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    orderItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.background,
    },
    orderIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: Colors.primary + '10',
        justifyContent: 'center',
        alignItems: 'center',
    },
    orderInfo: {
        flex: 1,
        marginLeft: 12,
    },
    orderCustomer: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.text,
    },
    orderDetails: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    orderStatusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    orderStatusText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    alertCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.warning + '30',
        backgroundColor: Colors.warning + '05',
        marginBottom: 10,
    },
    alertCardSuccess: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#16a34a30',
        backgroundColor: '#16a34a05',
    },
    alertSuccessText: {
        fontSize: 14,
        color: '#16a34a',
        fontWeight: '500',
        marginLeft: 12,
    },
    alertTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.text,
    },
    alertSub: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    actionBtn: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
    },
    actionBtnText: {
        color: Colors.white,
        fontSize: 12,
        fontWeight: 'bold',
    },
    emptyText: {
        textAlign: 'center',
        color: Colors.textSecondary,
        padding: 20,
    },
});

export default VendorDashboard;
