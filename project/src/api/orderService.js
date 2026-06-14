import axios from 'axios';

// const API_BASE_URL1 = 'http://localhost:3001'; // OrderManager port
const API_BASE_URL1 = 'http://localhost:3007'; // OrderManager port
const API_BASE_URL = 'https://d0l6t2b1-3007.brs.devtunnels.ms'; // OrderManager port




const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const orderService = {
    getOrders: async () => {
        const response = await apiClient.get('/orders/all');
        return response.data;
    },

    sendMessage: async (orderId, message) => {
        const response = await apiClient.post('/orders/message', {
            orderId,
            message,
            contentType: 'str',
        });
        return response.data;
    },

    sendQR: async (orderId) => {
        const response = await apiClient.post('/orders/message/send-image', {
            orderId,
        });
        return response.data;
    },

    releaseCoin: async (orderId) => {
        const response = await apiClient.post('/orders/finish', {
            orderId,
        });
        return response.data;
    },

    validatePayment: async (orderId, validatePayment) => {
        const response = await apiClient.post('/orders/validate-payment', {
            orderId,
            validatePayment,
        });
        return response.data;
    },
};
