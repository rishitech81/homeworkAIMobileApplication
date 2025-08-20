import { call, put, takeLatest } from 'redux-saga/effects';
import { subscriptionApis } from '../../../api/subscription/subscriptionApi';
import { subscriptionActions } from '../../slice/subscription/subscriptionSlice';
import { coinActions } from '../../slice/coins/coinSlice';

function* getAll(action) {
    try {
        const response = yield call(subscriptionApis.getAll, action.payload);
        yield put(subscriptionActions.success(response));
    } catch (error) {
        yield put(subscriptionActions.failed(error.response?.data || error.message));
    }
}

function* getOne(action) {
    try {
        const response = yield call(subscriptionApis.getOne, action.payload);
        yield put(subscriptionActions.success(response));
    } catch (error) {
        yield put(subscriptionActions.failed(error.response?.data || error.message));
    }
}
function* activePlan(action) {
    try {
        const response = yield call(subscriptionApis.activePlan, action.payload);
        yield put(subscriptionActions.success(response));
    } catch (error) {
        yield put(subscriptionActions.failed(error.response?.data || error.message));
    }
}
function* purchase(action) {
    try {
        const response = yield call(subscriptionApis.purchase, action.payload);
        yield put(subscriptionActions.success(response));
    } catch (error) {
        yield put(subscriptionActions.failed(error.response?.data || error.message));
    }
}
function* getCoin(action) {
    try {
        const response = yield call(subscriptionApis.getCoin, action.payload);
        yield put(coinActions.success(response));
    } catch (error) {
        yield put(coinActions.failed(error.response?.data || error.message));
    }
}
export function* subscriptionSaga() {
    try {
        yield takeLatest(subscriptionActions.getAll.type, getAll);
        yield takeLatest(subscriptionActions.getOne.type, getOne);
        yield takeLatest(subscriptionActions.activePlan.type, activePlan);
        yield takeLatest(subscriptionActions.purchase.type, purchase);
        yield takeLatest(coinActions.getAll.type, getCoin);
    } catch (error) {
        //console.error('AccountSaga error:', error);
    }
}
