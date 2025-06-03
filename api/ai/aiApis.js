import axiosClient from '../axiosClient';
import { URLS } from '../urls';

export const aiApis = {
    ask: (params) => {
        try {
            return axiosClient.post(URLS?.ai?.AI_ASK, params, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                transformRequest: (data_2, headers) => {
                    return data_2;
                },
            });
        } catch (err) {
            console.log(err);
        }
    },
    continue(params) {
        return axiosClient.post(URLS?.ai?.AI_CONTINUE_ASK, params);
    },
};
