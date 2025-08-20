// authSaga.js
import { call, put, takeLatest } from 'redux-saga/effects';
import { subjectApis } from '../../../api/subjects/subjectApis';
import { subjectActions } from '../../slice/subject/subjectSlice';
import { adminSubjectActions } from '../../slice/subject/adminSubjectSlice';
import { chapterActions } from '../../slice/subject/chapter/chapterSlice';
import { genImageActions } from '../../slice/image/imageSlice';
import { noteActions } from '../../slice/subject/chapter/notes/noteSlice';
import { bookmarkActions } from '../../slice/subject/chapter/notes/bookmarkSlice';

function* getAllSubjects(action) {
    try {
        const response = yield call(subjectApis.getAllSubjects, action.payload);
        yield put(subjectActions.success(response));
    } catch (error) {
        yield put(subjectActions.failed(error.response?.data || error.message));
    }
}
function* getAllAdminSubjects(action) {
    try {
        const response = yield call(subjectApis.getAllAdminSubjects, action.payload);
        yield put(adminSubjectActions.success(response));
    } catch (error) {
        yield put(adminSubjectActions.failed(error.response?.data || error.message));
    }
}
function* getAllSubjectsImage(action) {
    try {
        const response = yield call(subjectApis.getAllSubjectsWithImage, action.payload);
        yield put(subjectActions.success(response));
    } catch (error) {
        yield put(subjectActions.failed(error.response?.data || error.message));
    }
}
function* getAllChapters(action) {
    try {
        const response = yield call(subjectApis.getAllChapters, action.payload);
        yield put(chapterActions.success(response));
    } catch (error) {
        yield put(chapterActions.failed(error.response?.data || error.message));
    }
}
function* createSubject(action) {
    try {
        const response = yield call(subjectApis.createSubject, action.payload);
        yield put(subjectActions.success(response));
    } catch (error) {
        yield put(subjectActions.failed(error.response?.data || error.message));
    }
}
function* createChapter(action) {
    try {
        const response = yield call(subjectApis.createChapter, action.payload);
        yield put(chapterActions.success(response));
    } catch (error) {
        yield put(chapterActions.failed(error.response?.data || error.message));
    }
}
function* genImage(action) {
    try {
        const response = yield call(subjectApis.generateImage, action.payload);
        yield put(genImageActions.success(response));
    } catch (error) {
        yield put(genImageActions.failed(error.response?.data || error.message));
    }
}
function* getAllNotes(action) {
    try {
        const response = yield call(subjectApis.getAllNotes, action.payload);
        yield put(noteActions.success(response));
    } catch (error) {
        yield put(noteActions.failed(error.response?.data || error.message));
    }
}
function* updateNote(action) {
    try {
        const response = yield call(subjectApis.updateNote, action.payload);
        yield put(noteActions.success(response));
    } catch (error) {
        yield put(noteActions.failed(error.response?.data || error.message));
    }
}
function* deleteNotes(action) {
    try {
        const response = yield call(subjectApis.delete, action.payload);
        yield put(bookmarkActions.success(response));
    } catch (error) {
        yield put(bookmarkActions.failed(error.response?.data || error.message));
    }
}
function* bookmark(action) {
    try {
        const response = yield call(subjectApis.bookmark, action.payload);
        yield put(bookmarkActions.success(response));
    } catch (error) {
        yield put(bookmarkActions.failed(error.response?.data || error.message));
    }
}
export function* subjectSaga() {
    try {
        yield takeLatest(subjectActions.getAllSubjects.type, getAllSubjects);
        yield takeLatest(adminSubjectActions.getAllSubjects.type, getAllAdminSubjects);
        yield takeLatest(subjectActions.getAllSubjectsImage.type, getAllSubjectsImage);
        yield takeLatest(chapterActions.getAllChapters.type, getAllChapters);
        yield takeLatest(subjectActions.createSubject.type, createSubject);
        yield takeLatest(chapterActions.createChapter.type, createChapter);
        yield takeLatest(genImageActions.genImage.type, genImage);
        yield takeLatest(noteActions.getAll.type, getAllNotes);
        yield takeLatest(noteActions.update.type, updateNote);
        yield takeLatest(bookmarkActions.bookmark.type, bookmark);
        yield takeLatest(bookmarkActions.delete.type, deleteNotes);
    } catch (error) {
        //console.error('AccountSaga error:', error);
    }
}
