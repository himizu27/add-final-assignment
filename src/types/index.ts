export type Status = 'not_started' | 'in_progress' | 'done';

export type UrgencyLevel = 'overdue' | 'urgent' | 'warning' | 'normal';

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  dueDate: Date;
  description?: string;
  status: Status;
  createdAt: Date;
}

export interface AssignmentInput {
  title: string;
  subject: string;
  dueDate: Date;
  description?: string;
  status: Status;
}

export type FilterType = 'all' | 'incomplete' | 'done';
