import { differenceInCalendarDays, startOfDay } from 'date-fns';
import { UrgencyLevel } from '../types';

/**
 * 今日から締切日までの残り日数を返す。
 * 過去の場合は負の値。
 */
export function getDaysRemaining(dueDate: Date): number {
  const today = startOfDay(new Date());
  const due = startOfDay(dueDate);
  return differenceInCalendarDays(due, today);
}

/**
 * 残り日数から締切の緊急度レベルを返す。
 */
export function getUrgencyLevel(dueDate: Date): UrgencyLevel {
  const days = getDaysRemaining(dueDate);
  if (days < 0) return 'overdue';
  if (days <= 3) return 'urgent';
  if (days <= 7) return 'warning';
  return 'normal';
}

/**
 * 残り日数を表示用の文字列に変換する。
 */
export function formatDaysRemaining(dueDate: Date): string {
  const days = getDaysRemaining(dueDate);
  if (days < 0) return '期限超過';
  if (days === 0) return '今日まで';
  if (days === 1) return '明日まで';
  return `あと ${days} 日`;
}
