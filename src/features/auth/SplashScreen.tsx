import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { useDispatch } from 'react-redux';
import { setUser, finishRestoring } from './authSlice';
import api from '../../services/api';
import storage from '../../services/storage';
import { Colors } from '../../theme';

const SplashScreen = () => {
    const dispatch = useDispatch();

    useEffect(() => {
        checkToken();
    }, []);

    const checkToken = async () => {
        try {
            const token = await storage.getToken();
            if (token) {
                // Try to fetch profile to ensure token is still valid
                const response = await api.get('/auth/profile');
                dispatch(setUser(response.data));
            } else {
                dispatch(finishRestoring());
            }
        } catch (error) {
            console.log('Session restoration failed or expired');
            await storage.clearAll();
            dispatch(finishRestoring());
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.logo}>CoffeeIn</Text>
            <ActivityIndicator size="large" color={Colors.white} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logo: {
        fontSize: 40,
        fontWeight: 'bold',
        color: Colors.white,
        marginBottom: 20,
    },
});

export default SplashScreen;
