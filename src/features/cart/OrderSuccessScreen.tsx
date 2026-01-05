import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
} from 'react-native';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';

const OrderSuccessScreen = ({ navigation, route }: any) => {
    const { orderId } = route.params;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <View style={styles.iconCircle}>
                    <Ionicons name="checkmark" size={60} color={Colors.white} />
                </View>

                <Text style={styles.title}>Order Placed!</Text>
                <Text style={styles.subtitle}>
                    Your order #{orderId?.substring(0, 8).toUpperCase()} has been successfully placed.
                </Text>

                <Text style={styles.infoText}>
                    You will receive a notification when your coffee is ready.
                </Text>

                <TouchableOpacity
                    style={styles.mainBtn}
                    onPress={() => navigation.navigate('Catalog')}
                >
                    <Text style={styles.mainBtnText}>Back to Menu</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => navigation.navigate('Profile')}
                >
                    <Text style={styles.secondaryBtnText}>View My Orders</Text>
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
    content: {
        flex: 1,
        padding: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#4CAF50',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 40,
        elevation: 10,
        shadowColor: '#4CAF50',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: Colors.primaryDark,
        marginBottom: 15,
    },
    subtitle: {
        fontSize: 18,
        color: Colors.grey,
        textAlign: 'center',
        marginBottom: 10,
        lineHeight: 26,
    },
    infoText: {
        fontSize: 14,
        color: Colors.grey,
        textAlign: 'center',
        marginBottom: 50,
    },
    mainBtn: {
        backgroundColor: Colors.primary,
        width: '100%',
        padding: 20,
        borderRadius: 20,
        alignItems: 'center',
        marginBottom: 15,
        elevation: 4,
    },
    mainBtnText: {
        color: Colors.white,
        fontSize: 18,
        fontWeight: 'bold',
    },
    secondaryBtn: {
        width: '100%',
        padding: 15,
        alignItems: 'center',
    },
    secondaryBtnText: {
        color: Colors.primary,
        fontSize: 16,
        fontWeight: '600',
    },
});

export default OrderSuccessScreen;
