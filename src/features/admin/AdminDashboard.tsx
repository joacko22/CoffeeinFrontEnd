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

const AdminDashboard = ({ navigation }: any) => {
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalCafeterias: 0,
        totalRevenue: 0,
        totalOrders: 0,
    });

    useEffect(() => {
        fetchAdminData();
    }, []);

    const fetchAdminData = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/admin/dashboard');
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching admin dashboard:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const onRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await fetchAdminData();
        setIsRefreshing(false);
    }, []);

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Panel de Administración</Text>
            <TouchableOpacity onPress={onRefresh}>
                <Ionicons name="shield-checkmark" size={24} color={Colors.primary} />
            </TouchableOpacity>
        </View>
    );

    const renderGlobalStats = () => (
        <View style={styles.statsGrid}>
            <View style={styles.statCard}>
                <View style={[styles.statIconBg, { backgroundColor: '#e0f2fe' }]}>
                    <Ionicons name="people" size={24} color="#0369a1" />
                </View>
                <Text style={styles.statValue}>{stats.totalUsers}</Text>
                <Text style={styles.statLabel}>Usuarios Totales</Text>
            </View>
            <View style={styles.statCard}>
                <View style={[styles.statIconBg, { backgroundColor: '#fef3c7' }]}>
                    <Ionicons name="storefront" size={24} color="#b45309" />
                </View>
                <Text style={styles.statValue}>{stats.totalCafeterias}</Text>
                <Text style={styles.statLabel}>Cafeterías</Text>
            </View>
            <View style={styles.statCard}>
                <View style={[styles.statIconBg, { backgroundColor: '#dcfce7' }]}>
                    <Ionicons name="cash" size={24} color="#15803d" />
                </View>
                <Text style={styles.statValue}>${stats.totalRevenue.toFixed(0)}</Text>
                <Text style={styles.statLabel}>Ventas Totales</Text>
            </View>
            <View style={styles.statCard}>
                <View style={[styles.statIconBg, { backgroundColor: '#fee2e2' }]}>
                    <Ionicons name="basket" size={24} color="#b91c1c" />
                </View>
                <Text style={styles.statValue}>{stats.totalOrders}</Text>
                <Text style={styles.statLabel}>Pedidos Totales</Text>
            </View>
        </View>
    );

    const renderManagementSection = () => (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Gestión Rápida</Text>
            <View style={styles.managementGrid}>
                <TouchableOpacity
                    style={styles.manageBtn}
                    onPress={() => navigation.navigate('UserManagement')}
                >
                    <Ionicons name="person-add-outline" size={28} color={Colors.white} />
                    <Text style={styles.manageBtnText}>Usuarios</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.manageBtn, { backgroundColor: Colors.secondary }]}
                    onPress={() => navigation.navigate('CafeteriaManagement')}
                >
                    <Ionicons name="business-outline" size={28} color={Colors.white} />
                    <Text style={styles.manageBtnText}>Locales</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderSystemLogs = () => (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Eventos Recientes</Text>
            <View style={styles.logsCard}>
                {[1, 2, 3].map((i) => (
                    <View key={i} style={[styles.logItem, i === 3 && { borderBottomWidth: 0 }]}>
                        <View style={styles.logDot} />
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={styles.logText}>Actividad del sistema detectada.</Text>
                            <Text style={styles.logTime}>Hace {i * 10} minutos</Text>
                        </View>
                    </View>
                ))}
            </View>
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
                refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
            >
                {renderHeader()}
                {renderGlobalStats()}
                {renderManagementSection()}
                {renderSystemLogs()}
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
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 15,
        gap: 12,
    },
    statCard: {
        width: (width - 42) / 2,
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 15,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    statIconBg: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
    },
    statLabel: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    section: {
        marginTop: 25,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 15,
    },
    managementGrid: {
        flexDirection: 'row',
        gap: 12,
    },
    manageBtn: {
        flex: 1,
        backgroundColor: Colors.primary,
        borderRadius: 20,
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    manageBtnText: {
        color: Colors.white,
        fontWeight: 'bold',
        fontSize: 14,
    },
    logsCard: {
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 10,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    logItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.background,
    },
    logDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: Colors.primary,
    },
    logText: {
        fontSize: 13,
        color: Colors.text,
    },
    logTime: {
        fontSize: 11,
        color: Colors.textSecondary,
        marginTop: 2,
    },
});

export default AdminDashboard;
