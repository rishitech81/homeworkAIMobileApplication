import axiosClient from '../axiosClient';
import { URLS } from '../urls';
export const subjectApis = {
    getAllSubjects: (params) => {
        return axiosClient.get(URLS.subject.GET_ALL, { params });
    },
    getAllAdminSubjects: (params) => {
        return axiosClient.get(URLS.subject.GET_ALL_ADMIN_SUBJECTS, { params });
    },
    getAllChapters: (params) => {
        return axiosClient.get(URLS.chapter.GET_ALL, { params });
    },
    createSubject: (data) => {
        return axiosClient.post(URLS.subject.CREATE, data);
    },
    createChapter: (data) => {
        return axiosClient.post(URLS.chapter.CREATE, data);
    },
    generateImage: (data) => {
        return axiosClient.post(URLS.subject.GEN_IMAGE, data);
    },
    getAllSubjectsWithImage: (params) => {
        return axiosClient.get(URLS.subject.GET_ALL_IMAGE, { params });
    },
    getAllNotes: (params) => {
        return axiosClient.get(URLS.notes.GET_ALL, { params });
    },
    updateNote: (data) => {
        return axiosClient.put(`${URLS.notes.UPDATE}${data?.id}`, data);
    },
    bookmark: (data) => {
        return axiosClient.put(URLS.notes.BOOKMARK, data);
    },
    delete: (data) => {
        return axiosClient.delete(URLS.notes.DELETE, { data });
    },
};
