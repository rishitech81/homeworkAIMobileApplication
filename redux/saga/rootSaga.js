import { all } from 'redux-saga/effects';
import { authSaga } from './auth/authSaga';
import { aiAskSaga } from './ai/ask/aiAskSaga';
import { usernameSaga } from './auth/usernameSaga';

function* rootSaga() {
    try {
        yield all([
            authSaga(),
            aiAskSaga(),
            usernameSaga(),
        ]);
    } catch (error) {
        console.error('Saga error:', error);
    }
}

export default rootSaga;
