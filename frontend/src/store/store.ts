import { create } from 'zustand';

export interface Project {
    id: string;
    title: string;
    description?: string;
    status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
    createdAt: string;
    updatedAt: string;
}

interface ProjectStore {
    projects: Project[];
    currentProject: Project | null;
    loading: boolean;
    error: string | null;

    setProjects: (projects: Project[]) => void;
    setCurrentProject: (project: Project | null) => void;
    addProject: (project: Project) => void;
    updateProject: (project: Project) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
}

export const useProjectStore = create<ProjectStore>(set => ({
    projects: [],
    currentProject: null,
    loading: false,
    error: null,

    setProjects: projects => set({ projects }),
    setCurrentProject: project => set({ currentProject: project }),
    addProject: project => set(state => ({ projects: [...state.projects, project] })),
    updateProject: project =>
        set(state => ({
            projects: state.projects.map(p => (p.id === project.id ? project : p)),
        })),
    setLoading: loading => set({ loading }),
    setError: error => set({ error }),
}));

export interface AuthStore {
    token: string | null;
    user: { id: string; email: string; name: string } | null;
    isAuthenticated: boolean;

    setToken: (token: string) => void;
    setUser: (user: { id: string; email: string; name: string }) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthStore>(set => ({
    token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
    user: null,
    isAuthenticated: false,

    setToken: token => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('token', token);
        }
        set({ token, isAuthenticated: !!token });
    },
    setUser: user => set({ user }),
    logout: () => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
        }
        set({ token: null, user: null, isAuthenticated: false });
    },
}));
