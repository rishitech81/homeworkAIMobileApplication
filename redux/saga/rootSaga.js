import { all } from 'redux-saga/effects';
import { authSaga } from './auth/authSaga';
import { aiAskSaga } from './ai/ask/aiAskSaga';
import { usernameSaga } from './auth/usernameSaga';
import { accountSaga } from './account/accountSaga';
import { subjectSaga } from './subject/subjectSaga';
import {chatSaga} from './chat/chatSaga';
import { staticSaga } from './static/staticSaga';

function* rootSaga() {
    try {
        yield all([
            authSaga(),
            aiAskSaga(),
            usernameSaga(),
            accountSaga(),
            subjectSaga(),
            chatSaga(),
            staticSaga(),
        ]);
    } catch (error) {
        //console.error('Saga error:', error);
    }
}

export default rootSaga;
