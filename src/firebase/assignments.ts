import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  orderBy,
  limit,
  startAfter,
  DocumentSnapshot,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { Assignment, AssignmentInput } from '../types';

const COLLECTION = 'assignments';
const PAGE_SIZE = 20;

function toAssignment(id: string, data: Record<string, unknown>): Assignment {
  return {
    id,
    title: data.title as string,
    subject: data.subject as string,
    dueDate: (data.dueDate as Timestamp).toDate(),
    description: data.description as string | undefined,
    status: data.status as Assignment['status'],
    createdAt: (data.createdAt as Timestamp).toDate(),
  };
}

/** 課題一覧を取得（締切日昇順・ページネーション対応） */
export async function fetchAssignments(
  cursor?: DocumentSnapshot
): Promise<{ assignments: Assignment[]; lastDoc: DocumentSnapshot | null }> {
  const ref = collection(db, COLLECTION);
  const constraints = cursor
    ? [orderBy('dueDate', 'asc'), startAfter(cursor), limit(PAGE_SIZE)]
    : [orderBy('dueDate', 'asc'), limit(PAGE_SIZE)];

  const q = query(ref, ...constraints);
  const snapshot = await getDocs(q);

  const assignments = snapshot.docs.map((d) =>
    toAssignment(d.id, d.data() as Record<string, unknown>)
  );
  const lastDoc = snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;

  return { assignments, lastDoc };
}

/** 課題1件取得 */
export async function fetchAssignment(id: string): Promise<Assignment | null> {
  const ref = doc(db, COLLECTION, id);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) return null;
  return toAssignment(snapshot.id, snapshot.data() as Record<string, unknown>);
}

/** 課題追加 */
export async function addAssignment(input: AssignmentInput): Promise<string> {
  const ref = collection(db, COLLECTION);
  const docRef = await addDoc(ref, {
    ...input,
    dueDate: Timestamp.fromDate(input.dueDate),
    createdAt: Timestamp.fromDate(new Date()),
  });
  return docRef.id;
}

/** 課題更新 */
export async function updateAssignment(
  id: string,
  input: Partial<AssignmentInput>
): Promise<void> {
  const ref = doc(db, COLLECTION, id);
  const data: Record<string, unknown> = { ...input };
  if (input.dueDate) {
    data.dueDate = Timestamp.fromDate(input.dueDate);
  }
  await updateDoc(ref, data);
}

/** 課題削除 */
export async function deleteAssignment(id: string): Promise<void> {
  const ref = doc(db, COLLECTION, id);
  await deleteDoc(ref);
}
