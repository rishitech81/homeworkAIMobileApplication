import axiosClient from '../axiosClient';
import { URLS } from '../urls';

const authApi = {
    login(params) {
        return axiosClient.post(URLS?.auth?.SIGN_IN, params);
    },
    refresh_login(params) {
        return axiosClient.post(URLS?.auth?.REFRESH_LOGIN, params);
    },
    sign_up(params) {
        return axiosClient.post(URLS?.auth?.SIGN_UP, params);
    },
    forgot_password(params) {
        return axiosClient.post(URLS?.auth?.FORGOT_PASSWORD, params);
    },
    update_forgot_password(params) {
        console.log("calling in api....")
        return axiosClient.put(URLS?.auth?.UPDATE_PASSWORD, params);
    },
    resend_forgot_password(params) {
        return axiosClient.post(URLS?.auth?.RESEND_FORGOT_PASSWORD_OTP, params);
    },
    change_password(params) {
        return axiosClient.put(URLS?.auth?.UPDATE_PASSWORD, params);
    },
    verify_otp(params) {
        return axiosClient.post(URLS?.auth?.VERIFY_OTP, params);
    },
    resend_login_otp(params) {
        return axiosClient.post(URLS?.auth?.RESEND_LOGIN_OTP, params);
    },
    userNameVerify(params) {
        return axiosClient.post(URLS?.auth?.USERNAME_VERIFY, params);
    },
};

export default authApi;
