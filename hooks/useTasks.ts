'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import type { Task } from '@/types';

interface UseTasksParams {
  search?: string;
  status?: string;
}

interface UseTasksReturn {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useTasks(params: UseTasksParams = {}): UseTasksReturn {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query = new URLSearchParams();
      if (params.search?.trim()) query.set('search', params.search.trim());
      if (params.status) query.set('status', params.status);
      const url = query.toString() ? `/tasks?${query}` : '/tasks';
      const res = await api.get<{ tasks: Task[] }>(url);
      setTasks(res.data.tasks || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [params.search, params.status]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { tasks, loading, error, refetch };
}
