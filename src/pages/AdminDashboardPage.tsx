import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpenCheck,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  EnquiryModal,
  StudentModal,
  TeacherModal,
} from '../components/admin/AdminModals';
import { SafeImage, StudyPointSunMark } from '../components/PlayfulIllustrations';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_TEACHERS, TEACHER_AVATAR_MAP } from '../data/schoolContent';
import {
  createStudentRecord,
  createTeacherRecord,
  deleteContactMessageRecord,
  deleteEnquiryRecord,
  deleteStudentRecord,
  deleteTeacherRecord,
  fetchContactMessagesList,
  fetchEnquiriesList,
  fetchStudentsList,
  fetchTeachersList,
  seedDefaultTeachers,
  updateContactMessageStatus,
  updateEnquiryRecord,
  updateStudentRecord,
  updateTeacherRecord,
} from '../lib/firebase';
import {
  ENQUIRY_STATUSES,
  SCHOOL_CLASSES,
  type AdmissionEnquiry,
  type ContactMessage,
  type EnquiryStatus,
  type SchoolClassName,
  type StudentRecord,
  type TeacherProfile,
} from '../types/school';
import { AdminLoginPage } from './AdminLoginPage';

type AdminTab = 'overview' | 'admissions' | 'students' | 'teachers' | 'messages';

interface DeleteTarget {
  type: 'enquiry' | 'student' | 'teacher' | 'message';
  id: string;
  label: string;
}

