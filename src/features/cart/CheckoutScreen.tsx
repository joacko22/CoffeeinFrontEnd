import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    Alert,
    SafeAreaView,
    StatusBar,
    Image,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { clearCart } from './cartSlice';
import api from '../../services/api';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';

const CheckoutScreen = ({ navigation }: any) => {
    const { items, total } = useSelector((state: RootState) => state.cart);
    const dispatch = useDispatch();

    const [method, setMethod] = useState<'DELIVERY' | 'PICKUP'>('PICKUP');
    const [payment, setPayment] = useState<'CASH' | 'CARD'>('CARD');
    const [isLoading, setIsLoading] = useState(false);

    const tax = total * 0.1;
    const deliveryFee = method === 'DELIVERY' ? 2.50 : 0;
    const finalTotal = total + tax + deliveryFee;

    const handlePlaceOrder = async () => {
        setIsLoading(true);
        try {
            const orderData = {
                products: items.map((item: any) => ({
                    productId: item.id,
                    quantity: item.quantity,
                })),
                paymentMethod: payment,
                deliveryMethod: method,
                deliveryAddress: method === 'DELIVERY' ? 'Av. Santa Fe 1234, CABA' : undefined // TODO: Replace this once User Profiles have addresses
            };

            const response = await api.post('/order', orderData);

            dispatch(clearCart());
            navigation.replace('OrderSuccess', { orderId: response.data.id });
        } catch (error: any) {
            const message = error.response?.data?.message || 'Error al procesar el pedido';
            Alert.alert('Error', message);
        } finally {
            setIsLoading(false);
        }
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Finalizar Compra</Text>
            <View style={{ width: 24 }} />
        </View>
    );

    const renderSteps = () => (
        <View style={styles.stepsContainer}>
            <View style={styles.stepItem}>
                <View style={[styles.stepDot, styles.stepDotCompleted]}>
                    <Ionicons name="checkmark" size={14} color={Colors.white} />
                </View>
                <Text style={styles.stepLabel}>Carrito</Text>
            </View>
            <View style={[styles.stepLine, styles.stepLineActive]} />
            <View style={styles.stepItem}>
                <View style={[styles.stepDot, styles.stepDotActive]}>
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

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            {renderHeader()}
            {renderSteps()}

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                <Text style={styles.sectionTitle}>Método de Entrega</Text>
                <View style={styles.methodRow}>
                    <TouchableOpacity
                        style={[styles.methodCard, method === 'PICKUP' && styles.methodCardActive]}
                        onPress={() => setMethod('PICKUP')}
                    >
                        <View style={[styles.methodIconBg, method === 'PICKUP' && styles.methodIconBgActive]}>
                            <Ionicons name="walk" size={24} color={method === 'PICKUP' ? Colors.white : Colors.textSecondary} />
                        </View>
                        <Text style={[styles.methodText, method === 'PICKUP' && styles.methodTextActive]}>Take Away</Text>
                        <Text style={[styles.methodSub, method === 'PICKUP' && styles.methodSubActive]}>Gratis</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.methodCard, method === 'DELIVERY' && styles.methodCardActive]}
                        onPress={() => setMethod('DELIVERY')}
                    >
                        <View style={[styles.methodIconBg, method === 'DELIVERY' && styles.methodIconBgActive]}>
                            <Ionicons name="bicycle" size={24} color={method === 'DELIVERY' ? Colors.white : Colors.textSecondary} />
                        </View>
                        <Text style={[styles.methodText, method === 'DELIVERY' && styles.methodTextActive]}>Delivery</Text>
                        <Text style={[styles.methodSub, method === 'DELIVERY' && styles.methodSubActive]}>$2.50</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Dirección de Entrega</Text>
                    <TouchableOpacity>
                        <Text style={styles.editLink}>Editar</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.addressCard}>
                    <View style={styles.addressIconBg}>
                        <Ionicons name="location" size={20} color={Colors.primary} />
                    </View>
                    <View style={styles.addressInfo}>
                        <Text style={styles.addressName}>Mi Casa (Principal)</Text>
                        <Text style={styles.addressDetail}>Av. Santa Fe 1234, CABA</Text>
                    </View>
                </View>

                <Text style={styles.sectionTitle}>Método de Pago</Text>
                <TouchableOpacity
                    style={[styles.paymentCard, payment === 'CARD' && styles.paymentCardActive]}
                    onPress={() => setPayment('CARD')}
                >
                    <View style={styles.paymentIconBg}>
                        <Ionicons name="card" size={20} color={Colors.text} />
                    </View>
                    <View style={styles.paymentInfo}>
                        <Text style={styles.paymentName}>Tarjeta de Crédito</Text>
                        <Text style={styles.paymentDetail}>Visa terminada en 4567</Text>
                    </View>
                    <View style={[styles.radio, payment === 'CARD' && styles.radioActive]}>
                        {payment === 'CARD' && <View style={styles.radioInner} />}
                    </View>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.paymentCard, payment === 'CASH' && styles.paymentCardActive]}
                    onPress={() => setPayment('CASH')}
                >
                    <View style={styles.paymentIconBg}>
                        <Ionicons name="cash" size={20} color={Colors.text} />
                    </View>
                    <View style={styles.paymentInfo}>
                        <Text style={styles.paymentName}>Efectivo</Text>
                        <Text style={styles.paymentDetail}>Pagar al recibir</Text>
                    </View>
                    <View style={[styles.radio, payment === 'CASH' && styles.radioActive]}>
                        {payment === 'CASH' && <View style={styles.radioInner} />}
                    </View>
                </TouchableOpacity>
            </ScrollView>

            <View style={styles.footer}>
                <View style={styles.footerInfo}>
                    <Text style={styles.footerLabel}>Total a pagar</Text>
                    <Text style={styles.footerValue}>${finalTotal.toFixed(2)}</Text>
                </View>
                <TouchableOpacity
                    style={[styles.placeOrderBtn, isLoading && styles.disabledBtn]}
                    onPress={handlePlaceOrder}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator color={Colors.white} />
                    ) : (
                        <>
                            <Text style={styles.placeOrderText}>Confirmar Pedido</Text>
                        </>
                    )}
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
        paddingVertical: 15,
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
    stepDotCompleted: {
        backgroundColor: '#16a34a',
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
    stepLineActive: {
        backgroundColor: '#16a34a',
    },
    scroll: {
        padding: 20,
        paddingBottom: 120,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.text,
        marginTop: 10,
        marginBottom: 15,
    },
    methodRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 25,
    },
    methodCard: {
        flex: 1,
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 15,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    methodCardActive: {
        borderColor: Colors.primary,
        backgroundColor: Colors.primary + '03',
    },
    methodIconBg: {
        width: 48,
        height: 48,
        borderRadius: 15,
        backgroundColor: Colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    methodIconBgActive: {
        backgroundColor: Colors.primary,
    },
    methodText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.text,
    },
    methodTextActive: {
        color: Colors.primary,
    },
    methodSub: {
        fontSize: 11,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    methodSubActive: {
        color: Colors.primary,
        fontWeight: 'bold',
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    editLink: {
        fontSize: 13,
        color: Colors.primary,
        fontWeight: 'bold',
    },
    addressCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 15,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
        marginBottom: 25,
    },
    addressIconBg: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: Colors.primary + '10',
        justifyContent: 'center',
        alignItems: 'center',
    },
    addressInfo: {
        flex: 1,
        marginLeft: 15,
    },
    addressName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.text,
    },
    addressDetail: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    paymentCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 15,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
        marginBottom: 12,
    },
    paymentCardActive: {
        borderColor: Colors.primary,
    },
    paymentIconBg: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: Colors.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    paymentInfo: {
        flex: 1,
        marginLeft: 15,
    },
    paymentName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.text,
    },
    paymentDetail: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    radio: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: Colors.lightGrey,
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioActive: {
        borderColor: Colors.primary,
    },
    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: Colors.primary,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: Colors.white,
        padding: 20,
        paddingBottom: 40,
        borderTopWidth: 1,
        borderTopColor: Colors.lightGrey,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    footerInfo: {
        flex: 1,
    },
    footerLabel: {
        fontSize: 12,
        color: Colors.textSecondary,
    },
    footerValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    placeOrderBtn: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 25,
        paddingVertical: 15,
        borderRadius: 18,
        elevation: 4,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    disabledBtn: {
        backgroundColor: Colors.grey,
    },
    placeOrderText: {
        color: Colors.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default CheckoutScreen;
