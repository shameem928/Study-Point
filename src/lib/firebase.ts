import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { DEFAULT_TEACHERS } from '../data/schoolContent';
import type {
  AdmissionEnquiry,
  ContactMessage,
  ContactMessageStatus,
  EnquiryStatus,
  SchoolClassName,
  StudentRecord,
  TeacherProfile,
} from '../types/school';
import { PHONE_REGEX, VALIDATION_LIMITS } from '../types/school';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const ADMIN_BOOTSTRAP_EMAIL = 'ms2861604@gmail.com';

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
  path: string | null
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

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function checkIsUserAdmin(uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  if (email && email.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL && emailVerified) {
    return true;
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', uid));
    return adminSnap.exists();
  } catch (error) {
    console.warn('Admin role check failed:', error);
    return false;
  }
}

// ---------- Validation & Sanitization Helpers ----------
function clampString(value: string, max: number): string {
  return value.trim().slice(0, max);
}

export function validateEnquiryInput(input: {
  parentName: string;
  childName: string;
  childAge: number;
  phone: string;
  classInterested: SchoolClassName;
  message: string;
}): string | null {
  const parentName = input.parentName.trim();
  const childName = input.childName.trim();
  const phone = input.phone.trim();
  const message = input.message.trim();

  if (parentName.length < VALIDATION_LIMITS.parentName.min || parentName.length > VALIDATION_LIMITS.parentName.max) {
    return 'Parent name must be between 2 and 100 characters.';
  }
  if (childName.length < VALIDATION_LIMITS.childName.min || childName.length > VALIDATION_LIMITS.childName.max) {
    return 'Child name must be between 2 and 100 characters.';
  }
  if (!Number.isFinite(input.childAge) || input.childAge < VALIDATION_LIMITS.age.min || input.childAge > VALIDATION_LIMITS.age.max) {
    return 'Child age must be between 1 and 8 years.';
  }
  if (!PHONE_REGEX.test(phone)) {
    return 'Please enter a valid 7 to 20 character phone number.';
  }
  if (message.length > VALIDATION_LIMITS.message.max) {
    return 'Message cannot exceed 1000 characters.';
  }
  return null;
}

export function validateContactInput(input: {
  name: string;
  phone: string;
  message: string;
}): string | null {
  const name = input.name.trim();
  const phone = input.phone.trim();
  const message = input.message.trim();

  if (name.length < VALIDATION_LIMITS.parentName.min || name.length > VALIDATION_LIMITS.parentName.max) {
    return 'Name must be between 2 and 100 characters.';
  }
  if (!PHONE_REGEX.test(phone)) {
    return 'Please enter a valid phone number.';
  }
  if (message.length < VALIDATION_LIMITS.contactMessage.min || message.length > VALIDATION_LIMITS.contactMessage.max) {
    return 'Message must be between 5 and 1000 characters.';
  }
  return null;
}

