import React, { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import {
  ENQUIRY_STATUSES,
  PHONE_REGEX,
  SCHOOL_CLASSES,
  VALIDATION_LIMITS,
  type AdmissionEnquiry,
  type EnquiryStatus,
  type SchoolClassName,
  type StudentRecord,
  type TeacherProfile,
} from '../../types/school';
import { validateEnquiryInput } from '../../lib/firebase';

export function EnquiryModal({
  enquiry,
  onClose,
  onSave,
}: {
  enquiry: AdmissionEnquiry;
  onClose: () => void;
  onSave: (
    id: string,
    payload: {
      parentName: string;
      childName: string;
      childAge: number;
      phone: string;
      classInterested: SchoolClassName;
      message: string;
      status: EnquiryStatus;
    }
  ) => Promise<void>;
}) {
  const [parentName, setParentName] = useState(enquiry.parentName);
  const [childName, setChildName] = useState(enquiry.childName);
  const [childAge, setChildAge] = useState(String(enquiry.childAge));
  const [phone, setPhone] = useState(enquiry.phone);
  const [classInterested, setClassInterested] = useState<SchoolClassName>(
    enquiry.classInterested
  );
  const [status, setStatus] = useState<EnquiryStatus>(enquiry.status);
  const [message, setMessage] = useState(enquiry.message);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ageNum = Number(childAge);
    const errMsg = validateEnquiryInput({
      parentName,
      childName,
      childAge: ageNum,
      phone,
      classInterested,
      message,
    });
    if (errMsg) {
      setError(errMsg);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(enquiry.id, {
        parentName,
        childName,
        childAge: ageNum,
        phone,
        classInterested,
        message,
        status,
      });
      onClose();
    } catch {
      setError('Failed to save enquiry changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-sky-200 rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            Edit Admission Enquiry
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Parent Name
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Child Name
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Child Age
              </label>
              <input
                type="number"
                required
                min={1}
                max={8}
                step={0.5}
                value={childAge}
                onChange={(e) => setChildAge(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Phone
              </label>
              <input
                type="tel"
                required
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Class
              </label>
              <select
                value={classInterested}
                onChange={(e) =>
                  setClassInterested(e.target.value as SchoolClassName)
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              >
                {SCHOOL_CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as EnquiryStatus)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            >
              {ENQUIRY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Message
            </label>
            <textarea
              rows={3}
              maxLength={1000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function StudentModal({
  student,
  initialPrefill,
  onClose,
  onSave,
}: {
  student: StudentRecord | null;
  initialPrefill?: Partial<Omit<StudentRecord, 'id'>>;
  onClose: () => void;
  onSave: (
    payload: {
      studentName: string;
      age: number;
      className: SchoolClassName;
      parentName: string;
      phone: string;
      rollNumber: string;
      admissionDate: string;
      notes: string;
    },
    id?: string
  ) => Promise<void>;
}) {
  const [studentName, setStudentName] = useState(
    student?.studentName ?? initialPrefill?.studentName ?? ''
  );
  const [age, setAge] = useState(
    String(student?.age ?? initialPrefill?.age ?? '3')
  );
  const [className, setClassName] = useState<SchoolClassName>(
    student?.className ?? initialPrefill?.className ?? 'Nursery'
  );
  const [parentName, setParentName] = useState(
    student?.parentName ?? initialPrefill?.parentName ?? ''
  );
  const [phone, setPhone] = useState(
    student?.phone ?? initialPrefill?.phone ?? ''
  );
  const [rollNumber, setRollNumber] = useState(
    student?.rollNumber ?? initialPrefill?.rollNumber ?? ''
  );
  const [admissionDate, setAdmissionDate] = useState(
    student?.admissionDate ??
      initialPrefill?.admissionDate ??
      new Date().toISOString().slice(0, 10)
  );
  const [notes, setNotes] = useState(student?.notes ?? initialPrefill?.notes ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ageNum = Number(age);
    if (studentName.trim().length < VALIDATION_LIMITS.studentName.min) {
      setError('Student name must be at least 2 characters.');
      return;
    }
    if (parentName.trim().length < VALIDATION_LIMITS.parentName.min) {
      setError('Parent name must be at least 2 characters.');
      return;
    }
    if (!Number.isFinite(ageNum) || ageNum < 1 || ageNum > 8) {
      setError('Age must be between 1 and 8 years.');
      return;
    }
    if (!PHONE_REGEX.test(phone.trim())) {
      setError('Enter a valid phone number (7–20 digits/symbols).');
      return;
    }
    if (rollNumber.trim().length < 1) {
      setError('Roll number is required.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave(
        {
          studentName,
          age: ageNum,
          className,
          parentName,
          phone,
          rollNumber,
          admissionDate,
          notes,
        },
        student?.id
      );
      onClose();
    } catch {
      setError('Could not save student record.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-sky-200 rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            {student ? 'Edit Student Record' : 'Add New Student'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Student Name
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Parent Name
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Roll Number
              </label>
              <input
                type="text"
                required
                maxLength={30}
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                placeholder="SP-2026-01"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Age (Years)
              </label>
              <input
                type="number"
                required
                min={1}
                max={8}
                step={0.5}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Class
              </label>
              <select
                value={className}
                onChange={(e) => setClassName(e.target.value as SchoolClassName)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              >
                {SCHOOL_CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Parent Phone
              </label>
              <input
                type="tel"
                required
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Admission Date
              </label>
              <input
                type="date"
                required
                value={admissionDate}
                onChange={(e) => setAdmissionDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Notes
            </label>
            <textarea
              rows={2}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Medical notes, bus route, or preferences"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{student ? 'Save Student' : 'Add Student'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function TeacherModal({
  teacher,
  onClose,
  onSave,
}: {
  teacher: TeacherProfile | null;
  onClose: () => void;
  onSave: (
    payload: {
      name: string;
      subject: string;
      roleTitle: string;
      experience: string;
      qualification: string;
      bio: string;
      avatarKey: string;
      displayOrder: number;
    },
    id?: string
  ) => Promise<void>;
}) {
  const [name, setName] = useState(teacher?.name ?? '');
  const [subject, setSubject] = useState(teacher?.subject ?? '');
  const [roleTitle, setRoleTitle] = useState(teacher?.roleTitle ?? '');
  const [experience, setExperience] = useState(teacher?.experience ?? '3+ Years');
  const [qualification, setQualification] = useState(
    teacher?.qualification ?? 'B.Ed / ECCE'
  );
  const [bio, setBio] = useState(teacher?.bio ?? '');
  const [avatarKey, setAvatarKey] = useState(teacher?.avatarKey ?? 'default');
  const [displayOrder, setDisplayOrder] = useState(
    String(teacher?.displayOrder ?? 5)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Teacher name must be at least 2 characters.');
      return;
    }
    if (subject.trim().length < 2) {
      setError('Subject must be at least 2 characters.');
      return;
    }
    if (bio.trim().length < 5) {
      setError('Bio must be at least 5 characters.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave(
        {
          name,
          subject,
          roleTitle: roleTitle.trim() || `${subject.trim()} Teacher`,
          experience,
          qualification,
          bio,
          avatarKey,
          displayOrder: Number(displayOrder) || 5,
        },
        teacher?.id
      );
      onClose();
    } catch {
      setError('Could not save teacher profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-sky-200 rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            {teacher ? 'Edit Teacher Profile' : 'Add Teacher Profile'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Teacher Name
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Subject
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. English"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Role Title
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="e.g. English Teacher"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Experience
              </label>
              <input
                type="text"
                required
                maxLength={40}
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Qualification
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Portrait Preset
              </label>
              <select
                value={avatarKey}
                onChange={(e) => setAvatarKey(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              >
                <option value="gautam">Gautam</option>
                <option value="kartik">Kartik</option>
                <option value="shameem">Shameem</option>
                <option value="shorya">Shorya</option>
                <option value="default">School Avatar</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Short Bio
              </label>
              <textarea
                rows={3}
                required
                maxLength={400}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{teacher ? 'Save Teacher' : 'Add Teacher'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
