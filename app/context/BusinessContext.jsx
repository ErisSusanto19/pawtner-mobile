import React, { createContext, useState, useContext, useCallback } from 'react';
import { apiGetAllProducts, apiGetAllServices } from '../services/api'; 

export const BusinessContext = createContext();

export const BusinessProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [services, setServices] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchBusinessData = useCallback(async (businessId) => {
        if (!businessId) {
        setError("Business ID is required.");
        return;
        }

        setIsLoading(true);
        setError(null);
        setProducts([]); 
        setServices([]);

        try {
        const [productsResponse, servicesResponse] = await Promise.all([
            apiGetAllProducts({ businessId }), 
            apiGetAllServices({ businessId }), 
        ]);

        const productsData = productsResponse.content || [];
        
        const transformedServices = (servicesResponse.content || []).map(service => ({
        ...service, // Salin semua properti asli
        price: service.basePrice || service.serviceCost || 0
        }));

        setProducts(productsData);
        setServices(transformedServices); 

        } catch (err) {
        console.error("Failed to fetch business data:", err);
        setError(err.message || 'An unexpected error occurred.');
        } finally {
        setIsLoading(false);
        }
    }, []); 

    const value = {
        products,
        services,
        isLoading,
        error,
        fetchBusinessData,
    };

    return (
        <BusinessContext.Provider value={value}>
        {children}
        </BusinessContext.Provider>
    );
    };

    export const useBusiness = () => {
    const context = useContext(BusinessContext);
    if (context === undefined) {
        throw new Error('useBusiness must be used within a BusinessProvider');
    }
    return context;
};