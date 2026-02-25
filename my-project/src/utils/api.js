import axios from 'axios';
import { useAuthStore } from '../store/auth';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add token
api.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor to handle token expiry (optional refresh logic)
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                // Here you would implement refresh token logic
                // const newToken = await refreshToken();
                // useAuthStore.getState().setToken(newToken);
                // api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
                // return api(originalRequest);

                // For now, just logout
                useAuthStore.getState().logout();
            } catch (refreshError) {
                useAuthStore.getState().logout();
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);

export const patientApi = {
    getAll: () => api.get('/patient'),
    getById: (id) => api.get(`/patient/${id}`),
    getByStatus: (status) => api.get(`/patient/status/${status}`),
    getByMobile: (mobile) => api.get(`/patient/me?phone=${mobile}`),
    create: (data) => api.post('/patient', data),
    update: (id, data) => api.put(`/patient/${id}`, data),
    signup: (data) => api.post('/patient/signup', data),
    login: (data) => api.post('/patient/login', data),
    getLatestSummary: (id) => api.get(`/patient/${id}/latest-summary`),
};

export const summaryApi = {
    generate: (patientId) => api.post(`/summary/generate/${patientId}`),
    generateSmart: (patientId, clinicalData) => api.post(`/summary/generate-smart/${patientId}`, clinicalData),
    analyzeMultimodal: (patientId, formData, category = null) => {
        const url = category
            ? `/summary/analyze-discharge-data?user_id=${patientId}&category=${category}`
            : `/summary/analyze-discharge-data?user_id=${patientId}`;
        return api.post(url, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    get: (patientId) => api.get(`/summary/${patientId}`),
    update: (id, data) => api.put(`/summary/${id}`, data),
    approve: (id) => api.post(`/summary/${id}/approve`),
    uploadPdfToS3: (patientId, blob) => {
        const formData = new FormData();
        formData.append('file', blob, 'summary.pdf');
        return api.post(`/summary/upload-pdf/${patientId}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    }
};

export const authApi = {
    login: (data) => api.post('/auth/login', data),
};

export const adminApi = {
    signup: (data) => api.post('/admin/signup', data),
    getDoctors: () => api.get('/admin/doctors'),
    getPatients: () => api.get('/admin/patients'),
    getSummaries: () => api.get('/admin/summaries'),
    getLogs: () => api.get('/admin/logs'),
    getSummaryUrl: (id) => api.get(`/admin/summary-url/${id}`),
};

export const otpApi = {
    send: (mobile) => api.post('/auth/otp/send', { mobile }),
    verify: (data) => api.post('/auth/otp/verify', data),
};

export const fileApi = {
    upload: (formData) => api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    download: (key) => api.get(`/files/download/${key}`, { responseType: 'blob' }),
};

export const vitalsApi = {
    getByPatientId: (patientId) => api.get(`/vitals/${patientId}`),
    create: (patientId, data) => api.post(`/vitals/${patientId}`, data),
};

export const medicalHistoryApi = {
    getByPatientId: (patientId) => api.get(`/medical-history/${patientId}`),
    create: (patientId, data) => api.post(`/medical-history/${patientId}`, data),
};

export const healthReportsApi = {
    getByPatientId: (patientId) => api.get(`/health-reports/${patientId}`),
    create: (patientId, data) => api.post(`/health-reports/${patientId}`, data),
};

export default api;
