// aiAskSaga.js
import { call, put, takeLatest } from 'redux-saga/effects';
import { chatActions } from '../../slice/chat/chatSlice';
import { chatApi } from '../../../api/chat/chatApi';

function* save(action) {
    try {
        const response = yield call(chatApi.saveChat, action.payload);
        yield put(chatActions.success(response));
    } catch (error) {
        yield put(chatActions.failed(error.response?.data || error.message));
    }
}
function* recentChats(action) {
    try {
        const response = yield call(chatApi.recentChat, action.payload);
        yield put(chatActions.success(response));
    } catch (error) {
        yield put(chatActions.failed(error.response?.data || error.message));
    }
}
function* recentChatsBySubject(action) {
    try {
        const response = yield call(chatApi.recentChatBySubject, action.payload);
        yield put(chatActions.success(response));
    } catch (error) {
        yield put(chatActions.failed(error.response?.data || error.message));
    }
}

export function* chatSaga() {
    yield takeLatest(chatActions.save.type, save);
    yield takeLatest(chatActions.recentChats.type, recentChats);
    yield takeLatest(chatActions.recentChatsBySubject.type, recentChatsBySubject);
}
