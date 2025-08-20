import axiosClient from '../axiosClient';
import { URLS } from '../urls';

export const staticApis = {
    faq: (params) => {
        return axiosClient.get(URLS.static.FAQ, { params });
    },
    help: (params) => {
        return axiosClient.get(URLS.static.HELP, { params });
    },
    terms: (params) => {
        return axiosClient.get(URLS.static.TERMS, { params });
    },
    policy: (params) => {
        return axiosClient.get(URLS.static.POLICY, { params });
    },
    introGetAll:(params)=>{
        return axiosClient.get(URLS.intro.GET_ALL,{params});
    },
};
