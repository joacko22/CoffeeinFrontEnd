import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    Alert,
    Dimensions,
    SafeAreaView,
    StatusBar,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { addToCart } from '../cart/cartSlice';
import api from '../../services/api';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';

const { width } = Dimensions.get('window');

const ProductDetailScreen = ({ route, navigation }: any) => {
    const { productId } = route.params;
    const [product, setProduct] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const dispatch = useDispatch();

    useEffect(() => {
        fetchProductDetails();
    }, [productId]);

    const fetchProductDetails = async () => {
        try {
            const response = await api.get(`/product/${productId}`);
            setProduct(response.data);
        } catch (error) {
            console.error('Error fetching product details:', error);
            Alert.alert('Error', 'No se pudo cargar el producto');
            navigation.goBack();
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddToCart = () => {
        for (let i = 0; i < quantity; i++) {
            dispatch(addToCart({
                id: product.id,
                name: product.name,
                price: product.price
            }));
        }
        Alert.alert('¡Excelente elección!', `${quantity} ${product.name} agregado al carrito.`);
    };

    if (isLoading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
            <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
                {/* Image Section */}
                <View style={styles.imageHeader}>
                    <Image
                        source={{ uri: product.imageUrl || 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80' }}
                        style={styles.mainImage}
                    />
                    <View style={styles.headerOverlay}>
                        <TouchableOpacity
                            style={styles.roundBtn}
                            onPress={() => navigation.goBack()}
                        >
                            <Ionicons name="chevron-back" size={22} color={Colors.text} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.roundBtn}>
                            <Ionicons name="heart-outline" size={22} color={Colors.text} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Content Section */}
                <View style={styles.content}>
                    <View style={styles.handle} />

                    <View style={styles.infoRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.categoryName}>CAFÉ DE ESPECIALIDAD</Text>
                            <Text style={styles.productName}>{product.name}</Text>
                        </View>
                        <View style={styles.ratingBadge}>
                            <Ionicons name="star" size={14} color="#EAB308" />
                            <Text style={styles.ratingText}>4.8</Text>
                        </View>
                    </View>

                    <View style={styles.priceRow}>
                        <Text style={styles.price}>${product.price.toFixed(2)}</Text>
                        <View style={styles.qtyContainer}>
                            <TouchableOpacity
                                style={styles.qtyBtn}
                                onPress={() => setQuantity(Math.max(1, quantity - 1))}
                            >
                                <Ionicons name="remove" size={18} color={Colors.text} />
                            </TouchableOpacity>
                            <Text style={styles.qtyText}>{quantity}</Text>
                            <TouchableOpacity
                                style={styles.qtyBtn}
                                onPress={() => setQuantity(Math.min(product.stock, quantity + 1))}
                            >
                                <Ionicons name="add" size={18} color={Colors.primary} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <Text style={styles.sectionTitle}>Descripción</Text>
                    <Text style={styles.description}>
                        {product.description || 'Este café de especialidad ha sido seleccionado de las mejores fincas. Notas dulces, acidez balanceada y un aroma inconfundible que perdura en el paladar.'}
                    </Text>

                    <View style={styles.attributeGrid}>
                        <View style={styles.attributeItem}>
                            <View style={styles.attrIconBg}>
                                <Ionicons name="flame-outline" size={20} color={Colors.primary} />
                            </View>
                            <Text style={styles.attrLabel}>Tostado Medio</Text>
                        </View>
                        <View style={styles.attributeItem}>
                            <View style={styles.attrIconBg}>
                                <Ionicons name="leaf-outline" size={20} color={Colors.primary} />
                            </View>
                            <Text style={styles.attrLabel}>100% Arábica</Text>
                        </View>
                        <View style={styles.attributeItem}>
                            <View style={styles.attrIconBg}>
                                <Ionicons name="earth-outline" size={20} color={Colors.primary} />
                            </View>
                            <Text style={styles.attrLabel}>Origen único</Text>
                        </View>
                    </View>

                    <View style={styles.shopSection}>
                        <Image
                            source={{ uri: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=100&q=80' }}
                            style={styles.shopImage}
                        />
                        <View style={styles.shopInfo}>
                            <Text style={styles.shopName}>{product.cafeteria?.name || 'CoffeeIn Store'}</Text>
                            <Text style={styles.shopSub}>Vendedor verificado</Text>
                        </View>
                        <TouchableOpacity style={styles.viewShopBtn}>
                            <Text style={styles.viewShopText}>Ver Tienda</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>

            {/* Sticky Bottom Bar */}
            <View style={styles.bottomBar}>
                <View>
                    <Text style={styles.totalLabel}>Total a pagar</Text>
                    <Text style={styles.totalPrice}>${(product.price * quantity).toFixed(2)}</Text>
                </View>
                <TouchableOpacity
                    style={[styles.addBtn, product.stock === 0 && styles.disabledBtn]}
                    onPress={handleAddToCart}
                    disabled={product.stock === 0}
                >
                    <Ionicons name="cart-outline" size={20} color={Colors.white} style={{ marginRight: 8 }} />
                    <Text style={styles.addBtnText}>
                        {product.stock > 0 ? 'Añadir al carrito' : 'Sin Stock'}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageHeader: {
        width: width,
        height: 400,
    },
    mainImage: {
        width: '100%',
        height: '100%',
    },
    headerOverlay: {
        position: 'absolute',
        top: 50,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
    },
    roundBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    content: {
        flex: 1,
        backgroundColor: Colors.white,
        borderTopLeftRadius: 35,
        borderTopRightRadius: 35,
        marginTop: -35,
        paddingHorizontal: 25,
        paddingTop: 10,
    },
    handle: {
        width: 40,
        height: 5,
        backgroundColor: Colors.lightGrey,
        borderRadius: 3,
        alignSelf: 'center',
        marginBottom: 20,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    categoryName: {
        fontSize: 12,
        fontWeight: '700',
        color: Colors.primary,
        letterSpacing: 1,
    },
    productName: {
        fontSize: 26,
        fontWeight: 'bold',
        color: Colors.text,
        marginTop: 4,
    },
    ratingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: Colors.background,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    ratingText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.text,
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 20,
    },
    price: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    qtyContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.background,
        borderRadius: 15,
        padding: 5,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    qtyBtn: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10,
    },
    qtyText: {
        fontSize: 18,
        fontWeight: 'bold',
        marginHorizontal: 15,
        color: Colors.text,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 10,
    },
    description: {
        fontSize: 15,
        color: Colors.textSecondary,
        lineHeight: 22,
        marginBottom: 25,
    },
    attributeGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 25,
    },
    attributeItem: {
        alignItems: 'center',
        gap: 8,
    },
    attrIconBg: {
        width: 48,
        height: 48,
        borderRadius: 16,
        backgroundColor: Colors.primary + '10',
        justifyContent: 'center',
        alignItems: 'center',
    },
    attrLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    shopSection: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.background,
        padding: 15,
        borderRadius: 20,
        marginBottom: 120,
    },
    shopImage: {
        width: 45,
        height: 45,
        borderRadius: 12,
    },
    shopInfo: {
        flex: 1,
        marginLeft: 12,
    },
    shopName: {
        fontSize: 15,
        fontWeight: 'bold',
        color: Colors.text,
    },
    shopSub: {
        fontSize: 12,
        color: Colors.textSecondary,
    },
    viewShopBtn: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    viewShopText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: Colors.text,
    },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: Colors.white,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 25,
        paddingTop: 20,
        paddingBottom: 40,
        borderTopWidth: 1,
        borderTopColor: Colors.lightGrey,
    },
    totalLabel: {
        fontSize: 12,
        color: Colors.textSecondary,
        fontWeight: '600',
    },
    totalPrice: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.text,
    },
    addBtn: {
        flexDirection: 'row',
        backgroundColor: Colors.primary,
        paddingHorizontal: 25,
        paddingVertical: 15,
        borderRadius: 16,
        alignItems: 'center',
        elevation: 4,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    addBtnText: {
        color: Colors.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
    disabledBtn: {
        backgroundColor: Colors.grey,
        shadowOpacity: 0,
    },
});

export default ProductDetailScreen;
