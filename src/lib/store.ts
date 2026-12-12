import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { CommentItem, LeaderboardEntry, Movie } from '../types';

export interface CloudWriteResult {
  synced: boolean;
  errorCode?: string;
}

function stripUndefined<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

export function subscribeMoviesCloud(
  onData: (movies: Movie[]) => void,
  onError?: (code: string) => void
): () => void {
  try {
    return onSnapshot(
      collection(db, 'movies'),
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as Movie)
          .filter((m) => Boolean(m && m.id && m.title))
          .sort(
            (a, b) =>
              new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
          );
        onData(list);
      },
      (err) => {
        onError?.(err.code || 'firestore-error');
      }
    );
  } catch {
    onError?.('firestore-unavailable');
    return () => {};
  }
}

export function subscribeCommentsCloud(
  onData: (comments: CommentItem[]) => void,
  onError?: (code: string) => void
): () => void {
  try {
    return onSnapshot(
      collection(db, 'comments'),
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as CommentItem)
          .filter((c) => Boolean(c && c.id && c.movieId))
          .sort((a, b) => (b.id > a.id ? 1 : -1));
        onData(list);
      },
      (err) => {
        onError?.(err.code || 'firestore-error');
      }
    );
  } catch {
    onError?.('firestore-unavailable');
    return () => {};
  }
}

export function subscribeAccountsCloud(
  onData: (accounts: LeaderboardEntry[]) => void,
  onError?: (code: string) => void
): () => void {
  try {
    return onSnapshot(
      collection(db, 'accounts'),
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as LeaderboardEntry)
          .filter((a) => Boolean(a && a.id && a.name));
        onData(list);
      },
      (err) => {
        onError?.(err.code || 'firestore-error');
      }
    );
  } catch {
    onError?.('firestore-unavailable');
    return () => {};
  }
}

export async function saveMovieCloud(movie: Movie): Promise<CloudWriteResult> {
  try {
    await setDoc(doc(db, 'movies', movie.id), stripUndefined(movie));
    return { synced: true };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : 'write-failed';
    return { synced: false, errorCode: code };
  }
}

export async function deleteMovieCloud(movieId: string): Promise<CloudWriteResult> {
  try {
    await deleteDoc(doc(db, 'movies', movieId));
    return { synced: true };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : 'delete-failed';
    return { synced: false, errorCode: code };
  }
}

export async function saveCommentCloud(comment: CommentItem): Promise<CloudWriteResult> {
  try {
    await setDoc(doc(db, 'comments', comment.id), stripUndefined(comment));
    return { synced: true };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : 'write-failed';
    return { synced: false, errorCode: code };
  }
}

export async function saveAccountCloud(account: LeaderboardEntry): Promise<CloudWriteResult> {
  try {
    await setDoc(doc(db, 'accounts', account.id), stripUndefined(account), { merge: true });
    return { synced: true };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : 'write-failed';
    return { synced: false, errorCode: code };
  }
}
