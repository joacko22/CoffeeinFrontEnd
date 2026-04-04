import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacity,
    TextInput,
    Dimensions,
    RefreshControl,
    ScrollView,
    Image,
    SafeAreaView,
} from 'react-native';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSelector, useDispatch } from 'react-redux';
import { Alert } from 'react-native';
import api from '../../services/api';
import { addToCart } from '../cart/cartSlice';

const { width } = Dimensions.get('window');

const HomeScreen = ({ navigation, route }: any) => {
    const user = useSelector((state: any) => state.auth.user);
    const dispatch = useDispatch();

    const handleAddToCart = (product: any) => {
        dispatch(addToCart({
            id: String(product.id),
            name: product.name,
            price: product.price
        }));
        Alert.alert('Éxito', `${product.name} se agregó al carrito.`);
    };
    const [products, setProducts] = useState<any[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [categories, setCategories] = useState<any[]>([]);

    const cafeteriaId = route.params?.cafeteriaId;

    useEffect(() => {
        fetchProducts();
    }, [cafeteriaId]);

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const [productRes, categoryRes] = await Promise.all([
                api.get(cafeteriaId ? `/product?cafeteriaId=${cafeteriaId}` : '/product'),
                api.get('/category').catch(() => ({ data: [] }))
            ]);
            setProducts(productRes.data);
            setCategories(categoryRes.data);

            if (categoryRes.data.length > 0 && !selectedCategory) {
                setSelectedCategory(categoryRes.data[0].id);
            }
            applyFilters(productRes.data, search);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const applyFilters = (allProducts: any[], searchTerm: string) => {
        let filtered = allProducts;
        if (searchTerm) {
            filtered = filtered.filter(p =>
                p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.description?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        setFilteredProducts(filtered);
    };

    const onRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await fetchProducts();
        setIsRefreshing(false);
    }, [cafeteriaId]);

    const handleSearch = (text: string) => {
        setSearch(text);
        applyFilters(products, text);
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <View style={styles.profileContainer}>
                <Image
                    source={{ uri: user?.profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80' }}
                    style={styles.profilePic}
                />
                <View>
                    <Text style={styles.greeting}>Buenos días,</Text>
                    <Text style={styles.userName}>{user?.firstName || 'Alex'} ☕</Text>
                </View>
            </View>
            <TouchableOpacity style={styles.notificationBtn} onPress={() => navigation.navigate('Notifications')}>
                <Ionicons name="notifications-outline" size={24} color={Colors.text} />
                <View style={styles.notificationBadge} />
            </TouchableOpacity>
        </View>
    );

    const renderSearchBar = () => (
        <View style={styles.searchWrapper}>
            <View style={styles.searchContainer}>
                <Ionicons name="search" size={22} color={Colors.primary} />
                <TextInput
                    placeholder="Encuentra tu tostado perfecto..."
                    placeholderTextColor={Colors.textSecondary}
                    style={styles.searchInput}
                    value={search}
                    onChangeText={handleSearch}
                />
                <TouchableOpacity>
                    <Ionicons name="options-outline" size={22} color={Colors.textSecondary} />
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderFeatured = () => (
        <View style={styles.section}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Destacados</Text>
                <TouchableOpacity>
                    <Text style={styles.seeAll}>Ver todo</Text>
                </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featuredScroll}>
                {products.length > 0 ? products.slice(0, 3).map((item) => (
                    <TouchableOpacity
                        key={item.id}
                        style={styles.featuredCard}
                        onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
                    >
                        <Image
                            source={{ uri: item.imageUrl || 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=400&q=80' }}
                            style={styles.featuredImage}
                        />
                        <View style={styles.ratingBadge}>
                            <Ionicons name="star" size={12} color="#EAB308" />
                            <Text style={styles.ratingText}>4.8</Text>
                        </View>
                        <View style={styles.featuredInfo}>
                            <View style={styles.featuredRow}>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.featuredName} numberOfLines={1}>{item.name}</Text>
                                    <View style={styles.tagsRow}>
                                        <Text style={styles.tag}>Floral</Text>
                                        <Text style={styles.tag}>•</Text>
                                        <Text style={styles.tag}>Cítrico</Text>
                                    </View>
                                </View>
                                <Text style={styles.featuredPrice}>${item.price.toFixed(2)}</Text>
                            </View>
                            <TouchableOpacity style={styles.addBtnSimple} onPress={() => handleAddToCart(item)}>
                                <Text style={styles.addBtnText}>Agregar rápido</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                )) : (
                    <View style={styles.emptyFeatured}>
                        <Text style={styles.emptyText}>No hay destacados disponibles</Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );

    const renderCategories = () => (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Categorías</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
                {categories.map((cat) => (
                    <TouchableOpacity
                        key={cat.id}
                        style={[
                            styles.categoryChip,
                            selectedCategory === cat.id && styles.categoryChipActive
                        ]}
                        onPress={() => setSelectedCategory(cat.id)}
                    >
                        <Ionicons
                            name={(cat.icon || 'cafe-outline') as any}
                            size={18}
                            color={selectedCategory === cat.id ? Colors.white : Colors.textSecondary}
                        />
                        <Text style={[
                            styles.categoryText,
                            selectedCategory === cat.id && styles.categoryTextActive
                        ]}>
                            {cat.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );

    const renderPromotion = () => (
        <View style={styles.promoContainer}>
            <Image
                source={{ uri: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80' }}
                style={styles.promoImage}
            />
            <View style={styles.promoOverlay}>
                <View style={styles.promoBadge}>
                    <Text style={styles.promoBadgeText}>OFERTA ESPECIAL</Text>
                </View>
                <Text style={styles.promoTitle}>Suscripción Premium</Text>
                <Text style={styles.promoSubtitle}>Obtén 20% OFF en todos los granos.</Text>
                <TouchableOpacity style={styles.promoBtn} onPress={() => Alert.alert('Premium', 'Próximamente podrás suscribirte a nuestros planes')}>
                    <Text style={styles.promoBtnText}>Suscribirse</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderRecommended = () => (
        <View style={[styles.section, { marginBottom: 30 }]}>
            <Text style={styles.sectionTitle}>Recomendados para ti</Text>
            <View style={styles.recommendedGrid}>
                {filteredProducts.length > 0 ? filteredProducts.map((item) => (
                    <TouchableOpacity
                        key={item.id}
                        style={styles.recommendedCard}
                        onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
                    >
                        <View style={styles.imageWrapper}>
                            <Image
                                source={{ uri: item.imageUrl || 'https://images.unsplash.com/photo-1580915411954-282cb1b0d780?auto=format&fit=crop&w=300&q=80' }}
                                style={styles.recommendedImage}
                            />
                            <TouchableOpacity style={styles.favoriteBtn} onPress={() => Alert.alert('Favoritos', 'Añadido a tu lista de favoritos')}>
                                <Ionicons name="heart-outline" size={18} color={Colors.textSecondary} />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.recommendedInfo}>
                            <Text style={styles.recommendedName} numberOfLines={1}>{item.name}</Text>
                            <Text style={styles.recommendedSub} numberOfLines={1}>Café de Especialidad</Text>
                            <View style={styles.recommendedFooter}>
                                <Text style={styles.recommendedPrice}>${item.price.toFixed(2)}</Text>
                                <TouchableOpacity style={styles.addSmallBtn} onPress={() => handleAddToCart(item)}>
                                    <Ionicons name="add" size={18} color={Colors.white} />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </TouchableOpacity>
                )) : (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No se encontraron productos</Text>
                    </View>
                )}
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
                }
            >
                {renderHeader()}
                {renderSearchBar()}
                {isLoading ? (
                    <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 50 }} />
                ) : (
                    <>
                        {renderFeatured()}
                        {renderCategories()}
                        {renderPromotion()}
                        {renderRecommended()}
                    </>
                )}
            </ScrollView>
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
        paddingBottom: 10,
    },
    profileContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    profilePic: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.lightGrey,
    },
    greeting: {
        fontSize: 12,
        color: Colors.textSecondary,
        fontWeight: '500',
    },
    userName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
    },
    notificationBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    notificationBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.primary,
        borderWidth: 1.5,
        borderColor: Colors.white,
    },
    searchWrapper: {
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: 16,
        paddingHorizontal: 15,
        height: 52,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    searchInput: {
        flex: 1,
        marginHorizontal: 10,
        fontSize: 15,
        color: Colors.text,
    },
    section: {
        marginTop: 15,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 10,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
        paddingHorizontal: 20,
        marginBottom: 10,
    },
    seeAll: {
        fontSize: 13,
        color: Colors.primary,
        fontWeight: '600',
    },
    featuredScroll: {
        paddingLeft: 20,
        paddingRight: 10,
    },
    featuredCard: {
        width: 260,
        backgroundColor: Colors.surface,
        borderRadius: 20,
        padding: 10,
        marginRight: 15,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    featuredImage: {
        width: '100%',
        height: 150,
        borderRadius: 15,
    },
    ratingBadge: {
        position: 'absolute',
        top: 18,
        right: 18,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(255,255,255,0.9)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    ratingText: {
        fontSize: 11,
        fontWeight: 'bold',
        color: Colors.text,
    },
    featuredInfo: {
        marginTop: 10,
    },
    featuredRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    featuredName: {
        fontSize: 15,
        fontWeight: 'bold',
        color: Colors.text,
    },
    tagsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 2,
    },
    tag: {
        fontSize: 11,
        color: Colors.textSecondary,
    },
    featuredPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    addBtnSimple: {
        marginTop: 10,
        backgroundColor: Colors.primary + '10',
        paddingVertical: 8,
        borderRadius: 10,
        alignItems: 'center',
    },
    addBtnText: {
        color: Colors.primary,
        fontWeight: 'bold',
        fontSize: 13,
    },
    categoryScroll: {
        paddingHorizontal: 15,
    },
    categoryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        marginHorizontal: 5,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    categoryChipActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },
    categoryText: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    categoryTextActive: {
        color: Colors.white,
    },
    promoContainer: {
        marginHorizontal: 20,
        marginTop: 20,
        height: 140,
        borderRadius: 20,
        overflow: 'hidden',
    },
    promoImage: {
        width: '100%',
        height: '100%',
    },
    promoOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.35)',
        padding: 15,
        justifyContent: 'center',
    },
    promoBadge: {
        backgroundColor: Colors.primary,
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        marginBottom: 5,
    },
    promoBadgeText: {
        color: Colors.white,
        fontSize: 10,
        fontWeight: 'bold',
    },
    promoTitle: {
        color: Colors.white,
        fontSize: 18,
        fontWeight: 'bold',
    },
    promoSubtitle: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 12,
        marginTop: 2,
    },
    promoBtn: {
        marginTop: 10,
        backgroundColor: Colors.white,
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 6,
        alignSelf: 'flex-start',
    },
    promoBtnText: {
        color: Colors.secondary,
        fontWeight: 'bold',
        fontSize: 11,
    },
    recommendedGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 15,
        gap: 15,
        marginTop: 10,
    },
    recommendedCard: {
        width: (width - 45) / 2,
    },
    imageWrapper: {
        aspectRatio: 1,
        borderRadius: 15,
        overflow: 'hidden',
        backgroundColor: Colors.lightGrey,
    },
    recommendedImage: {
        width: '100%',
        height: '100%',
    },
    favoriteBtn: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: 'rgba(255,255,255,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    recommendedInfo: {
        marginTop: 8,
    },
    recommendedName: {
        fontSize: 13,
        fontWeight: 'bold',
        color: Colors.text,
    },
    recommendedSub: {
        fontSize: 11,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    recommendedFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 5,
    },
    recommendedPrice: {
        fontSize: 15,
        fontWeight: 'bold',
        color: Colors.text,
    },
    addSmallBtn: {
        width: 30,
        height: 30,
        borderRadius: 8,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyFeatured: {
        padding: 20,
        width: 260,
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        padding: 40,
    },
    emptyText: {
        color: Colors.textSecondary,
        fontSize: 14,
    },
});

export default HomeScreen;
