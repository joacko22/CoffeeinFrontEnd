import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    ActivityIndicator,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
    TextInput,
    ScrollView,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import api from '../../services/api';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';

const { width, height } = Dimensions.get('window');

const MAP_FILTERS = [
    { id: '1', name: 'Abierto ahora', icon: 'time-outline' },
    { id: '2', name: 'Más cercano', icon: 'location-outline' },
    { id: '3', name: 'Favoritos', icon: 'heart-outline' },
    { id: '4', name: 'Mejor puntuados', icon: 'star-outline' },
];

const MapScreen = ({ navigation }: any) => {
    const [cafeterias, setCafeterias] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedFilter, setSelectedFilter] = useState('1');

    useEffect(() => {
        fetchCafeterias();
    }, []);

    const fetchCafeterias = async () => {
        try {
            const response = await api.get('/cafeteria');
            const validCafeterias = response.data.filter(
                (c: any) => c.latitude && c.longitude
            );
            setCafeterias(validCafeterias);
        } catch (error) {
            console.error('Error fetching cafeterias:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <View style={styles.searchContainer}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={Colors.text} />
                </TouchableOpacity>
                <TextInput
                    placeholder="Busca cafeterías cercanas..."
                    placeholderTextColor={Colors.textSecondary}
                    style={styles.searchInput}
                    value={search}
                    onChangeText={setSearch}
                />
                <TouchableOpacity style={styles.filterBtn}>
                    <Ionicons name="options-outline" size={20} color={Colors.primary} />
                </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
                {MAP_FILTERS.map((filter) => (
                    <TouchableOpacity
                        key={filter.id}
                        style={[
                            styles.filterChip,
                            selectedFilter === filter.id && styles.filterChipActive
                        ]}
                        onPress={() => setSelectedFilter(filter.id)}
                    >
                        <Ionicons
                            name={filter.icon as any}
                            size={16}
                            color={selectedFilter === filter.id ? Colors.white : Colors.textSecondary}
                        />
                        <Text style={[
                            styles.filterText,
                            selectedFilter === filter.id && styles.filterTextActive
                        ]}>
                            {filter.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );

    if (isLoading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

            <MapView
                provider={PROVIDER_GOOGLE}
                style={styles.map}
                initialRegion={{
                    latitude: cafeterias.length > 0 ? cafeterias[0].latitude : -34.6037,
                    longitude: cafeterias.length > 0 ? cafeterias[0].longitude : -58.3816,
                    latitudeDelta: 0.05,
                    longitudeDelta: 0.05,
                }}
            >
                {cafeterias.map((cafeteria) => (
                    <Marker
                        key={cafeteria.id}
                        coordinate={{
                            latitude: cafeteria.latitude,
                            longitude: cafeteria.longitude,
                        }}
                        onPress={() => navigation.navigate('HomeScreen', { cafeteriaId: cafeteria.id })}
                    >
                        <View style={styles.markerContainer}>
                            <View style={styles.markerBadge}>
                                <Ionicons name="cafe" size={18} color={Colors.white} />
                            </View>
                            <View style={styles.markerPointer} />
                        </View>
                    </Marker>
                ))}
            </MapView>

            <SafeAreaView style={styles.overlay}>
                {renderHeader()}

                <View style={styles.bottomActions}>
                    <TouchableOpacity style={styles.currentLocationBtn}>
                        <Ionicons name="locate" size={24} color={Colors.primary} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.listToggleBtn}
                        onPress={() => navigation.navigate('HomeScreen')}
                    >
                        <Ionicons name="list" size={20} color={Colors.white} style={{ marginRight: 8 }} />
                        <Text style={styles.listToggleText}>Ver Lista</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    map: {
        width: width,
        height: height,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.white,
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'box-none',
    },
    header: {
        paddingTop: 10,
        paddingHorizontal: 20,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: 20,
        height: 56,
        paddingHorizontal: 12,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    searchInput: {
        flex: 1,
        marginHorizontal: 10,
        fontSize: 15,
        color: Colors.text,
        fontWeight: '500',
    },
    filterBtn: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.background,
        borderRadius: 12,
    },
    filterScroll: {
        marginTop: 15,
        paddingBottom: 5,
    },
    filterChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 12,
        backgroundColor: Colors.surface,
        marginRight: 10,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        borderWidth: 1,
        borderColor: Colors.lightGrey,
    },
    filterChipActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },
    filterText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: Colors.textSecondary,
    },
    filterTextActive: {
        color: Colors.white,
    },
    markerContainer: {
        alignItems: 'center',
    },
    markerBadge: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: Colors.white,
        elevation: 5,
    },
    markerPointer: {
        width: 0,
        height: 0,
        borderLeftWidth: 6,
        borderRightWidth: 6,
        borderTopWidth: 8,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderTopColor: Colors.white,
        marginTop: -3,
    },
    bottomActions: {
        position: 'absolute',
        bottom: 30,
        left: 20,
        right: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        pointerEvents: 'box-none',
    },
    currentLocationBtn: {
        width: 50,
        height: 50,
        borderRadius: 15,
        backgroundColor: Colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
    },
    listToggleBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.secondary,
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 25,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },
    listToggleText: {
        color: Colors.white,
        fontWeight: 'bold',
        fontSize: 14,
    },
});

export default MapScreen;
