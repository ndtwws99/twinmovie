import { CommentItem, Movie } from '../types';

export const MOVIES: Movie[] = [];

export const INITIAL_COMMENTS: CommentItem[] = [];

export const SCHEDULE_DAYS: { day: 1 | 2 | 3 | 4 | 5 | 6 | 7; short: string; label: string }[] = [
  { day: 1, short: 'T2', label: 'Thứ 2' },
  { day: 2, short: 'T3', label: 'Thứ 3' },
  { day: 3, short: 'T4', label: 'Thứ 4' },
  { day: 4, short: 'T5', label: 'Thứ 5' },
  { day: 5, short: 'T6', label: 'Thứ 6' },
  { day: 6, short: 'T7', label: 'Thứ 7' },
  { day: 7, short: 'CN', label: 'Chủ nhật' },
];
