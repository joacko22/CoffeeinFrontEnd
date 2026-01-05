import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    ActivityIndicator,
    SafeAreaView,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import api from '../../services/api';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';

const OrdersListScreen = ({ navigation }: any) => {
    const [orders, setOrders] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await api.get('/order');
            setOrders(response.data);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const onRefresh = async () => {
        setIsRefreshing(true);
        await fetchOrders();
        setIsRefreshing(false);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING': return Colors.accent;
            case 'COMPLETED': return '#4CAF50';
            case 'CANCELLED': return Colors.error;
            default: return Colors.grey;
        }
    };

    const renderOrder = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={styles.orderCard}
            onPress={() => {/* Navigate to Order Detail if needed */ }}
        >
            <View style={styles.orderHeader}>
                <Text style={styles.orderId}>Order #{item.id.substring(0, 8).toUpperCase()}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                    <Text style={styles.statusText}>{item.status}</Text>
                </View>
            </View>

            <Text style={styles.orderDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>

            <View style={styles.productsSummary}>
                <Text style={styles.productsText}>
                    {item.products.length} {item.products.length === 1 ? 'item' : 'items'}
                </Text>
                <Text style={styles.orderTotal}>${item.total.toFixed(2)}</Text>
            </View>
        </TouchableOpacity>
    );

    if (isLoading && !isRefreshing) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={orders}
                renderItem={renderOrder}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="receipt-outline" size={80} color={Colors.lightGrey} />
                        <Text style={styles.emptyText}>You haven't placed any orders yet.</Text>
                        <TouchableOpacity
                            style={styles.orderNowBtn}
                            onPress={() => navigation.navigate('Catalog')}
                        >
                            <Text style={styles.orderNowText}>Order Now</Text>
                        </TouchableOpacity>
                    </View>
                }
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        padding: 20,
    },
    orderCard: {
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 20,
        marginBottom: 15,
        elevation: 2,
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    orderId: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.primaryDark,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 10,
    },
    statusText: {
        color: Colors.white,
        fontSize: 10,
        fontWeight: 'bold',
    },
    orderDate: {
        fontSize: 13,
        color: Colors.grey,
        marginBottom: 15,
    },
    productsSummary: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
    },
    productsText: {
        fontSize: 14,
        color: Colors.grey,
    },
    orderTotal: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100,
    },
    emptyText: {
        fontSize: 16,
        color: Colors.grey,
        marginTop: 20,
        textAlign: 'center',
    },
    orderNowBtn: {
        marginTop: 30,
        backgroundColor: Colors.primary,
        paddingHorizontal: 40,
        paddingVertical: 15,
        borderRadius: 20,
    },
    orderNowText: {
        color: Colors.white,
        fontWeight: 'bold',
        fontSize: 16,
    },
});

export default OrdersListScreen;
