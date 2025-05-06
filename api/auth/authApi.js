import axiosClient from '../axiosClient';

const authApi = {
    login(params) {
        return axiosClient.post('/user/user-login', params);
    },
};

export default authApi;
