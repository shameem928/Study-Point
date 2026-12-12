import type { Timestamp } from 'firebase/firestore';

export type SchoolClassName = 'Play Group' | 'Nursery' | 'LKG' | 'UKG';
export type EnquiryStatus = 'New' | 'Contacted' | 'Admitted';
export type ContactMessageStatus = 'Unread' | 'Read';

export const SCHOOL_CLASSES: SchoolClassName[] = [
  'Play Group',
  'Nursery',
  'LKG',
  'UKG',
];

export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Contacted',
  'Admitted',
];

export const PHONE_REGEX = /^[0-9+\-\s()]{7,20}$/;

export const VALIDATION_LIMITS = {
  parentName: { min: 2, max: 100 },
  childName: { min: 2, max: 100 },
  studentName: { min: 2, max: 100 },
  age: { min: 1, max: 8 },
  phone: { min: 7, max: 20 },
  message: { min: 0, max: 1000 },
  contactMessage: { min: 5, max: 1000 },
  rollNumber: { min: 1, max: 30 },
  admissionDate: { min: 4, max: 20 },
  notes: { min: 0, max: 500 },
  teacherName: { min: 2, max: 80 },
  subject: { min: 2, max: 80 },
  roleTitle: { min: 2, max: 80 },
  experience: { min: 1, max: 40 },
  qualification: { min: 2, max: 100 },
  bio: { min: 5, max: 400 },
  avatarKey: { min: 1, max: 100 },
} as const;

export interface AdmissionEnquiry {
  id: string;
  parentName: string;
  childName: string;
  childAge: number;
  phone: string;
  classInterested: SchoolClassName;
  message: string;
  status: EnquiryStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface StudentRecord {
  id: string;
  studentName: string;
  age: number;
  className: SchoolClassName;
  parentName: string;
  phone: string;
  rollNumber: string;
  admissionDate: string;
  notes: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface TeacherProfile {
  id: string;
  name: string;
  subject: string;
  roleTitle: string;
  experience: string;
  qualification: string;
  bio: string;
  avatarKey: string;
  displayOrder: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  message: string;
  status: ContactMessageStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}
