import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    SafeAreaView,
    Dimensions,
    StatusBar,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { removeFromCart, updateQuantity, clearCart } from './cartSlice';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';

const { width } = Dimensions.get('window');

const CartScreen = ({ navigation }: any) => {
    const { items, total } = useSelector((state: RootState) => state.cart);
    const dispatch = useDispatch();

    const handleUpdateQuantity = (id: string, currentQty: number, delta: number) => {
        const newQty = currentQty + delta;
        if (newQty > 0) {
            dispatch(updateQuantity({ id, quantity: newQty }));
        } else {
            dispatch(removeFromCart(id));
        }
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Carrito de Compras</Text>
            <TouchableOpacity onPress={() => dispatch(clearCart())}>
                <Ionicons name="trash-outline" size={22} color={Colors.error} />
            </TouchableOpacity>
        </View>
    );

    const renderSteps = () => (
        <View style={styles.stepsContainer}>
            <View style={styles.stepItem}>
                <View style={[styles.stepDot, styles.stepDotActive]}>
                    <Text style={styles.stepNumber}>1</Text>
                </View>
                <Text style={styles.stepLabel}>Carrito</Text>
            </View>
            <View style={styles.stepLine} />
            <View style={styles.stepItem}>
                <View style={styles.stepDot}>
                    <Text style={styles.stepNumber}>2</Text>
                </View>
                <Text style={styles.stepLabel}>Entrega</Text>
            </View>
            <View style={styles.stepLine} />
            <View style={styles.stepItem}>
                <View style={styles.stepDot}>
                    <Text style={styles.stepNumber}>3</Text>
                </View>
                <Text style={styles.stepLabel}>Pago</Text>
            </View>
        </View>
    );

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.cartItem}>
            <Image
                source={{ uri: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=150&q=80' }}
                style={styles.itemImage}
            />
            <View style={styles.itemInfo}>
                <View style={styles.itemHeader}>
                    <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
                </View>
                <Text style={styles.itemSub}>Café de Especialidad</Text>

                <View style={styles.itemFooter}>
                    <View style={styles.qtyContainer}>
                        <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => handleUpdateQuantity(item.id, item.quantity, -1)}
                        >
                            <Ionicons name="remove" size={16} color={Colors.text} />
                        </TouchableOpacity>
                        <Text style={styles.qtyText}>{item.quantity}</Text>
                        <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => handleUpdateQuantity(item.id, item.quantity, 1)}
                        >
                            <Ionicons name="add" size={16} color={Colors.primary} />
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity onPress={() => dispatch(removeFromCart(item.id))}>
                        <Text style={styles.removeText}>Eliminar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    if (items.length === 0) {
        return (
            <SafeAreaView style={styles.emptyContainer}>
                <StatusBar barStyle="dark-content" />
                <View style={styles.emptyIconContainer}>
                    <Ionicons name="cart-outline" size={80} color={Colors.primary + '40'} />
                </View>
                <Text style={styles.emptyTitle}>Tu carrito está vacío</Text>
                <Text style={styles.emptySubtitle}>Agrega algunos de nuestros cafés premium para comenzar tu experiencia.</Text>
                <TouchableOpacity
                    style={styles.browseBtn}
                    onPress={() => navigation.navigate('Catalog')}
                >
                    <Text style={styles.browseBtnText}>Explorar Menú</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    const subtotal = total;
    const tax = subtotal * 0.1;
    const delivery = 2.50;

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            {renderHeader()}
            {renderSteps()}

            <FlatList
                data={items}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />

            <View style={styles.summaryContainer}>
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Subtotal</Text>
                    <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
                </View>
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>IVA (10%)</Text>
                    <Text style={styles.summaryValue}>${tax.toFixed(2)}</Text>
                </View>
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Envío</Text>
                    <Text style={styles.summaryValue}>${delivery.toFixed(2)}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalValue}>${(subtotal + tax + delivery).toFixed(2)}</Text>
                </View>

                <TouchableOpacity
                    style={styles.checkoutBtn}
                    onPress={() => navigation.navigate('Checkout')}
                >
                    <Text style={styles.checkoutBtnText}>Continuar a Entrega</Text>
                    <Ionicons name="arrow-forward" size={20} color={Colors.white} />
                </TouchableOpacity>
            </View>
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
    stepsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 20,
        backgroundColor: Colors.white,
        borderBottomWidth: 1,
        borderBottomColor: Colors.lightGrey,
    },
    stepItem: {
        alignItems: 'center',
        gap: 4,
    },
    stepDot: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: Colors.lightGrey,
        justifyContent: 'center',
        alignItems: 'center',
    },
    stepDotActive: {
        backgroundColor: Colors.primary,
    },
    stepNumber: {
        fontSize: 12,
        fontWeight: 'bold',
        color: Colors.white,
    },
    stepLabel: {
        fontSize: 10,
        fontWeight: 'bold',
        color: Colors.textSecondary,
    },
    stepLine: {
        width: 40,
        height: 2,
        backgroundColor: Colors.lightGrey,
        marginHorizontal: 10,
        marginBottom: 15,
    },
    listContent: {
        padding: 20,
        paddingBottom: 120,
    },
    cartItem: {
        flexDirection: 'row',
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 12,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
    },
    itemImage: {
        width: 80,
        height: 80,
        borderRadius: 15,
        backgroundColor: Colors.lightGrey,
    },
    itemInfo: {
        flex: 1,
        marginLeft: 15,
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    itemName: {
        fontSize: 15,
        fontWeight: 'bold',
        color: Colors.text,
        flex: 1,
    },
    itemPrice: {
        fontSize: 15,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    itemSub: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    itemFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
    },
    qtyContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.background,
        borderRadius: 10,
        padding: 2,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    qtyBtn: {
        width: 28,
        height: 28,
        justifyContent: 'center',
        alignItems: 'center',
    },
    qtyText: {
        fontSize: 14,
        fontWeight: 'bold',
        marginHorizontal: 10,
        color: Colors.text,
    },
    removeText: {
        fontSize: 12,
        color: Colors.error,
        fontWeight: 'bold',
    },
    summaryContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: Colors.white,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 25,
        paddingBottom: 40,
        elevation: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -10 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    summaryLabel: {
        fontSize: 14,
        color: Colors.textSecondary,
    },
    summaryValue: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.text,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.background,
        marginVertical: 15,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
    },
    totalValue: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    checkoutBtn: {
        backgroundColor: Colors.primary,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
        borderRadius: 18,
        elevation: 4,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    checkoutBtnText: {
        color: Colors.white,
        fontSize: 16,
        fontWeight: 'bold',
        marginRight: 10,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
        backgroundColor: Colors.white,
    },
    emptyIconContainer: {
        width: 160,
        height: 160,
        borderRadius: 80,
        backgroundColor: Colors.primary + '08',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30,
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.text,
    },
    emptySubtitle: {
        fontSize: 14,
        color: Colors.textSecondary,
        textAlign: 'center',
        marginTop: 10,
        lineHeight: 20,
    },
    browseBtn: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 30,
        paddingVertical: 15,
        borderRadius: 18,
        marginTop: 40,
    },
    browseBtnText: {
        color: Colors.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default CartScreen;
