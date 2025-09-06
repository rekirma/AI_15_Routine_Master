import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
// import { routineService } from '../services/routineService';

interface EssentialRoutine {
  id: number;
  title: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  preparationTime: number;
  cleanupTime: number;
}

interface Goal {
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

interface RoutineContextType {
  essentialRoutines: EssentialRoutine[];
  goals: Goal[];
  loading: boolean;
  error: string | null;
  fetchEssentialRoutines: () => Promise<void>;
  fetchGoals: () => Promise<void>;
  createEssentialRoutine: (routine: Omit<EssentialRoutine, 'id'>) => Promise<void>;
  updateEssentialRoutine: (id: number, routine: Partial<EssentialRoutine>) => Promise<void>;
  deleteEssentialRoutine: (id: number) => Promise<void>;
  createGoal: (goal: Omit<Goal, 'id'>) => Promise<void>;
  updateGoal: (id: number, goal: Partial<Goal>) => Promise<void>;
  deleteGoal: (id: number) => Promise<void>;
}

const RoutineContext = createContext<RoutineContextType | undefined>(undefined);

export const useRoutine = () => {
  const context = useContext(RoutineContext);
  if (context === undefined) {
    throw new Error('useRoutine must be used within a RoutineProvider');
  }
  return context;
};

interface RoutineProviderProps {
  children: ReactNode;
}

export const RoutineProvider: React.FC<RoutineProviderProps> = ({ children }) => {
  const [essentialRoutines, setEssentialRoutines] = useState<EssentialRoutine[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEssentialRoutines = async () => {
    // 로컬 데이터 사용
    setEssentialRoutines([
      {
        id: 1,
        title: '업무 시간',
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '18:00',
        preparationTime: 30,
        cleanupTime: 30,
      },
      {
        id: 2,
        title: '업무 시간',
        dayOfWeek: 2,
        startTime: '09:00',
        endTime: '18:00',
        preparationTime: 30,
        cleanupTime: 30,
      },
      {
        id: 3,
        title: '업무 시간',
        dayOfWeek: 3,
        startTime: '09:00',
        endTime: '18:00',
        preparationTime: 30,
        cleanupTime: 30,
      },
      {
        id: 4,
        title: '업무 시간',
        dayOfWeek: 4,
        startTime: '09:00',
        endTime: '18:00',
        preparationTime: 30,
        cleanupTime: 30,
      },
      {
        id: 5,
        title: '업무 시간',
        dayOfWeek: 5,
        startTime: '09:00',
        endTime: '18:00',
        preparationTime: 30,
        cleanupTime: 30,
      },
    ]);
  };

  const fetchGoals = async () => {
    // 로컬 데이터 사용
    setGoals([
      {
        id: 1,
        title: '영어 공부',
        category: '학습',
        targetDuration: 1800, // 30시간
        durationPerSession: 30,
        targetSessions: 60,
        startDate: '2024-01-01',
        endDate: '2024-03-31',
        status: 'active',
      },
      {
        id: 2,
        title: '헬스장 운동',
        category: '운동',
        targetDuration: 1200, // 20시간
        durationPerSession: 60,
        targetSessions: 20,
        startDate: '2024-01-01',
        endDate: '2024-02-29',
        status: 'active',
      },
      {
        id: 3,
        title: '독서',
        category: '독서',
        targetDuration: 600, // 10시간
        durationPerSession: 30,
        targetSessions: 20,
        startDate: '2024-01-01',
        endDate: '2024-02-29',
        status: 'paused',
      },
    ]);
  };

  const createEssentialRoutine = async (routine: Omit<EssentialRoutine, 'id'>) => {
    const newRoutine: EssentialRoutine = {
      id: Date.now(),
      ...routine,
    };
    setEssentialRoutines(prev => [...prev, newRoutine]);
  };

  const updateEssentialRoutine = async (id: number, routine: Partial<EssentialRoutine>) => {
    setEssentialRoutines(prev => 
      prev.map(r => r.id === id ? { ...r, ...routine } : r)
    );
  };

  const deleteEssentialRoutine = async (id: number) => {
    setEssentialRoutines(prev => prev.filter(r => r.id !== id));
  };

  const createGoal = async (goal: Omit<Goal, 'id'>) => {
    const newGoal: Goal = {
      id: Date.now(),
      ...goal,
    };
    setGoals(prev => [...prev, newGoal]);
  };

  const updateGoal = async (id: number, goal: Partial<Goal>) => {
    setGoals(prev => 
      prev.map(g => g.id === id ? { ...g, ...goal } : g)
    );
  };

  const deleteGoal = async (id: number) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  useEffect(() => {
    fetchEssentialRoutines();
    fetchGoals();
  }, []);

  const value: RoutineContextType = {
    essentialRoutines,
    goals,
    loading,
    error,
    fetchEssentialRoutines,
    fetchGoals,
    createEssentialRoutine,
    updateEssentialRoutine,
    deleteEssentialRoutine,
    createGoal,
    updateGoal,
    deleteGoal,
  };

  return (
    <RoutineContext.Provider value={value}>
      {children}
    </RoutineContext.Provider>
  );
};
