import axiosClient from '../axiosClient';
import { URLS } from '../urls';

export const chatApi = {
    saveChat(data) {
        return axiosClient.post(URLS?.chat.SAVE, data);
    },
    recentChat(params) {
        return axiosClient.get(URLS?.chat?.RECENT_CHAT, { params });
    },
    recentChatBySubject(params) {
        return axiosClient.get(URLS?.chat?.RECENT_CHAT_BY_SUBJECT, { params });
    },
};
