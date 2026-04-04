import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import ProfileScreen from '../features/auth/ProfileScreen';
import EditProfileScreen from '../features/auth/EditProfileScreen';
import ChangePasswordScreen from '../features/auth/ChangePasswordScreen';
import OrdersListScreen from '../features/auth/OrdersListScreen';
import VendorDashboard from '../features/vendor/VendorDashboard';
import VendorOrders from '../features/vendor/VendorOrdersScreen';
import VendorProducts from '../features/vendor/VendorProductsScreen';
import VendorChat from '../features/vendor/VendorChatScreen';
import AdminDashboard from '../features/admin/AdminDashboard';
import UserManagement from '../features/admin/UserManagement';
import CafeteriaManagement from '../features/admin/CafeteriaManagement';
import AddressScreen from '../features/profile/AddressScreen';
import FavoritesScreen from '../features/catalog/FavoritesScreen';
import SettingsScreen from '../features/profile/SettingsScreen';
import { Colors } from '../theme';

const Stack = createStackNavigator();

const ProfileNavigator = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                headerTintColor: Colors.primary,
                headerTitleStyle: { fontWeight: 'bold' },
                headerShown: false,
            }}
        >
            <Stack.Screen name="ProfileMain" component={ProfileScreen} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} />
            <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
            <Stack.Screen name="OrdersList" component={OrdersListScreen} />

            {/* Vendor Screens */}
            <Stack.Screen name="VendorDashboard" component={VendorDashboard} />
            <Stack.Screen name="VendorOrders" component={VendorOrders} />
            <Stack.Screen name="VendorProducts" component={VendorProducts} />
            <Stack.Screen name="VendorChat" component={VendorChat} />

            {/* Admin Screens */}
            <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
            <Stack.Screen name="UserManagement" component={UserManagement} />
            <Stack.Screen name="CafeteriaManagement" component={CafeteriaManagement} />
            
            {/* New UX Screens */}
            <Stack.Screen name="AddressScreen" component={AddressScreen} />
            <Stack.Screen name="FavoritesScreen" component={FavoritesScreen} />
            <Stack.Screen name="SettingsScreen" component={SettingsScreen} />
        </Stack.Navigator>
    );
};

export default ProfileNavigator;
