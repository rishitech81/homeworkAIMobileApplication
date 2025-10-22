import axiosClient from '../axiosClient';
import { URLS } from '../urls';

export const aiApis = {
    ask: (params, chatId) => {
        console.log(`chatId : ${chatId}`);
        try {
            return axiosClient.post(URLS?.ai?.AI_ASK, params, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                transformRequest: (data_2, headers) => {
                    return data_2;
                },
                params: chatId && {
                    chatId: chatId,
                },
            });
        } catch (err) {
            console.log(err);
        }
    },
    continue(params) {
        return axiosClient.post(URLS?.ai?.AI_CONTINUE_ASK, params);
    },
    oldChat(params) {
        return axiosClient.get(URLS?.ai?.OLD_CHAT, {params});
    },
};
