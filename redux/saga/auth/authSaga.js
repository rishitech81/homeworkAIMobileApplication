// authSaga.js
import { call, put, takeLatest } from 'redux-saga/effects';
import authApi from '../../../api/auth/authApi';
import { authActions } from '../../slice/auth/authSlice';

function* login(action) {
    try {
        const response = yield call(authApi.login, action.payload);
        yield put(authActions.success(response));
    } catch (error) {
        //console.error("Login error:", error);
        yield put(authActions.failed(error.response?.data || error.message));
    }
}
function* refresh_login(action) {
    try {
        const response = yield call(authApi.refresh_login, action.payload);
        yield put(authActions.success(response));
    } catch (error) {
        //console.error("Login error:", error);
        yield put(authActions.failed(error.response?.data || error.message));
    }
}
function* signup(action) {
    try {
        const response = yield call(authApi.sign_up, action.payload);
        yield put(authActions.success(response));
    } catch (error) {
        //console.error("sign up error:", error);
        yield put(authActions.failed(error.response?.data || error.message));
    }
}
function* forgot_password(action) {
    try {
        console.log("action payload:",action?.payload)
        const response = yield call(authApi.forgot_password, action.payload);
        yield put(authActions.success(response));
    } catch (error) {
        //console.error("Login error:", error);
         console.log("Error:", error);
        yield put(authActions.failed(error.response?.data || error.message));
    }
}
function* update_forgot_password(action) {
    console.log("called here...")
    try {
        const response = yield call(authApi.update_forgot_password, action.payload);
        console.log("response:0oo",response)
        yield put(authActions.success(response));
    } catch (error) {
        yield put(authActions.failed(error.response?.data || error.message));
    }
}
function* resend_forgot_password_otp(action) {
    try {
        const response = yield call(authApi.resend_forgot_password, action.payload);
        yield put(authActions.success(response));
    } catch (error) {
        //console.error("Login error:", error);
        yield put(authActions.failed(error.response?.data || error.message));
    }
}
function* change_password(action) {
    try {
        const response = yield call(authApi.change_password, action.payload);
        yield put(authActions.success(response));
    } catch (error) {
        //console.error("Login error:", error);
        yield put(authActions.failed(error.response?.data || error.message));
    }
}
function* verify_otp(action) {
    try {
        const response = yield call(authApi.verify_otp, action.payload);
        yield put(authActions.success(response));
    } catch (error) {
        //console.error("Login error:", error);
        yield put(authActions.failed(error.response?.data || error.message));
    }
}
function* resend_login_otp(action) {
    try {
        const response = yield call(authApi.resend_login_otp, action.payload);
        yield put(authActions.success(response));
    } catch (error) {
        //console.error("Resend Login error:", error);
        yield put(authActions.failed(error.response?.data || error.message));
    }
}


export function* authSaga() {
    try {
    yield takeLatest(authActions.login.type, login);
    yield takeLatest(authActions.refresh_login.type, refresh_login);
    yield takeLatest(authActions.signup.type, signup);
    yield takeLatest(authActions.forgot_password.type, forgot_password);
    yield takeLatest(authActions.update_forgot_password.type, update_forgot_password);
    yield takeLatest(authActions.change_password.type, change_password);
    yield takeLatest(authActions.resend_forgot_password_otp.type, resend_forgot_password_otp);
    yield takeLatest(authActions.resend_login_otp.type, resend_login_otp);
    yield takeLatest(authActions.verify_otp.type, verify_otp);
    } catch (error) {
        //console.error("AuthSaga error:", error);
    }
}