import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../features/catalog/HomeScreen';
import ProductDetailScreen from '../features/catalog/ProductDetailScreen';
import NotificationsScreen from '../features/catalog/NotificationsScreen';
import { Colors } from '../theme';

const CatalogStack = createStackNavigator();

const CatalogNavigator = () => (
    <CatalogStack.Navigator
        screenOptions={{
            headerTintColor: Colors.primary,
            headerTitleStyle: { fontWeight: 'bold' },
        }}
    >
        <CatalogStack.Screen
            name="HomeScreen"
            component={HomeScreen}
            options={{ title: 'CoffeeIn Home' }}
        />
        <CatalogStack.Screen
            name="ProductDetail"
            component={ProductDetailScreen}
            options={{ title: 'Details' }}
        />
        <CatalogStack.Screen
            name="Notifications"
            component={NotificationsScreen}
            options={{ headerShown: false }}
        />
    </CatalogStack.Navigator>
);

export default CatalogNavigator;
