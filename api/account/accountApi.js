import axiosClient from '../axiosClient';
import { URLS } from '../urls';

const accountApi = {
    change_password(params) {
        return axiosClient.put(URLS?.account?.CHANGE_PASSWORD, params);
    },
    getDetails(params) {
        return axiosClient.get(URLS?.account?.GET_DETAILS, params);
    },
    updateDetails(params){
        return axiosClient.put(URLS?.account?.UPDATE_DETAILS, params);
    },
    updateProfilePic: (params) => {
        try {
            return axiosClient.put(URLS?.account?.UPDATE_PROFILE_PIC, params, {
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
    userDelete(params){
        return axiosClient.delete(URLS?.account?.DELETE, params);
    },
    completion(params){
        return axiosClient.get(URLS?.account?.COMPLETION, {params});
    },
};

export default accountApi;
