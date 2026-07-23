import { create } from 'zustand';
import { DocumentSnapshot } from 'firebase/firestore';
import { Assignment, AssignmentInput, FilterType, Status } from '../types';
import {
  fetchAssignments,
  addAssignment,
  updateAssignment,
  deleteAssignment,
} from '../firebase/assignments';

interface AssignmentState {
  assignments: Assignment[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  searchQuery: string;
  filter: FilterType;
  lastDoc: DocumentSnapshot | null;
  hasMore: boolean;

  // アクション
  loadAssignments: () => Promise<void>;
  loadMore: () => Promise<void>;
  addAssignment: (input: AssignmentInput) => Promise<void>;
  updateAssignment: (id: string, input: Partial<AssignmentInput>) => Promise<void>;
  updateStatus: (id: string, status: Status) => Promise<void>;
  deleteAssignment: (id: string) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setFilter: (filter: FilterType) => void;

  // フィルタリング済みリスト（派生データ）
  getFilteredAssignments: () => Assignment[];
}

export const useAssignmentStore = create<AssignmentState>((set, get) => ({
  assignments: [],
  isLoading: false,
  isLoadingMore: false,
  error: null,
  searchQuery: '',
  filter: 'all',
  lastDoc: null,
  hasMore: true,

  loadAssignments: async () => {
    set({ isLoading: true, error: null });
    try {
      const { assignments, lastDoc } = await fetchAssignments();
      set({
        assignments,
        lastDoc,
        hasMore: assignments.length === 20,
        isLoading: false,
      });
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },

  loadMore: async () => {
    const { isLoadingMore, hasMore, lastDoc } = get();
    if (isLoadingMore || !hasMore) return;

    set({ isLoadingMore: true });
    try {
      const { assignments: more, lastDoc: newLastDoc } = await fetchAssignments(
        lastDoc ?? undefined
      );
      set((state) => ({
        assignments: [...state.assignments, ...more],
        lastDoc: newLastDoc,
        hasMore: more.length === 20,
        isLoadingMore: false,
      }));
    } catch (e) {
      set({ error: (e as Error).message, isLoadingMore: false });
    }
  },

  addAssignment: async (input) => {
    const id = await addAssignment(input);
    const newAssignment: Assignment = {
      id,
      ...input,
      createdAt: new Date(),
    };
    set((state) => ({
      assignments: [newAssignment, ...state.assignments].sort(
        (a, b) => a.dueDate.getTime() - b.dueDate.getTime()
      ),
    }));
  },

  updateAssignment: async (id, input) => {
    await updateAssignment(id, input);
    set((state) => ({
      assignments: state.assignments
        .map((a) => (a.id === id ? { ...a, ...input } : a))
        .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime()),
    }));
  },

  updateStatus: async (id, status) => {
    await updateAssignment(id, { status });
    set((state) => ({
      assignments: state.assignments.map((a) =>
        a.id === id ? { ...a, status } : a
      ),
    }));
  },

  deleteAssignment: async (id) => {
    await deleteAssignment(id);
    set((state) => ({
      assignments: state.assignments.filter((a) => a.id !== id),
    }));
  },

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setFilter: (filter) => set({ filter }),

  getFilteredAssignments: () => {
    const { assignments, searchQuery, filter } = get();
    const q = searchQuery.trim().toLowerCase();

    return assignments.filter((a) => {
      const matchesSearch =
        q === '' ||
        a.title.toLowerCase().includes(q) ||
        a.subject.toLowerCase().includes(q);

      const matchesFilter =
        filter === 'all' ||
        (filter === 'incomplete' && a.status !== 'done') ||
        (filter === 'done' && a.status === 'done');

      return matchesSearch && matchesFilter;
    });
  },
}));
