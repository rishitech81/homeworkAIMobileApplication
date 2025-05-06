import { all } from 'redux-saga/effects';
import { AuthSaga } from '../redux/saga/authSaga';


export function* rootSagas() {
    yield all([
        AuthSaga(),
    ]);
}
