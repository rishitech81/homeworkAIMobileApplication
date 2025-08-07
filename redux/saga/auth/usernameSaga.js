// authSaga.js
import { call, put, takeLatest } from 'redux-saga/effects';
import authApi from '../../../api/auth/authApi';
import { usernameActions } from '../../slice/auth/usernameSlice';

function* verify(action) {
    try {
        const response = yield call(authApi.userNameVerify, action.payload);
        yield put(usernameActions.success(response));
    } catch (error) {
        yield put(usernameActions.failed(error.response?.data || error.message));
    }
}

export function* usernameSaga() {
    try {
    yield takeLatest(usernameActions.verify.type, verify);
    } catch (error) {
        //console.error('AuthSaga error:', error);
    }
}