// ---------- Public Submissions ----------
export async function submitAdmissionEnquiry(input: {
  parentName: string;
  childName: string;
  childAge: number;
  phone: string;
  classInterested: SchoolClassName;
  message: string;
}): Promise<string> {
  const path = 'enquiries';
  try {
    const docRef = await addDoc(collection(db, path), {
      parentName: clampString(input.parentName, VALIDATION_LIMITS.parentName.max),
      childName: clampString(input.childName, VALIDATION_LIMITS.childName.max),
      childAge: Number(input.childAge),
      phone: clampString(input.phone, VALIDATION_LIMITS.phone.max),
      classInterested: input.classInterested,
      message: clampString(input.message, VALIDATION_LIMITS.message.max),
      status: 'New' as EnquiryStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitContactMessage(input: {
  name: string;
  phone: string;
  message: string;
}): Promise<string> {
  const path = 'contactMessages';
  try {
    const docRef = await addDoc(collection(db, path), {
      name: clampString(input.name, VALIDATION_LIMITS.parentName.max),
      phone: clampString(input.phone, VALIDATION_LIMITS.phone.max),
      message: clampString(input.message, VALIDATION_LIMITS.contactMessage.max),
      status: 'Unread' as ContactMessageStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---------- Public Teachers Read ----------
export async function fetchTeachersList(): Promise<TeacherProfile[]> {
  const path = 'teachers';
  try {
    const q = query(collection(db, path), orderBy('displayOrder', 'asc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<TeacherProfile, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---------- Admin Enquiries CRUD ----------
export async function fetchEnquiriesList(): Promise<AdmissionEnquiry[]> {
  const path = 'enquiries';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AdmissionEnquiry, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateEnquiryRecord(
  id: string,
  updates: {
    parentName: string;
    childName: string;
    childAge: number;
    phone: string;
    classInterested: SchoolClassName;
    message: string;
    status: EnquiryStatus;
  }
): Promise<void> {
  const path = `enquiries/${id}`;
  try {
    await updateDoc(doc(db, 'enquiries', id), {
      parentName: clampString(updates.parentName, VALIDATION_LIMITS.parentName.max),
      childName: clampString(updates.childName, VALIDATION_LIMITS.childName.max),
      childAge: Number(updates.childAge),
      phone: clampString(updates.phone, VALIDATION_LIMITS.phone.max),
      classInterested: updates.classInterested,
      message: clampString(updates.message, VALIDATION_LIMITS.message.max),
      status: updates.status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEnquiryRecord(id: string): Promise<void> {
  const path = `enquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'enquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------- Admin Students CRUD ----------
export async function fetchStudentsList(): Promise<StudentRecord[]> {
  const path = 'students';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<StudentRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createStudentRecord(input: {
  studentName: string;
  age: number;
  className: SchoolClassName;
  parentName: string;
  phone: string;
  rollNumber: string;
  admissionDate: string;
  notes: string;
}): Promise<string> {
  const path = 'students';
  try {
    const ref = await addDoc(collection(db, path), {
      studentName: clampString(input.studentName, VALIDATION_LIMITS.studentName.max),
      age: Number(input.age),
      className: input.className,
      parentName: clampString(input.parentName, VALIDATION_LIMITS.parentName.max),
      phone: clampString(input.phone, VALIDATION_LIMITS.phone.max),
      rollNumber: clampString(input.rollNumber, VALIDATION_LIMITS.rollNumber.max),
      admissionDate: clampString(input.admissionDate, VALIDATION_LIMITS.admissionDate.max),
      notes: clampString(input.notes, VALIDATION_LIMITS.notes.max),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateStudentRecord(
  id: string,
  input: {
    studentName: string;
    age: number;
    className: SchoolClassName;
    parentName: string;
    phone: string;
    rollNumber: string;
    admissionDate: string;
    notes: string;
  }
): Promise<void> {
  const path = `students/${id}`;
  try {
    await updateDoc(doc(db, 'students', id), {
      studentName: clampString(input.studentName, VALIDATION_LIMITS.studentName.max),
      age: Number(input.age),
      className: input.className,
      parentName: clampString(input.parentName, VALIDATION_LIMITS.parentName.max),
      phone: clampString(input.phone, VALIDATION_LIMITS.phone.max),
      rollNumber: clampString(input.rollNumber, VALIDATION_LIMITS.rollNumber.max),
      admissionDate: clampString(input.admissionDate, VALIDATION_LIMITS.admissionDate.max),
      notes: clampString(input.notes, VALIDATION_LIMITS.notes.max),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudentRecord(id: string): Promise<void> {
  const path = `students/${id}`;
  try {
    await deleteDoc(doc(db, 'students', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------- Admin Teachers CRUD ----------
export async function createTeacherRecord(input: {
  name: string;
  subject: string;
  roleTitle: string;
  experience: string;
  qualification: string;
  bio: string;
  avatarKey: string;
  displayOrder: number;
}): Promise<string> {
  const path = 'teachers';
  try {
    const ref = await addDoc(collection(db, path), {
      name: clampString(input.name, VALIDATION_LIMITS.teacherName.max),
      subject: clampString(input.subject, VALIDATION_LIMITS.subject.max),
      roleTitle: clampString(input.roleTitle, VALIDATION_LIMITS.roleTitle.max),
      experience: clampString(input.experience, VALIDATION_LIMITS.experience.max),
      qualification: clampString(input.qualification, VALIDATION_LIMITS.qualification.max),
      bio: clampString(input.bio, VALIDATION_LIMITS.bio.max),
      avatarKey: clampString(input.avatarKey || 'default', VALIDATION_LIMITS.avatarKey.max),
      displayOrder: Math.min(100, Math.max(0, Number(input.displayOrder) || 10)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTeacherRecord(
  id: string,
  input: {
    name: string;
    subject: string;
    roleTitle: string;
    experience: string;
    qualification: string;
    bio: string;
    avatarKey: string;
    displayOrder: number;
  }
): Promise<void> {
  const path = `teachers/${id}`;
  try {
    await updateDoc(doc(db, 'teachers', id), {
      name: clampString(input.name, VALIDATION_LIMITS.teacherName.max),
      subject: clampString(input.subject, VALIDATION_LIMITS.subject.max),
      roleTitle: clampString(input.roleTitle, VALIDATION_LIMITS.roleTitle.max),
      experience: clampString(input.experience, VALIDATION_LIMITS.experience.max),
      qualification: clampString(input.qualification, VALIDATION_LIMITS.qualification.max),
      bio: clampString(input.bio, VALIDATION_LIMITS.bio.max),
      avatarKey: clampString(input.avatarKey || 'default', VALIDATION_LIMITS.avatarKey.max),
      displayOrder: Math.min(100, Math.max(0, Number(input.displayOrder) || 10)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTeacherRecord(id: string): Promise<void> {
  const path = `teachers/${id}`;
  try {
    await deleteDoc(doc(db, 'teachers', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDefaultTeachers(): Promise<void> {
  const path = 'teachers';
  try {
    for (const teacher of DEFAULT_TEACHERS) {
      await setDoc(doc(db, 'teachers', teacher.id), {
        name: teacher.name,
        subject: teacher.subject,
        roleTitle: teacher.roleTitle,
        experience: teacher.experience,
        qualification: teacher.qualification,
        bio: teacher.bio,
        avatarKey: teacher.avatarKey,
        displayOrder: teacher.displayOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------- Admin Contact Messages CRUD ----------
export async function fetchContactMessagesList(): Promise<ContactMessage[]> {
  const path = 'contactMessages';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ContactMessage, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateContactMessageStatus(
  id: string,
  msg: { name: string; phone: string; message: string; status: ContactMessageStatus }
): Promise<void> {
  const path = `contactMessages/${id}`;
  try {
    await updateDoc(doc(db, 'contactMessages', id), {
      name: msg.name,
      phone: msg.phone,
      message: msg.message,
      status: msg.status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactMessageRecord(id: string): Promise<void> {
  const path = `contactMessages/${id}`;
  try {
    await deleteDoc(doc(db, 'contactMessages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
