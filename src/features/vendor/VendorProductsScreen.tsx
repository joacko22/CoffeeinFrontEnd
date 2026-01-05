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
    Image,
    Switch,
    ScrollView,
    ActivityIndicator,
    RefreshControl,
    Alert,
} from 'react-native';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';
import api from '../../services/api';

const VendorProductsScreen = ({ navigation }: any) => {
    const [search, setSearch] = useState('');
    const [products, setProducts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/cafeteria/owner/my');
            // Assuming one cafeteria for now
            const myProducts = response.data[0]?.products || [];
            setProducts(myProducts);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const onRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await fetchProducts();
        setIsRefreshing(false);
    }, []);

    const toggleStock = async (productId: string, currentStock: number) => {
        try {
            const newStock = currentStock > 0 ? 0 : 15; // Simple toggle for now
            await api.patch(`/product/${productId}`, { stock: newStock });
            setProducts(prev => prev.map(p => p.id === productId ? { ...p, stock: newStock } : o));
            fetchProducts(); // Refresh for safety
        } catch (error) {
            Alert.alert('Error', 'No se pudo actualizar el stock');
        }
    };

    const getFilteredProducts = () => {
        return products.filter(p =>
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.description?.toLowerCase().includes(search.toLowerCase())
        );
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Gestión de Productos</Text>
            <TouchableOpacity onPress={onRefresh}>
                <Ionicons name="refresh" size={22} color={Colors.text} />
            </TouchableOpacity>
        </View>
    );

    const renderSummary = () => (
        <View style={styles.summaryContainer}>
            <View style={styles.summaryCard}>
                <Text style={styles.summaryValue}>{products.length}</Text>
                <Text style={styles.summaryLabel}>Total Productos</Text>
            </View>
            <View style={[styles.summaryCard, { borderLeftWidth: 1, borderLeftColor: Colors.lightGrey }]}>
                <Text style={[styles.summaryValue, { color: Colors.error }]}>
                    {products.filter(p => p.stock <= 5).length}
                </Text>
                <Text style={styles.summaryLabel}>Stock Bajo</Text>
            </View>
        </View>
    );

    const renderSearchBar = () => (
        <View style={styles.searchWrapper}>
            <View style={styles.searchContainer}>
                <Ionicons name="search" size={20} color={Colors.grey} />
                <TextInput
                    placeholder="Buscar producto..."
                    style={styles.searchInput}
                    value={search}
                    onChangeText={setSearch}
                />
            </View>
        </View>
    );

    const renderProductItem = ({ item }: { item: any }) => (
        <View style={styles.productCard}>
            <Image
                source={{ uri: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=150&q=80' }}
                style={styles.productImage}
            />
            <View style={styles.productInfo}>
                <Text style={styles.productName}>{item.name}</Text>
                <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
                <View style={styles.stockStatus}>
                    <Ionicons name="cube-outline" size={14} color={Colors.textSecondary} />
                    <Text style={[styles.stockText, item.stock <= 5 && { color: Colors.error, fontWeight: 'bold' }]}>
                        Stock: {item.stock}
                    </Text>
                </View>
            </View>
            <View style={styles.productActions}>
                <View style={styles.toggleRow}>
                    <Text style={styles.toggleLabel}>{item.stock > 0 ? 'Activo' : 'Agotado'}</Text>
                    <Switch
                        value={item.stock > 0}
                        onValueChange={() => toggleStock(item.id, item.stock)}
                        trackColor={{ false: '#767577', true: Colors.primary + '80' }}
                        thumbColor={item.stock > 0 ? Colors.primary : '#f4f3f4'}
                    />
                </View>
                <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => Alert.alert('Info', 'Funcionalidad de edición completa próximamente.')}
                >
                    <Ionicons name="create-outline" size={18} color={Colors.primary} />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            {renderHeader()}
            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
            >
                {renderSummary()}
                {renderSearchBar()}
                <View style={styles.listContainer}>
                    {isLoading ? (
                        <ActivityIndicator size="large" color={Colors.primary} />
                    ) : getFilteredProducts().length > 0 ? (
                        getFilteredProducts().map((item) => (
                            <View key={item.id}>{renderProductItem({ item })}</View>
                        ))
                    ) : (
                        <Text style={styles.emptyText}>No se encontraron productos</Text>
                    )}
                </View>
            </ScrollView>
            <TouchableOpacity
                style={styles.fab}
                onPress={() => Alert.alert('Info', 'Próximamente: Diálogo para agregar producto.')}
            >
                <Ionicons name="add" size={30} color={Colors.white} />
            </TouchableOpacity>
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
    summaryContainer: {
        flexDirection: 'row',
        backgroundColor: Colors.white,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: Colors.lightGrey,
    },
    summaryCard: {
        flex: 1,
        alignItems: 'center',
    },
    summaryValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
    },
    summaryLabel: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    searchWrapper: {
        padding: 20,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.white,
        borderRadius: 15,
        paddingHorizontal: 15,
        height: 48,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 15,
        color: Colors.text,
    },
    listContainer: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    productCard: {
        flexDirection: 'row',
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
        alignItems: 'center',
    },
    productImage: {
        width: 70,
        height: 70,
        borderRadius: 12,
        backgroundColor: Colors.lightGrey,
    },
    productInfo: {
        flex: 1,
        marginLeft: 12,
    },
    productName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.text,
    },
    productPrice: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.primary,
        marginTop: 2,
    },
    stockStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 4,
    },
    stockText: {
        fontSize: 11,
        color: Colors.textSecondary,
    },
    productActions: {
        alignItems: 'flex-end',
        gap: 8,
    },
    toggleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    toggleLabel: {
        fontSize: 10,
        color: Colors.textSecondary,
        fontWeight: 'bold',
    },
    editBtn: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: Colors.primary + '10',
        justifyContent: 'center',
        alignItems: 'center',
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
    },
    emptyText: {
        textAlign: 'center',
        color: Colors.textSecondary,
        marginTop: 50,
    },
});

export default VendorProductsScreen;
