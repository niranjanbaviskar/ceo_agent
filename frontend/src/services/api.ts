import { useAuthStore } from '@/store/store';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export async function apiCall<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const { token } = useAuthStore.getState();

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'API request failed');
    }

    return response.json();
}

// Auth API calls
export const authAPI = {
    register: (email: string, password: string, name: string) =>
        apiCall('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, password, name }),
        }),

    login: (email: string, password: string) =>
        apiCall('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        }),

    getMe: () => apiCall('/auth/me'),
};

// Project API calls
export const projectAPI = {
    getAll: () => apiCall('/projects'),

    getById: (projectId: string) => apiCall(`/projects/${projectId}`),

    create: (title: string, description: string, idea: string) =>
        apiCall('/projects', {
            method: 'POST',
            body: JSON.stringify({ title, description, idea }),
        }),

    executeWorkflow: (projectId: string) =>
        apiCall(`/projects/${projectId}/execute`, {
            method: 'POST',
        }),

    uploadDocument: (projectId: string, title: string, content: string, type: string) =>
        apiCall(`/projects/${projectId}/documents`, {
            method: 'POST',
            body: JSON.stringify({ title, content, type, source: 'user-upload' }),
        }),

    search: (projectId: string, query: string, type: string = 'semantic') =>
        apiCall(`/projects/${projectId}/search`, {
            method: 'POST',
            body: JSON.stringify({ query, type }),
        }),

    getMemories: (projectId: string) => apiCall(`/projects/${projectId}/memories`),
};
