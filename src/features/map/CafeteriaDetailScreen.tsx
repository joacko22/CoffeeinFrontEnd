import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    SafeAreaView,
    Linking,
    Platform,
} from 'react-native';
import api from '../../services/api';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';

const CafeteriaDetailScreen = ({ route, navigation }: any) => {
    const { cafeteriaId } = route.params;
    const [cafeteria, setCafeteria] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchCafeteriaDetails();
    }, [cafeteriaId]);

    const fetchCafeteriaDetails = async () => {
        try {
            const response = await api.get(`/cafeteria/${cafeteriaId}`);
            setCafeteria(response.data);
        } catch (error) {
            console.error('Error fetching cafeteria details:', error);
            navigation.goBack();
        } finally {
            setIsLoading(false);
        }
    };

    const handleGetDirections = () => {
        const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
        const latLng = `${cafeteria.latitude},${cafeteria.longitude}`;
        const label = cafeteria.name;
        const url = Platform.select({
            ios: `${scheme}${label}@${latLng}`,
            android: `${scheme}${latLng}(${label})`,
        });

        if (url) Linking.openURL(url);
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
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.imageHeader}>
                    <View style={styles.imagePlaceholder} />
                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons name="chevron-back" size={24} color={Colors.white} />
                    </TouchableOpacity>
                </View>

                <View style={styles.content}>
                    <View style={styles.headerRow}>
                        <View style={styles.titleContainer}>
                            <Text style={styles.name}>{cafeteria.name}</Text>
                            <View style={styles.ratingRow}>
                                <Ionicons name="star" size={16} color="#FFD700" />
                                <Text style={styles.ratingText}>4.9 (450 reviews)</Text>
                            </View>
                        </View>
                        <TouchableOpacity style={styles.favBtn}>
                            <Ionicons name="heart-outline" size={26} color={Colors.primary} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.infoCard}>
                        <View style={styles.infoItem}>
                            <Ionicons name="location-outline" size={22} color={Colors.primary} />
                            <View style={styles.infoTextContainer}>
                                <Text style={styles.infoLabel}>Address</Text>
                                <Text style={styles.infoValue}>{cafeteria.address || 'Coffee Avenue 123, Downtown'}</Text>
                            </View>
                        </View>

                        <View style={styles.infoItem}>
                            <Ionicons name="time-outline" size={22} color={Colors.primary} />
                            <View style={styles.infoTextContainer}>
                                <Text style={styles.infoLabel}>Opening Hours</Text>
                                <Text style={styles.infoValue}>Mon - Sun: 08:00 AM - 10:00 PM</Text>
                            </View>
                        </View>

                        <View style={styles.infoItem}>
                            <Ionicons name="call-outline" size={22} color={Colors.primary} />
                            <View style={styles.infoTextContainer}>
                                <Text style={styles.infoLabel}>Contact</Text>
                                <Text style={styles.infoValue}>+1 234 567 890</Text>
                            </View>
                        </View>
                    </View>

                    <Text style={styles.sectionTitle}>About</Text>
                    <Text style={styles.description}>
                        {cafeteria.description || 'Welcome to our cozy coffee shop. Experience the finest selection of hand-picked beans, roasted to perfection by our expert baristas. A place where every cup tells a story.'}
                    </Text>

                    <View style={styles.actionRow}>
                        <TouchableOpacity
                            style={styles.actionBtn}
                            onPress={handleGetDirections}
                        >
                            <Ionicons name="map-outline" size={20} color={Colors.white} />
                            <Text style={styles.actionBtnText}>Directions</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.actionBtn, styles.secondaryActionBtn]}
                            onPress={() => navigation.navigate('Chat', { receiverId: cafeteria.userId || 'manager', receiverName: cafeteria.name })}
                        >
                            <Ionicons name="chatbubble-ellipses-outline" size={20} color={Colors.primary} />
                            <Text style={[styles.actionBtnText, styles.secondaryActionBtnText]}>Chat</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={styles.menuBtn}
                        onPress={() => navigation.navigate('Catalog', { screen: 'HomeScreen', params: { cafeteriaId: cafeteria.id } })}
                    >
                        <Ionicons name="cafe-outline" size={22} color={Colors.white} />
                        <Text style={styles.menuBtnText}>View Menu</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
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
        height: 300,
        width: '100%',
    },
    imagePlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: '#E5E7EB',
    },
    backBtn: {
        position: 'absolute',
        top: 50,
        left: 20,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        padding: 25,
        marginTop: -30,
        backgroundColor: Colors.white,
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 25,
    },
    titleContainer: {
        flex: 1,
    },
    name: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.primaryDark,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 5,
    },
    ratingText: {
        fontSize: 14,
        color: Colors.grey,
        marginLeft: 5,
        fontWeight: '600',
    },
    favBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#FFF1F0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoCard: {
        backgroundColor: '#F9FAFB',
        borderRadius: 25,
        padding: 20,
        marginBottom: 25,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
    },
    infoTextContainer: {
        marginLeft: 15,
    },
    infoLabel: {
        fontSize: 12,
        color: Colors.grey,
        fontWeight: '600',
    },
    infoValue: {
        fontSize: 14,
        color: Colors.primaryDark,
        fontWeight: '500',
        marginTop: 2,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.primaryDark,
        marginBottom: 10,
    },
    description: {
        fontSize: 15,
        color: Colors.grey,
        lineHeight: 24,
        marginBottom: 30,
    },
    actionRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20,
    },
    actionBtn: {
        flex: 1,
        backgroundColor: Colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        borderRadius: 15,
        elevation: 2,
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    secondaryActionBtn: {
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.primary,
    },
    actionBtnText: {
        color: Colors.white,
        fontWeight: 'bold',
        marginLeft: 8,
        fontSize: 15,
    },
    secondaryActionBtnText: {
        color: Colors.primary,
    },
    menuBtn: {
        backgroundColor: Colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
        borderRadius: 20,
        elevation: 4,
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        marginBottom: 30,
    },
    menuBtnText: {
        color: Colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 10,
    },
});

export default CafeteriaDetailScreen;
