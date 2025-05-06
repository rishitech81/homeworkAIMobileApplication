import { call, put, takeLatest } from 'redux-saga/effects';
import authApi from '../../api/auth/authApi';
import { authActions } from '../slice/authSlice';

function* login(action) {
    try {
        const response = yield call(authApi.login, action.payload);
        yield put(authActions.success(response));
    } catch (error) {
        yield put(authActions.failed(error.response.data ? error.response.data : error.message));
    }
}


export function* AuthSaga() {
    yield takeLatest(authActions.login.type,login);
}
