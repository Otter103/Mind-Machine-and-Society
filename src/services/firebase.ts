import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { Book } from '../types/book';
import { sanitizeBookStyles, validateBookJson } from '../utils/bookValidation';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

function getBookDocPath(userId: string, bookId: string): string {
  return `users/${userId}/books/${bookId}`;
}

export async function loadBookFromFirestore(userId: string, bookId: string): Promise<Book | null> {
  const path = getBookDocPath(userId, bookId);
  try {
    const ref = doc(db, 'users', userId, 'books', bookId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const raw = snap.data();
    const validation = validateBookJson({ ...raw, id: bookId });
    return validation.ok && validation.book ? validation.book : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveBookToFirestore(
  userId: string,
  book: Book,
  hasExistingDoc: boolean,
): Promise<void> {
  const safeBookId = /^[a-zA-Z0-9_-]{1,128}$/.test(book.id) ? book.id : 'mind-machine-society-main';
  const path = getBookDocPath(userId, safeBookId);
  const ref = doc(db, 'users', userId, 'books', safeBookId);

  const sanitizedStyles = sanitizeBookStyles(book.styles);
  const baseFields = {
    schemaVersion: Math.min(100, Math.max(1, book.schemaVersion || 1)),
    title: (book.title || 'Mind, Machine & Society').trim().slice(0, 200),
    subtitle: (book.subtitle || '').trim().slice(0, 300),
    pageSize: book.pageSize === 'B5' ? 'B5' : 'A4',
    insideMarginMm: Math.min(45, Math.max(5, Number(book.insideMarginMm) || 20)),
    outsideMarginMm: Math.min(45, Math.max(5, Number(book.outsideMarginMm) || 15)),
    styles: sanitizedStyles,
    units: book.units.slice(0, 20),
    backMatter: book.backMatter.slice(0, 10),
    blueprints: (book.blueprints ?? []).slice(0, 30),
    updatedAt: serverTimestamp(),
  };

  try {
    if (hasExistingDoc) {
      await updateDoc(ref, baseFields);
    } else {
      await setDoc(ref, {
        ownerId: userId,
        ...baseFields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      hasExistingDoc ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}
