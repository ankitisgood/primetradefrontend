'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '@/lib/api';
import { useProfile } from '@/hooks/useProfile';
import { useTasks } from '@/hooks/useTasks';
import type { Task } from '@/types';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  status: z.enum(['pending', 'completed']).optional(),
});

type TaskFormData = z.infer<typeof taskSchema>;

export default function DashboardPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { user, loading: profileLoading, error: profileError } = useProfile();
  const { tasks, loading: tasksLoading, error: tasksError, refetch } = useTasks({
    search: search || undefined,
    status: statusFilter || undefined,
  });

  const form = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: { title: '', description: '', status: 'pending' },
  });

  const openCreate = () => {
    setEditingTask(null);
    form.reset({ title: '', description: '', status: 'pending' });
    setModalOpen(true);
    setSubmitError(null);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    form.reset({
      title: task.title,
      description: task.description || '',
      status: task.status,
    });
    setModalOpen(true);
    setSubmitError(null);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingTask(null);
    setSubmitError(null);
  };

  const onSubmit = async (data: TaskFormData) => {
    setSubmitError(null);
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, data);
      } else {
        await api.post('/tasks', data);
      }
      refetch();
      closeModal();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Request failed');
    }
  };

  const onDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await api.delete(`/tasks/${id}`);
      refetch();
    } catch (err) {
      setDeletingId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Dashboard</h1>

      {profileLoading && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 mb-6">
          <p className="text-slate-500">Loading profile...</p>
        </div>
      )}
      {profileError && (
        <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 mb-6">
          <p className="text-red-600 dark:text-red-400">{profileError}</p>
        </div>
      )}
      {user && !profileLoading && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Profile</h2>
          <p className="text-slate-600 dark:text-slate-400">
            <span className="font-medium">Name:</span> {user.name}
          </p>
          <p className="text-slate-600 dark:text-slate-400">
            <span className="font-medium">Email:</span> {user.email}
          </p>
        </div>
      )}

      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-500"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-500"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
          <Button onClick={openCreate}>New task</Button>
        </div>

        {tasksLoading && (
          <div className="p-8 text-center text-slate-500">Loading tasks...</div>
        )}
        {tasksError && (
          <div className="p-4 text-center text-red-500">{tasksError}</div>
        )}
        {!tasksLoading && !tasksError && tasks.length === 0 && (
          <div className="p-8 text-center text-slate-500">No tasks yet. Create one above.</div>
        )}
        {!tasksLoading && !tasksError && tasks.length > 0 && (
          <ul className="divide-y divide-slate-200 dark:divide-slate-700">
            {tasks.map((task) => (
              <li
                key={task._id}
                className="p-4 flex items-start justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-700/50"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white">{task.title}</p>
                  {task.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 truncate">
                      {task.description}
                    </p>
                  )}
                  <span
                    className={`inline-block mt-2 text-xs px-2 py-0.5 rounded ${
                      task.status === 'completed'
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                        : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {task.status}
                  </span>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button variant="secondary" onClick={() => openEdit(task)}>
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => onDelete(task._id)}
                    disabled={deletingId === task._id}
                  >
                    {deletingId === task._id ? '...' : 'Delete'}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={closeModal}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-xl shadow-xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
              {editingTask ? 'Edit task' : 'New task'}
            </h2>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Title"
                error={form.formState.errors.title?.message}
                {...form.register('title')}
              />
              <Textarea
                label="Description"
                rows={3}
                error={form.formState.errors.description?.message}
                {...form.register('description')}
              />
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Status
                </label>
                <select
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  {...form.register('status')}
                >
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              {submitError && <p className="text-sm text-red-500">{submitError}</p>}
              <div className="flex gap-2 pt-2">
                <Button type="submit" loading={form.formState.isSubmitting}>
                  {editingTask ? 'Update' : 'Create'}
                </Button>
                <Button type="button" variant="secondary" onClick={closeModal}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
