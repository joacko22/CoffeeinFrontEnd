export interface Product {
    id: string;
    name: string;
    description?: string;
    price: number;
    imageUrl?: string;
    cafeteriaId: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface User {
    userId?: string; // used in some places like chat
    id?: string;
    email: string;
    firstName: string;
    lastName: string;
    role: 'CUSTOMER' | 'VENDOR' | 'ADMIN';
    profilePicture?: string;
    phone?: string;
}

export interface Category {
    id: string;
    name: string;
    icon?: string;
    slug?: string;
}

export interface OrderItem {
    productId: string;
    quantity: number;
    product?: Product;
}

export interface Order {
    id: string;
    userId: string;
    cafeteriaId: string;
    status: 'PENDING' | 'PREPARING' | 'READY' | 'DELIVERED' | 'CANCELLED';
    total: number;
    paymentMethod: 'CASH' | 'CARD';
    deliveryMethod: 'PICKUP' | 'DELIVERY';
    deliveryAddress?: string;
    items: OrderItem[];
    createdAt: string;
}

export interface ChatMessage {
    id: string;
    senderId: string;
    receiverId: string;
    content: string;
    createdAt: string;
}

export interface Cafeteria {
    id: string;
    name: string;
    description?: string;
    address: string;
    lat: number;
    lng: number;
    logoUrl?: string;
    bannerUrl?: string;
    vendorId: string;
}
