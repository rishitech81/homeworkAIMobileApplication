import axiosClient from '../axiosClient';
import { URLS } from '../urls';

export const subscriptionApis = {
    getAll: (params) => {
        return axiosClient.get(URLS.subscription.GET_ALL, { params });
    },
    getCoin: (params) => {
        return axiosClient.get(URLS.subscription.COINS, { params });
    },
    getOne: (params) => {
        return axiosClient.get(`${URLS.subscription.SINGLE_GET}${params?.id}`, { params });
    },
    activePlan: (params) => {
        return axiosClient.get(URLS.subscription.ACTIVE_PLAN, { params });
    },
    purchase: (params) => {
        return axiosClient.post(URLS.subscription.PURCHASE, params);
    },
};
