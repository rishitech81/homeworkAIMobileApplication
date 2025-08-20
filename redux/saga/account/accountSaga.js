// authSaga.js
import { call, put, takeLatest } from 'redux-saga/effects';
import accountApi from '../../../api/account/accountApi';
import { accountActions } from '../../slice/account/accountSlice';
import { getAccountActions } from '../../slice/account/getAccountSlice';
import { accountCompletionActions } from '../../slice/account/accountCompletionSlice';


function* change_password(action) {
    try {
        const response = yield call(accountApi.change_password, action.payload);
        yield put(accountActions.success(response));
    } catch (error) {
        yield put(accountActions.failed(error.response?.data || error.message));
    }
}

function* updateDetails(action) {
    try {
        const response = yield call(accountApi.updateDetails, action.payload);
        yield put(accountActions.success(response));
    } catch (error) {
        yield put(accountActions.failed(error.response?.data || error.message));
    }
}

function* updateProfilePic(action) {
    try {
        const response = yield call(accountApi.updateProfilePic, action.payload);
        yield put(accountActions.success(response));
    } catch (error) {
        yield put(accountActions.failed(error.response?.data || error.message));
    }
}

function* getDetails(action) {
    try {
        const response = yield call(accountApi.getDetails, action.payload);
        yield put(getAccountActions.success(response));
    } catch (error) {
        yield put(getAccountActions.failed(error.response?.data || error.message));
    }
}
function* getDetailsCompletion(action) {
    try {
        const response = yield call(accountApi.completion, action.payload);
        yield put(accountCompletionActions.success(response));
    } catch (error) {
        yield put(accountCompletionActions.failed(error.response?.data || error.message));
    }
}

function* userDelete(action) {
    try {
        const response = yield call(accountApi.userDelete, action.payload);
        yield put(accountActions.success(response));
    } catch (error) {
        yield put(accountActions.failed(error.response?.data || error.message));
    }
}

export function* accountSaga() {
    try {
        yield takeLatest(accountActions.change_password.type, change_password);
        yield takeLatest(accountActions.updateDetails.type, updateDetails);
        yield takeLatest(accountActions.updateProfilePic.type, updateProfilePic);
        yield takeLatest(accountActions.userDelete.type, userDelete);
        yield takeLatest(getAccountActions.getDetails.type, getDetails);
        yield takeLatest(accountCompletionActions.getDetails.type, getDetailsCompletion);
    } catch (error) {
        //console.error('AccountSaga error:', error);
    }
}
