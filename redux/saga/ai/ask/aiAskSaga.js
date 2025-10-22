// aiAskSaga.js
import { call, put, takeLatest } from 'redux-saga/effects';
import { aiApis } from '../../../../api/ai/aiApis';
import { aiAskActions } from '../../../slice/ai/ask/aiAskSlice';
import { aiOldChatActions } from '../../../slice/ai/ask/aiOldchatSlice';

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

function* oldChat(action) {
    try {
        const response = yield call(aiApis.oldChat, action.payload);
        yield put(aiOldChatActions.success(response));
    } catch (error) {
        yield put(aiOldChatActions.failed(error.response?.data || error.message));
    }
}

export function* aiAskSaga() {
    yield takeLatest(aiAskActions.ask.type, ask);
    yield takeLatest(aiAskActions.continue.type, continueAsk);
    yield takeLatest(aiOldChatActions.oldChat.type, oldChat);
}
