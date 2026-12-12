/**
 * Firestore Security Rules Specification Tests ("Dirty Dozen" Payloads)
 * Designed for verification against @firebase/rules-unit-testing when running emulator suite.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: 'enquiries' | 'students' | 'teachers' | 'contactMessages' | 'admins';
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  docId?: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Enquiry Status Spoof',
    collection: 'enquiries',
    operation: 'create',
    auth: null,
    docId: 'enq_spoof_status',
    payload: {
      parentName: 'Ramesh Sharma',
      childName: 'Aarav Sharma',
      childAge: 3,
      phone: '9876543210',
      classInterested: 'Nursery',
      message: 'Looking for admission',
      status: 'Admitted',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Enquiry Shadow Field Injection',
    collection: 'enquiries',
    operation: 'create',
    auth: null,
    docId: 'enq_ghost_field',
    payload: {
      parentName: 'Ramesh Sharma',
      childName: 'Aarav Sharma',
      childAge: 3,
      phone: '9876543210',
      classInterested: 'Nursery',
      message: 'Hello',
      status: 'New',
      isVerified: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Enquiry Timestamp Forgery',
    collection: 'enquiries',
    operation: 'create',
    auth: null,
    docId: 'enq_fake_time',
    payload: {
      parentName: 'Ramesh Sharma',
      childName: 'Aarav Sharma',
      childAge: 3,
      phone: '9876543210',
      classInterested: 'Play Group',
      message: 'Hello',
      status: 'New',
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Enquiry PII Scraping by Non-Admin',
    collection: 'enquiries',
    operation: 'list',
    auth: { uid: 'random_user_1', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Contact Message Status Spoof',
    collection: 'contactMessages',
    operation: 'create',
    auth: null,
    docId: 'msg_spoof_read',
    payload: {
      name: 'Priya Verma',
      phone: '9811223344',
      message: 'Please share school timings.',
      status: 'Read',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Contact Message Oversized Payload Poisoning',
    collection: 'contactMessages',
    operation: 'create',
    auth: null,
    docId: 'msg_poison_size',
    payload: {
      name: 'Priya Verma',
      phone: '9811223344',
      message: 'A'.repeat(1200),
      status: 'Unread',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Student Record Unauthorized Read',
    collection: 'students',
    operation: 'list',
    auth: { uid: 'non_admin_2', email: 'parent@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Student Record Unauthorized Write',
    collection: 'students',
    operation: 'create',
    auth: { uid: 'non_admin_2', email: 'parent@example.com', email_verified: true },
    docId: 'stu_unauthorized',
    payload: {
      studentName: 'Ananya',
      age: 4,
      className: 'LKG',
      parentName: 'Neha',
      phone: '9876543210',
      rollNumber: 'SP-101',
      admissionDate: '2026-04-01',
      notes: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Teacher Tampering by Non-Admin',
    collection: 'teachers',
    operation: 'delete',
    auth: { uid: 'non_admin_2', email: 'parent@example.com', email_verified: true },
    docId: 'gautam',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Admin Self-Escalation',
    collection: 'admins',
    operation: 'create',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    docId: 'attacker_uid',
    payload: {
      email: 'attacker@example.com',
      role: 'admin',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Unverified Admin Email Spoof',
    collection: 'enquiries',
    operation: 'list',
    auth: { uid: 'spoof_uid', email: 'ms2861604@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Immutable createdAt Tampering by Admin',
    collection: 'enquiries',
    operation: 'update',
    auth: { uid: 'admin_uid', email: 'ms2861604@gmail.com', email_verified: true },
    docId: 'existing_enq_1',
    payload: {
      status: 'Contacted',
      createdAt: '2021-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
];
