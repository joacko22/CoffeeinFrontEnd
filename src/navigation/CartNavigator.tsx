import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import CartScreen from '../features/cart/CartScreen';
import CheckoutScreen from '../features/cart/CheckoutScreen';
import OrderSuccessScreen from '../features/cart/OrderSuccessScreen';
import { Colors } from '../theme';

const Stack = createStackNavigator();

const CartNavigator = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                headerTintColor: Colors.primary,
                headerTitleStyle: { fontWeight: 'bold' },
            }}
        >
            <Stack.Screen
                name="CartMain"
                component={CartScreen}
                options={{ title: 'My Cart' }}
            />
            <Stack.Screen
                name="Checkout"
                component={CheckoutScreen}
                options={{ title: 'Checkout' }}
            />
            <Stack.Screen
                name="OrderSuccess"
                component={OrderSuccessScreen}
                options={{ headerShown: false }}
            />
        </Stack.Navigator>
    );
};

export default CartNavigator;
