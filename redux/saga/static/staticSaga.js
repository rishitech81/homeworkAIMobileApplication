import { call, put, takeLatest } from 'redux-saga/effects';
import { staticApis } from '../../../api/static/staticApi';
import { staticActions } from '../../slice/static/staticSlice';
import { introActions } from '../../slice/intro/introSlice';

function* faq(action) {
    try {
        const response = yield call(staticApis.faq, action.payload);
        yield put(staticActions.success(response));
    } catch (error) {
        yield put(staticActions.failed(error.response?.data || error.message));
    }
}

function* help(action) {
    try {
        const response = yield call(staticApis.help, action.payload);
        yield put(staticActions.success(response));
    } catch (error) {
        yield put(staticActions.failed(error.response?.data || error.message));
    }
}

function* terms(action) {
    try {
        const response = yield call(staticApis.terms, action.payload);
        yield put(staticActions.success(response));
    } catch (error) {
        yield put(staticActions.failed(error.response?.data || error.message));
    }
}

function* policy(action) {
    try {
        const response = yield call(staticApis.policy, action.payload);
        yield put(staticActions.success(response));
    } catch (error) {
        yield put(staticActions.failed(error.response?.data || error.message));
    }
}

function* introGetAll(action) {
    try {
        const response = yield call(staticApis.introGetAll, action.payload);
        yield put(introActions.success(response));
    } catch (error) {
        yield put(introActions.failed(error.response?.data || error.message));
    }
}

export function* staticSaga() {
    try {
        yield takeLatest(staticActions.faq.type, faq);
        yield takeLatest(staticActions.help.type, help);
        yield takeLatest(staticActions.terms.type, terms);
        yield takeLatest(staticActions.policy.type, policy);
        yield takeLatest(introActions.getAll.type, introGetAll);
    } catch (error) {
        //console.error('AccountSaga error:', error);
    }
}
