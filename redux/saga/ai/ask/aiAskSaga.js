// aiAskSaga.js
import { call, put, takeLatest } from 'redux-saga/effects';
import { aiApis } from '../../../../api/ai/aiApis';
import { aiAskActions } from '../../../slice/ai/ask/aiAskSlice';

function* ask(action) {
    try {
        const { formData, chatId } = action.payload;
        const response = yield call(aiApis.ask, formData, chatId);
        yield put(aiAskActions.success(response));
    } catch (error) {
        yield put(aiAskActions.failed(error.response?.data || error.message));
    }
}
function* continueAsk(action) {
    try {
        const response = yield call(aiApis.continue, action.payload);
        yield put(aiAskActions.success(response));
    } catch (error) {
        yield put(aiAskActions.failed(error.response?.data || error.message));
    }
}

export function* aiAskSaga() {
    yield takeLatest(aiAskActions.ask.type, ask);
    yield takeLatest(aiAskActions.continue.type, continueAsk);
}
