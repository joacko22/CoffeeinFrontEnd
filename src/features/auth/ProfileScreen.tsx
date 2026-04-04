import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, SafeAreaView, ScrollView, Image, StatusBar } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../auth/authSlice';
import storage from '../../services/storage';
import { RootState } from '../../store';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';
import api from '../../services/api';

const ProfileScreen = ({ navigation }: any) => {
    const dispatch = useDispatch();
    const { user } = useSelector((state: RootState) => state.auth);
    const [stats, setStats] = React.useState<any>(null);

    React.useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/user/stats');
                setStats(response.data);
            } catch (err) {
                console.log('Error fetching user stats:', err);
            }
        };
        fetchStats();
    }, []);

    const handleLogout = async () => {
        Alert.alert(
            'Cerrar sesión',
            '¿Estás seguro de que quieres salir?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Salir',
                    style: 'destructive',
                    onPress: async () => {
                        await storage.clearAll();
                        dispatch(logout());
                    }
                },
            ]
        );
    };

    const renderHeader = () => {
        const title = user?.role === 'VENDOR' ? 'Perfil de Vendedor' : user?.role === 'ADMIN' ? 'Panel de Control' : 'Mi Perfil';
        return (
            <View style={styles.headerRow}>
                <Text style={styles.headerTitle}>{title}</Text>
                <TouchableOpacity style={styles.settingsBtn} onPress={() => navigation.navigate('SettingsScreen')}>
                    <Ionicons name="settings-outline" size={24} color={Colors.text} />
                </TouchableOpacity>
            </View>
        );
    };

    const renderProfileCard = () => (
        <View style={styles.profileCard}>
            <View style={styles.avatarWrapper}>
                <Image
                    source={{ uri: user?.profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80' }}
                    style={styles.avatar}
                />
                <TouchableOpacity style={styles.editAvatarBtn} onPress={() => Alert.alert('Perfil', 'La funcionalidad de cambiar foto de perfil con la galería estará disponible pronto.')}>
                    <Ionicons name="camera" size={16} color={Colors.white} />
                </TouchableOpacity>
            </View>
            <Text style={styles.userName}>{user?.firstName} {user?.lastName}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
            {user?.role === 'VENDOR' && (
                <View style={styles.statusBadge}>
                    <View style={styles.statusDot} />
                    <Text style={styles.statusText}>Abierto ahora</Text>
                </View>
            )}
        </View>
    );

    const renderStats = () => {
        if (user?.role === 'VENDOR') {
            return (
                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <Ionicons name="star" size={20} color="#EAB308" />
                        <Text style={styles.statLabel}>Valoración</Text>
                        <Text style={styles.statValue}>{stats?.rating || '0.0'}</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Ionicons name="cart" size={20} color={Colors.primary} />
                        <Text style={styles.statLabel}>Pedidos Hoy</Text>
                        <Text style={styles.statValue}>{stats?.ordersToday || '0'}</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Ionicons name="cash" size={20} color="#16a34a" />
                        <Text style={styles.statLabel}>Ventas Hoy</Text>
                        <Text style={styles.statValue}>${stats?.salesToday || '0'}</Text>
                    </View>
                </View>
            );
        }

        if (user?.role === 'CUSTOMER') {
            return (
                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <Ionicons name="cafe" size={20} color={Colors.primary} />
                        <Text style={styles.statLabel}>Nivel</Text>
                        <Text style={styles.statValue}>{stats?.level || 'Bronze'}</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Ionicons name="gift" size={20} color={Colors.primary} />
                        <Text style={styles.statLabel}>Puntos</Text>
                        <Text style={styles.statValue}>{stats?.points || '0'}</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Ionicons name="bag-check" size={20} color={Colors.primary} />
                        <Text style={styles.statLabel}>Pedidos</Text>
                        <Text style={styles.statValue}>{stats?.totalOrders || '0'}</Text>
                    </View>
                </View>
            );
        }

        return null;
    };

    const renderMenuItems = () => {
        const items = [];

        if (user?.role === 'VENDOR') {
            items.push(
                {
                    section: 'Gestión del Local', items: [
                        { icon: 'storefront-outline', label: 'Datos de la Cafetería', sub: 'Nombre, descripción y logo', onPress: () => { } },
                        { icon: 'time-outline', label: 'Horarios de Atención', sub: 'Gestionar apertura y cierre', onPress: () => { } },
                        { icon: 'location-outline', label: 'Ubicación', sub: 'Actualizar dirección en mapa', onPress: () => { } },
                    ]
                },
                {
                    section: 'Atajos', items: [
                        { icon: 'grid-outline', label: 'Panel del Vendedor', sub: 'Ver métricas avanzadas', onPress: () => navigation.navigate('VendorDashboard') },
                        { icon: 'receipt-outline', label: 'Gestionar Pedidos', sub: 'Ver pedidos entrantes', onPress: () => navigation.navigate('VendorOrders') },
                        { icon: 'list-outline', label: 'Mis Productos', sub: 'Editar inventario', onPress: () => navigation.navigate('VendorProducts') },
                    ]
                }
            );
        } else if (user?.role === 'ADMIN') {
            items.push(
                {
                    section: 'Administración', items: [
                        { icon: 'speedometer-outline', label: 'Dashboard Admin', sub: 'Métricas de la plataforma', onPress: () => navigation.navigate('AdminDashboard') },
                        { icon: 'people-outline', label: 'Gestión de Usuarios', sub: 'Roles y permisos', onPress: () => navigation.navigate('UserManagement') },
                        { icon: 'business-outline', label: 'Gestión de Cafeterías', sub: 'Moderación y tiendas', onPress: () => navigation.navigate('CafeteriaManagement') },
                    ]
                }
            );
        } else {
            items.push(
                {
                    section: 'Actividad', items: [
                        { icon: 'receipt-outline', label: 'Historial de Pedidos', sub: 'Reordenar y rastrear', onPress: () => navigation.navigate('OrdersList') },
                        { icon: 'heart-outline', label: 'Favoritos', sub: 'Cafeterías y productos', onPress: () => navigation.navigate('FavoritesScreen') },
                    ]
                },
                {
                    section: 'Configuración', items: [
                        { icon: 'person-outline', label: 'Editar Perfil', sub: 'Datos personales y avatar', onPress: () => navigation.navigate('EditProfile') },
                        { icon: 'location-outline', label: 'Mis Direcciones', sub: 'Gestionar entrega', onPress: () => navigation.navigate('AddressScreen') },
                        { icon: 'notifications-outline', label: 'Ajustes App', sub: 'Temas y notificaciones', onPress: () => navigation.navigate('SettingsScreen') },
                    ]
                }
            );
        }

        return items.map((section, idx) => (
            <View key={idx} style={styles.section}>
                <Text style={styles.sectionTitle}>{section.section}</Text>
                <View style={styles.card}>
                    {section.items.map((item, i) => (
                        <TouchableOpacity key={i} style={[styles.menuItem, i === section.items.length - 1 && { borderBottomWidth: 0 }]} onPress={item.onPress}>
                            <View style={styles.menuIconBg}>
                                <Ionicons name={item.icon as any} size={20} color={Colors.primary} />
                            </View>
                            <View style={styles.menuContent}>
                                <Text style={styles.menuLabel}>{item.label}</Text>
                                <Text style={styles.menuSub}>{item.sub}</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={18} color={Colors.lightGrey} />
                        </TouchableOpacity>
                    ))}
                </View>
            </View>
        ));
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                {renderHeader()}
                {renderProfileCard()}
                {renderStats()}
                {renderMenuItems()}

                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Text style={styles.logoutText}>Cerrar Sesión</Text>
                </TouchableOpacity>
                <Text style={styles.versionText}>CoffeeIn App v2.4.0</Text>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scroll: {
        paddingBottom: 40,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
    },
    settingsBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.white,
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileCard: {
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 25,
    },
    avatarWrapper: {
        position: 'relative',
        marginBottom: 15,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 4,
        borderColor: Colors.white,
    },
    editAvatarBtn: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: Colors.white,
    },
    userName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.text,
    },
    userEmail: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginTop: 4,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.white,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
        marginTop: 10,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#16a34a',
        marginRight: 6,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    statsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 12,
        marginBottom: 30,
    },
    statItem: {
        flex: 1,
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 15,
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    statLabel: {
        fontSize: 10,
        fontWeight: 'bold',
        color: Colors.textSecondary,
        textTransform: 'uppercase',
        marginTop: 5,
    },
    statValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
        marginTop: 2,
    },
    section: {
        paddingHorizontal: 20,
        marginBottom: 25,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 12,
        marginLeft: 4,
    },
    card: {
        backgroundColor: Colors.white,
        borderRadius: 25,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: Colors.background,
    },
    menuIconBg: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: Colors.primary + '10',
        justifyContent: 'center',
        alignItems: 'center',
    },
    menuContent: {
        flex: 1,
        marginLeft: 15,
    },
    menuLabel: {
        fontSize: 15,
        fontWeight: 'bold',
        color: Colors.text,
    },
    menuSub: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    logoutBtn: {
        marginHorizontal: 20,
        marginTop: 10,
        backgroundColor: Colors.white,
        paddingVertical: 18,
        borderRadius: 20,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.error + '20',
    },
    logoutText: {
        color: Colors.error,
        fontWeight: 'bold',
        fontSize: 16,
    },
    versionText: {
        textAlign: 'center',
        color: Colors.textSecondary,
        fontSize: 12,
        marginTop: 20,
    },
});

export default ProfileScreen;
