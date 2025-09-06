import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface EssentialRoutine {
  id: number;
  title: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  preparationTime: number;
  cleanupTime: number;
}

export interface Goal {
  id: number;
  title: string;
  category: string;
  targetDuration: number;
  durationPerSession: number;
  targetSessions: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'completed' | 'paused';
}

export const routineService = {
  // Essential Routines
  async getEssentialRoutines(): Promise<EssentialRoutine[]> {
    const response = await api.get('/routines/essential');
    return response.data.routines;
  },

  async createEssentialRoutine(routine: Omit<EssentialRoutine, 'id'>): Promise<EssentialRoutine> {
    const response = await api.post('/routines/essential', routine);
    return response.data.routine;
  },

  async updateEssentialRoutine(id: number, routine: Partial<EssentialRoutine>): Promise<void> {
    await api.put(`/routines/essential/${id}`, routine);
  },

  async deleteEssentialRoutine(id: number): Promise<void> {
    await api.delete(`/routines/essential/${id}`);
  },

  // Goals
  async getGoals(): Promise<Goal[]> {
    const response = await api.get('/routines/goals');
    return response.data.goals;
  },

  async createGoal(goal: Omit<Goal, 'id'>): Promise<Goal> {
    const response = await api.post('/routines/goals', goal);
    return response.data.goal;
  },

  async updateGoal(id: number, goal: Partial<Goal>): Promise<void> {
    await api.put(`/routines/goals/${id}`, goal);
  },

  async deleteGoal(id: number): Promise<void> {
    await api.delete(`/routines/goals/${id}`);
  },
};