const STATUS_STYLE_MAP: Record<EnquiryStatus, string> = {
  New: 'bg-amber-50 text-amber-800 border-amber-200',
  Contacted: 'bg-sky-50 text-sky-800 border-sky-200',
  Admitted: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export function AdminDashboardPage() {
  const { user, authReady, isAdmin, checkingAdmin, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [enquiries, setEnquiries] = useState<AdmissionEnquiry[]>([]);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [teachers, setTeachers] = useState<TeacherProfile[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [seedingTeachers, setSeedingTeachers] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Filters
  const [enquirySearch, setEnquirySearch] = useState('');
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<string>('All');
  const [enquiryClassFilter, setEnquiryClassFilter] = useState<string>('All');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentClassFilter, setStudentClassFilter] = useState<string>('All');
  const [messageSearch, setMessageSearch] = useState('');

  // Modals
  const [editingEnquiry, setEditingEnquiry] = useState<AdmissionEnquiry | null>(null);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [studentPrefill, setStudentPrefill] = useState<
    Partial<Omit<StudentRecord, 'id'>> | undefined
  >(undefined);
  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<TeacherProfile | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadDashboardData = useCallback(async () => {
    if (!authReady || !user || !isAdmin) return;
    setLoadingData(true);
    try {
      const [enqData, stuData, teaData, msgData] = await Promise.all([
        fetchEnquiriesList(),
        fetchStudentsList(),
        fetchTeachersList(),
        fetchContactMessagesList(),
      ]);
      setEnquiries(enqData);
      setStudents(stuData);
      setTeachers(teaData);
      setMessages(msgData);
    } finally {
      setLoadingData(false);
    }
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    if (authReady && user && isAdmin) {
      void loadDashboardData();
    }
  }, [authReady, user, isAdmin, loadDashboardData]);

  const showNotice = (msg: string) => {
    setFeedbackBanner(msg);
    setTimeout(() => {
      setFeedbackBanner((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  // Filtered lists
  const filteredEnquiries = useMemo(() => {
    const q = enquirySearch.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (enquiryStatusFilter !== 'All' && item.status !== enquiryStatusFilter) {
        return false;
      }
      if (
        enquiryClassFilter !== 'All' &&
        item.classInterested !== enquiryClassFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.parentName.toLowerCase().includes(q) ||
        item.childName.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q)
      );
    });
  }, [enquiries, enquirySearch, enquiryStatusFilter, enquiryClassFilter]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return students.filter((s) => {
      if (studentClassFilter !== 'All' && s.className !== studentClassFilter) {
        return false;
      }
      if (!q) return true;
      return (
        s.studentName.toLowerCase().includes(q) ||
        s.parentName.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q)
      );
    });
  }, [students, studentSearch, studentClassFilter]);

  const filteredMessages = useMemo(() => {
    const q = messageSearch.trim().toLowerCase();
    return messages.filter((m) => {
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      );
    });
  }, [messages, messageSearch]);

  if (!authReady || checkingAdmin) {
    return (
      <div className="min-h-screen bg-sky-50 flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-slate-700 text-sm font-medium">
          <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
          <span>Loading Study Point Admin...</span>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <AdminLoginPage />;
  }

  // Stats
  const totalEnquiries = enquiries.length;
  const newEnquiriesCount = enquiries.filter((e) => e.status === 'New').length;
  const totalStudentsCount = students.length;
  const totalTeachersCount =
    teachers.length > 0 ? teachers.length : DEFAULT_TEACHERS.length;
  const unreadMessagesCount = messages.filter((m) => m.status === 'Unread').length;

  // Handlers
  const handleQuickEnquiryStatus = async (
    enquiry: AdmissionEnquiry,
    nextStatus: EnquiryStatus
  ) => {
    await updateEnquiryRecord(enquiry.id, {
      parentName: enquiry.parentName,
      childName: enquiry.childName,
      childAge: enquiry.childAge,
      phone: enquiry.phone,
      classInterested: enquiry.classInterested,
      message: enquiry.message,
      status: nextStatus,
    });
    setEnquiries((prev) =>
      prev.map((item) =>
        item.id === enquiry.id ? { ...item, status: nextStatus } : item
      )
    );
    showNotice(`Updated ${enquiry.childName}'s status to ${nextStatus}.`);
  };

  const handleSaveEnquiry = async (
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
  ) => {
    await updateEnquiryRecord(id, payload);
    await loadDashboardData();
    showNotice('Enquiry record updated.');
  };

  const handleSaveStudent = async (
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
  ) => {
    if (id) {
      await updateStudentRecord(id, payload);
      showNotice(`Updated student record for ${payload.studentName}.`);
    } else {
      await createStudentRecord(payload);
      showNotice(`Added ${payload.studentName} to students directory.`);
    }
    await loadDashboardData();
  };

  const handleSaveTeacher = async (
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
  ) => {
    if (id) {
      await updateTeacherRecord(id, payload);
      showNotice(`Updated profile for ${payload.name}.`);
    } else {
      await createTeacherRecord(payload);
      showNotice(`Added ${payload.name} to faculty.`);
    }
    await loadDashboardData();
  };

  const handleSeedDefaultTeachers = async () => {
    setSeedingTeachers(true);
    try {
      await seedDefaultTeachers();
      await loadDashboardData();
      showNotice('Loaded Gautam, Kartik, Shameem, and Shorya into Firestore.');
    } finally {
      setSeedingTeachers(false);
    }
  };

  const handleToggleMessageRead = async (msg: ContactMessage) => {
    const nextStatus = msg.status === 'Unread' ? 'Read' : 'Unread';
    await updateContactMessageStatus(msg.id, {
      name: msg.name,
      phone: msg.phone,
      message: msg.message,
      status: nextStatus,
    });
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, status: nextStatus } : m))
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'enquiry') {
        await deleteEnquiryRecord(deleteTarget.id);
      } else if (deleteTarget.type === 'student') {
        await deleteStudentRecord(deleteTarget.id);
      } else if (deleteTarget.type === 'teacher') {
        await deleteTeacherRecord(deleteTarget.id);
      } else if (deleteTarget.type === 'message') {
        await deleteContactMessageRecord(deleteTarget.id);
      }
      setDeleteTarget(null);
      await loadDashboardData();
      showNotice(`Deleted ${deleteTarget.label}.`);
    } finally {
      setDeleting(false);
    }
  };

  const handleConvertEnquiryToStudent = (enq: AdmissionEnquiry) => {
    setEditingStudent(null);
    setStudentPrefill({
      studentName: enq.childName,
      age: enq.childAge,
      className: enq.classInterested,
      parentName: enq.parentName,
      phone: enq.phone,
      rollNumber: `SP-${new Date().getFullYear()}-${String(students.length + 1).padStart(3, '0')}`,
      admissionDate: new Date().toISOString().slice(0, 10),
      notes: enq.message || '',
    });
    setStudentModalOpen(true);
  };

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'admissions',
      label: 'Admission Enquiries',
      icon: ClipboardList,
      badge: newEnquiriesCount,
    },
    { id: 'students', label: 'Students', icon: GraduationCap },
    { id: 'teachers', label: 'Teachers', icon: Users },
    {
      id: 'messages',
      label: 'Contact Messages',
      icon: MessageSquare,
      badge: unreadMessagesCount,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-sky-100 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-16 px-5 border-b border-sky-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <StudyPointSunMark className="w-8 h-8" />
              <div>
                <p className="font-display font-bold text-slate-900 text-base leading-none">
                  Study Point
                </p>
                <p className="text-[11px] font-medium text-sky-700 mt-0.5">
                  Admin Console
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1" aria-label="Admin Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-sky-50 text-sky-800 border border-sky-200'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? 'text-sky-600' : 'text-slate-400'
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="text-xs font-mono font-semibold text-amber-700 tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-sky-100 space-y-2">
          <Link
            to="/"
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 transition-colors"
          >
            <span>View Public Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-red-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-sky-100 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold text-slate-900">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void loadDashboardData()}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-sky-50 text-xs font-semibold text-slate-700 transition-colors"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <span className="hidden md:inline text-xs text-slate-500 truncate max-w-[200px]">
              {user.email}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {feedbackBanner && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedbackBanner}</span>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-sky-200 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-slate-500">
                      Total Admission Enquiries
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                      <ClipboardList className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-slate-900 tabular-nums">
                    {totalEnquiries}
                  </p>
                </div>

                <div className="bg-white border border-amber-200 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-slate-500">
                      New Enquiries
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <BookOpenCheck className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-slate-900 tabular-nums">
                    {newEnquiriesCount}
                  </p>
                </div>

                <div className="bg-white border border-sky-200 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-slate-500">
                      Total Students
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-slate-900 tabular-nums">
                    {totalStudentsCount}
                  </p>
                </div>

                <div className="bg-white border border-amber-200 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-slate-500">
                      Total Teachers
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-slate-900 tabular-nums">
                    {totalTeachersCount}
                  </p>
                </div>
              </div>

              {/* Recent Enquiries + Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-900">
                      Recent Admission Enquiries
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('admissions')}
                      className="text-xs font-semibold text-sky-700 hover:underline"
                    >
                      Manage All
                    </button>
                  </div>
                  {enquiries.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-500">
                      No admission enquiries yet. Enquiries submitted on the
                      public website will appear here immediately.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-200">
                            <th className="py-3 px-4">Child</th>
                            <th className="py-3 px-4">Parent</th>
                            <th className="py-3 px-4">Class</th>
                            <th className="py-3 px-4">Phone</th>
                            <th className="py-3 px-4">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {enquiries.slice(0, 5).map((enq) => (
                            <tr key={enq.id} className="hover:bg-sky-50/40">
                              <td className="py-3 px-4 font-semibold text-slate-900">
                                {enq.childName}
                              </td>
                              <td className="py-3 px-4 text-slate-700">
                                {enq.parentName}
                              </td>
                              <td className="py-3 px-4 text-slate-600">
                                {enq.classInterested}
                              </td>
                              <td className="py-3 px-4 text-slate-600 tabular-nums">
                                {enq.phone}
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`inline-block px-2.5 py-0.5 rounded-md border text-xs font-semibold ${
                                    STATUS_STYLE_MAP[enq.status]
                                  }`}
                                >
                                  {enq.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <h2 className="text-base font-bold text-slate-900">
                    Quick Actions
                  </h2>
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingStudent(null);
                        setStudentPrefill(undefined);
                        setStudentModalOpen(true);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Add New Student</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTeacher(null);
                        setTeacherModalOpen(true);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-900 text-sm font-semibold transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Teacher</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('messages')}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 hover:bg-sky-50 text-slate-800 text-sm font-semibold transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        <Mail className="w-4 h-4 text-sky-600" />
                        <span>View Contact Messages</span>
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-500">
                        {messages.length}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ADMISSION MANAGEMENT TAB */}
          {activeTab === 'admissions' && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={enquirySearch}
                    onChange={(e) => setEnquirySearch(e.target.value)}
                    placeholder="Search parent, child, or phone..."
                    className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    aria-label="Filter by status"
                    value={enquiryStatusFilter}
                    onChange={(e) => setEnquiryStatusFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="All">All Statuses</option>
                    {ENQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Filter by class"
                    value={enquiryClassFilter}
                    onChange={(e) => setEnquiryClassFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="All">All Classes</option>
                    {SCHOOL_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredEnquiries.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  No matching admission enquiries found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-200">
                        <th className="py-3 px-4">Parent Name</th>
                        <th className="py-3 px-4">Child Name</th>
                        <th className="py-3 px-4">Age</th>
                        <th className="py-3 px-4">Phone</th>
                        <th className="py-3 px-4">Class</th>
                        <th className="py-3 px-4">Message</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredEnquiries.map((enq) => (
                        <tr key={enq.id} className="hover:bg-sky-50/30 align-top">
                          <td className="py-3.5 px-4 font-semibold text-slate-900">
                            {enq.parentName}
                          </td>
                          <td className="py-3.5 px-4 text-slate-800">
                            {enq.childName}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 tabular-nums">
                            {enq.childAge} yrs
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 tabular-nums whitespace-nowrap">
                            {enq.phone}
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                            {enq.classInterested}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 max-w-[220px]">
                            <p className="line-clamp-2 text-xs">
                              {enq.message || '—'}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              aria-label={`Status for ${enq.childName}`}
                              value={enq.status}
                              onChange={(e) =>
                                void handleQuickEnquiryStatus(
                                  enq,
                                  e.target.value as EnquiryStatus
                                )
                              }
                              className={`px-2.5 py-1 rounded-lg border text-xs font-semibold ${
                                STATUS_STYLE_MAP[enq.status]
                              }`}
                            >
                              {ENQUIRY_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                title="Convert to Student"
                                onClick={() => handleConvertEnquiryToStudent(enq)}
                                className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50"
                              >
                                <UserPlus className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                title="Edit Enquiry"
                                onClick={() => setEditingEnquiry(enq)}
                                className="p-1.5 rounded-lg text-sky-700 hover:bg-sky-50"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                title="Delete Enquiry"
                                onClick={() =>
                                  setDeleteTarget({
                                    type: 'enquiry',
                                    id: enq.id,
                                    label: `enquiry for ${enq.childName}`,
                                  })
                                }
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* STUDENT MANAGEMENT TAB */}
          {activeTab === 'students' && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3 flex-1">
                  <div className="relative flex-1 min-w-[220px] max-w-sm">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      placeholder="Search student, parent, roll no..."
                      className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                  <select
                    aria-label="Filter students by class"
                    value={studentClassFilter}
                    onChange={(e) => setStudentClassFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="All">All Classes</option>
                    {SCHOOL_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setEditingStudent(null);
                    setStudentPrefill(undefined);
                    setStudentModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Student</span>
                </button>
              </div>

              {filteredStudents.length === 0 ? (
                <div className="p-10 text-center space-y-3">
                  <p className="text-sm text-slate-500">
                    No student records match your current filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingStudent(null);
                      setStudentPrefill(undefined);
                      setStudentModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 text-slate-900 text-xs font-semibold hover:bg-amber-500"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add First Student</span>
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-200">
                        <th className="py-3 px-4">Roll No.</th>
                        <th className="py-3 px-4">Student Name</th>
                        <th className="py-3 px-4">Age</th>
                        <th className="py-3 px-4">Class</th>
                        <th className="py-3 px-4">Parent Name</th>
                        <th className="py-3 px-4">Phone</th>
                        <th className="py-3 px-4">Admission Date</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredStudents.map((stu) => (
                        <tr key={stu.id} className="hover:bg-sky-50/30">
                          <td className="py-3.5 px-4 font-mono text-xs text-slate-700">
                            {stu.rollNumber}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-900">
                            {stu.studentName}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 tabular-nums">
                            {stu.age} yrs
                          </td>
                          <td className="py-3.5 px-4 text-slate-700">
                            {stu.className}
                          </td>
                          <td className="py-3.5 px-4 text-slate-700">
                            {stu.parentName}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 tabular-nums">
                            {stu.phone}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 tabular-nums">
                            {stu.admissionDate}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                title="Edit Student"
                                onClick={() => {
                                  setEditingStudent(stu);
                                  setStudentPrefill(undefined);
                                  setStudentModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg text-sky-700 hover:bg-sky-50"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                title="Delete Student"
                                onClick={() =>
                                  setDeleteTarget({
                                    type: 'student',
                                    id: stu.id,
                                    label: `student ${stu.studentName}`,
                                  })
                                }
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TEACHER MANAGEMENT TAB */}
          {activeTab === 'teachers' && (
            <div className="space-y-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Faculty Directory
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Changes made here appear live in the Our Teachers section on
                    the Study Point website.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {teachers.length === 0 && (
                    <button
                      type="button"
                      onClick={() => void handleSeedDefaultTeachers()}
                      disabled={seedingTeachers}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-900 text-sm font-semibold transition-colors disabled:opacity-60"
                    >
                      {seedingTeachers && (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      )}
                      <span>Load Default 4 Teachers</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTeacher(null);
                      setTeacherModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Teacher</span>
                  </button>
                </div>
              </div>

              {teachers.length === 0 && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  The Firestore <strong>teachers</strong> collection is
                  currently empty — the public website is showing the 4 default
                  faculty cards below. Click{' '}
                  <strong>Load Default 4 Teachers</strong> above to save Gautam,
                  Kartik, Shameem, and Shorya into Firestore so you can edit or
                  delete them.
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {(teachers.length > 0 ? teachers : DEFAULT_TEACHERS).map(
                  (teacher) => {
                    const isSeededInDb = teachers.length > 0;
                    const avatarSrc =
                      TEACHER_AVATAR_MAP[teacher.avatarKey] ||
                      TEACHER_AVATAR_MAP[teacher.name.toLowerCase()] ||
                      '';

                    return (
                      <div
                        key={teacher.id}
                        className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col"
                      >
                        <div className="aspect-square bg-sky-50 overflow-hidden">
                          <SafeImage
                            src={avatarSrc}
                            alt={teacher.name}
                            fallbackTitle={`${teacher.name} – ${teacher.subject}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                          <div>
                            <p className="text-xs font-medium text-sky-700">
                              <span>{teacher.subject}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{teacher.experience}</span>
                            </p>
                            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                              {teacher.name}
                            </h3>
                            <p className="text-xs text-slate-500">
                              {teacher.qualification}
                            </p>
                            <p className="text-xs text-slate-600 mt-2 line-clamp-3">
                              {teacher.bio}
                            </p>
                          </div>

                          {isSeededInDb && (
                            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingTeacher(teacher as TeacherProfile);
                                  setTeacherModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-sky-700 hover:bg-sky-50"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteTarget({
                                    type: 'teacher',
                                    id: teacher.id,
                                    label: `teacher ${teacher.name}`,
                                  })
                                }
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          )}

          {/* CONTACT MESSAGES TAB */}
          {activeTab === 'messages' && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between gap-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={messageSearch}
                    onChange={(e) => setMessageSearch(e.target.value)}
                    placeholder="Search sender, phone, or message..."
                    className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <span className="text-xs font-medium text-slate-500 tabular-nums">
                  {filteredMessages.length} message
                  {filteredMessages.length === 1 ? '' : 's'}
                </span>
              </div>

              {filteredMessages.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  No contact messages yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-200">
                        <th className="py-3 px-4">Sender Name</th>
                        <th className="py-3 px-4">Phone Number</th>
                        <th className="py-3 px-4">Message</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredMessages.map((msg) => (
                        <tr key={msg.id} className="hover:bg-sky-50/30 align-top">
                          <td className="py-3.5 px-4 font-semibold text-slate-900">
                            {msg.name}
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 tabular-nums whitespace-nowrap">
                            {msg.phone}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 max-w-md">
                            {msg.message}
                          </td>
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              onClick={() => void handleToggleMessageRead(msg)}
                              className={`px-2.5 py-1 rounded-lg border text-xs font-semibold ${
                                msg.status === 'Unread'
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-slate-50 text-slate-600 border-slate-200'
                              }`}
                            >
                              {msg.status}
                            </button>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              title="Delete Message"
                              onClick={() =>
                                setDeleteTarget({
                                  type: 'message',
                                  id: msg.id,
                                  label: `message from ${msg.name}`,
                                })
                              }
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {editingEnquiry && (
        <EnquiryModal
          enquiry={editingEnquiry}
          onClose={() => setEditingEnquiry(null)}
          onSave={handleSaveEnquiry}
        />
      )}

      {studentModalOpen && (
        <StudentModal
          student={editingStudent}
          initialPrefill={studentPrefill}
          onClose={() => {
            setStudentModalOpen(false);
            setEditingStudent(null);
            setStudentPrefill(undefined);
          }}
          onSave={handleSaveStudent}
        />
      )}

      {teacherModalOpen && (
        <TeacherModal
          teacher={editingTeacher}
          onClose={() => {
            setTeacherModalOpen(false);
            setEditingTeacher(null);
          }}
          onSave={handleSaveTeacher}
        />
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-red-200 rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Confirm Delete</h3>
            <p className="text-sm text-slate-600">
              Are you sure you want to permanently delete{' '}
              <span className="font-semibold text-slate-900">
                {deleteTarget.label}
              </span>
              ?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
