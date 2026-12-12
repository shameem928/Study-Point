import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Check,
  HeartHandshake,
  MapPin,
  Phone,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { AdmissionForm } from '../components/AdmissionForm';
import { ContactSection } from '../components/ContactSection';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import {
  ActivityCartoonIllustration,
  ClassCartoonIllustration,
  SafeImage,
} from '../components/PlayfulIllustrations';
import {
  ACTIVITIES_FEATURE_IMAGE,
  DEFAULT_TEACHERS,
  HERO_CLASSROOM_IMAGE,
  SCHOOL_ACTIVITIES,
  SCHOOL_INFO,
  SCHOOL_PROGRAMS,
  TEACHER_AVATAR_MAP,
} from '../data/schoolContent';
import { fetchTeachersList } from '../lib/firebase';
import type { SchoolClassName, TeacherProfile } from '../types/school';

const CLASS_ACCENT_STYLES: Record<
  'sky' | 'amber' | 'orange' | 'teal',
  { border: string; action: string; dot: string }
> = {
  sky: {
    border: 'border-sky-200 hover:border-sky-300',
    action: 'text-sky-700 hover:text-sky-800',
    dot: 'text-sky-600',
  },
  amber: {
    border: 'border-amber-200 hover:border-amber-300',
    action: 'text-amber-700 hover:text-amber-800',
    dot: 'text-amber-600',
  },
  orange: {
    border: 'border-orange-200 hover:border-orange-300',
    action: 'text-orange-700 hover:text-orange-800',
    dot: 'text-orange-600',
  },
  teal: {
    border: 'border-teal-200 hover:border-teal-300',
    action: 'text-teal-700 hover:text-teal-800',
    dot: 'text-teal-600',
  },
};

export function HomePage() {
  const [selectedClass, setSelectedClass] = useState<SchoolClassName>('Nursery');
  const [teachers, setTeachers] = useState<
    Omit<TeacherProfile, 'createdAt' | 'updatedAt'>[]
  >(DEFAULT_TEACHERS);
  const [teachersLoading, setTeachersLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchTeachersList()
      .then((list) => {
        if (active && list.length > 0) {
          setTeachers(list);
        }
      })
      .catch((err) => {
        console.warn('Using default faculty list:', err);
      })
      .finally(() => {
        if (active) setTeachersLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const scrollToAdmissions = (cls?: SchoolClassName) => {
    if (cls) {
      setSelectedClass(cls);
    }
    const el = document.getElementById('admissions');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar onEnrollClick={() => scrollToAdmissions()} />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative bg-gradient-to-b from-sky-50 via-sky-50/40 to-white pt-10 pb-14 sm:pt-14 sm:pb-20 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex flex-col justify-center space-y-6"
              >
                <p className="text-sm font-semibold text-sky-700">
                  Play Group · Nursery · LKG · UKG — Mahipalpur, New Delhi
                </p>

                <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-[1.12] [text-wrap:balance]">
                  Welcome to Study Point – Where Little Minds Grow!
                </h1>

                <p className="text-xl sm:text-2xl font-display font-semibold text-orange-600">
                  Learn, Play, Explore and Shine.
                </p>

                <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                  At Study Point, every morning begins with warmth, laughter,
                  and hands-on discovery. Located in Desu Wali Gali, Mahipalpur,
                  our joyful classrooms help young learners build early
                  language, curiosity, and social confidence at their own pace.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => scrollToAdmissions()}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-base font-semibold transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
                  >
                    <span>Enroll Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <a
                    href={`tel:${SCHOOL_INFO.phone}`}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-sky-200 hover:border-sky-300 hover:bg-sky-50 text-slate-800 text-base font-semibold transition-colors"
                  >
                    <Phone className="w-4 h-4 text-sky-600" />
                    <span className="tabular-nums">{SCHOOL_INFO.phone}</span>
                  </a>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex"
              >
                <div className="w-full rounded-3xl overflow-hidden border border-sky-200 bg-sky-100 shadow-sm min-h-[280px] sm:min-h-[380px]">
                  <SafeImage
                    src={HERO_CLASSROOM_IMAGE}
                    alt="Children painting and playing in a sunlit classroom at Study Point Play School"
                    fallbackTitle="Study Point Sunlit Preschool Classroom"
                    className="w-full h-full object-cover"
                  />
                </div>
              </motion.div>
            </div>

            {/* Full-width 4-column highlights strip below Hero Split */}
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-sky-100 rounded-2xl p-5 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-sm">4 Early Stages</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Play Group, Nursery, LKG &amp; UKG
                  </p>
                </div>
              </div>

              <div className="bg-white border border-amber-100 rounded-2xl p-5 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-sm">Caring Ratio</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Small groups with attentive faculty
                  </p>
                </div>
              </div>

              <div className="bg-white border border-orange-100 rounded-2xl p-5 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center shrink-0">
                  <Sun className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-sm">Creative Play</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Art, music, stories &amp; outdoor fun
                  </p>
                </div>
              </div>

              <div className="bg-white border border-sky-100 rounded-2xl p-5 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-sm">Safe Campus</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Desu Wali Gali, Mahipalpur
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT US SECTION */}
        <section id="about" className="py-16 sm:py-24 bg-white border-t border-sky-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6">
                <div className="rounded-3xl overflow-hidden border border-amber-200 bg-amber-50 aspect-[4/3] shadow-sm">
                  <SafeImage
                    src={ACTIVITIES_FEATURE_IMAGE}
                    alt="Preschool children painting and building with wooden blocks at Study Point"
                    fallbackTitle="Creative Learning at Study Point"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 space-y-6">
                <div>
                  <p className="text-sm font-semibold text-orange-600 mb-2">
                    About Study Point
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
                    Quality Early Childhood Education Rooted in Joy &amp; Care
                  </h2>
                </div>

                <p className="text-base text-slate-600 leading-relaxed">
                  Our mission at Study Point is to provide quality early
                  childhood education through fun, creativity, and interactive
                  learning. We believe the first school years shape a child’s
                  lifelong love for discovery, friendship, and self-belief.
                </p>

                <p className="text-base text-slate-600 leading-relaxed">
                  Every classroom blends structured language and number
                  foundations with music, storytelling, tactile play, and
                  gentle emotional guidance so each child feels safe, heard, and
                  proud to shine.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-100">
                    <h3 className="font-bold text-slate-900 text-sm">
                      Interactive Learning
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Montessori blocks, picture phonics, and joyful bilingual
                      conversations every day.
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-100">
                    <h3 className="font-bold text-slate-900 text-sm">
                      Parent Partnership
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Open communication with parents on milestones, habits,
                      and creative growth.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* OUR CLASSES SECTION */}
        <section id="classes" className="py-16 sm:py-24 bg-sky-50/60 border-t border-sky-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-semibold text-sky-700 mb-2">
                Our Classes
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
                Thoughtful Programs for Every Early Milestone
              </h2>
              <p className="text-slate-600 mt-3 text-base">
                Age-tailored classrooms designed to nurture curiosity from a
                toddler’s first playgroup morning through confident UKG school
                readiness.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {SCHOOL_PROGRAMS.map((program) => {
                const styles = CLASS_ACCENT_STYLES[program.accent];
                return (
                  <article
                    key={program.id}
                    className={`bg-white border ${styles.border} rounded-2xl p-5 flex flex-col justify-between transition-all shadow-sm`}
                  >
                    <div>
                      <div className="mb-4">
                        <ClassCartoonIllustration classNameType={program.id} />
                      </div>
                      <p className="text-xs font-medium text-slate-500">
                        <span>{program.ageGroup}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{program.schedule}</span>
                      </p>
                      <h3 className="text-xl font-bold text-slate-900 mt-1">
                        {program.title}
                      </h3>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                        {program.description}
                      </p>
                      <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                        {program.highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-xs text-slate-700"
                          >
                            <Check
                              className={`w-4 h-4 shrink-0 ${styles.dot}`}
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500">
                        {program.ratio}
                      </span>
                      <button
                        type="button"
                        onClick={() => scrollToAdmissions(program.id)}
                        className={`inline-flex items-center gap-1 text-sm font-semibold ${styles.action} transition-colors`}
                      >
                        <span>Apply</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* OUR TEACHERS SECTION */}
        <section id="teachers" className="py-16 sm:py-24 bg-white border-t border-sky-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-semibold text-orange-600 mb-2">
                Our Teachers
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
                Dedicated Educators Who Inspire Every Child
              </h2>
              <p className="text-slate-600 mt-3 text-base">
                Meet the warm, experienced faculty guiding language, numeracy,
                and everyday science at Study Point.
              </p>
            </div>

            {teachersLoading && teachers.length === 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="h-96 rounded-2xl bg-sky-50 border border-sky-100 animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {teachers.map((teacher) => {
                  const avatarSrc =
                    TEACHER_AVATAR_MAP[teacher.avatarKey] ||
                    TEACHER_AVATAR_MAP[teacher.name.toLowerCase()] ||
                    '';

                  return (
                    <article
                      key={teacher.id}
                      className="bg-white border border-sky-100 rounded-2xl overflow-hidden shadow-sm flex flex-col"
                    >
                      <div className="aspect-square bg-sky-50 overflow-hidden">
                        <SafeImage
                          src={avatarSrc}
                          alt={`${teacher.name} – ${teacher.roleTitle}`}
                          fallbackTitle={`${teacher.name} (${teacher.subject})`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <p className="text-xs font-medium text-sky-700">
                            <span>{teacher.roleTitle}</span>
                            <span aria-hidden="true"> · </span>
                            <span>{teacher.experience}</span>
                          </p>
                          <h3 className="text-xl font-bold text-slate-900 mt-1">
                            {teacher.name}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {teacher.qualification}
                          </p>
                          <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                            {teacher.bio}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ACTIVITIES SECTION */}
        <section
          id="activities"
          className="py-16 sm:py-24 bg-gradient-to-b from-amber-50/50 to-white border-t border-amber-100"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-semibold text-amber-700 mb-2">
                Co-Curricular Joy
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
                Daily Activities That Build Confidence &amp; Creativity
              </h2>
              <p className="text-slate-600 mt-3 text-base">
                Every week blends visual art, rhythm, bilingual storytelling,
                mindful indoor games, and cheerful outdoor play.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {SCHOOL_ACTIVITIES.map((activity) => (
                <article
                  key={activity.id}
                  className="bg-white border border-slate-200/80 hover:border-amber-300 rounded-2xl p-6 flex items-start gap-5 transition-colors shadow-sm"
                >
                  <ActivityCartoonIllustration activityId={activity.id} />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-orange-600">
                      {activity.category}
                    </p>
                    <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                      {activity.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                      {activity.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ADMISSION ENQUIRY SECTION */}
        <section id="admissions" className="py-16 sm:py-24 bg-white border-t border-sky-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <p className="text-sm font-semibold text-orange-600 mb-2">
                    Admissions Open
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
                    Begin Your Child’s Study Point Journey
                  </h2>
                  <p className="text-slate-600 mt-3 text-base leading-relaxed">
                    Submit the admission enquiry form and our school coordinator
                    will reach out to arrange a relaxed campus tour and meet our
                    teachers.
                  </p>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="p-4 rounded-2xl bg-sky-50 border border-sky-100">
                    <p className="text-sm font-bold text-slate-900">
                      01. Submit Enquiry Online
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      Share your child’s age and preferred class (Play Group,
                      Nursery, LKG, or UKG).
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100">
                    <p className="text-sm font-bold text-slate-900">
                      02. Visit Our Mahipalpur Campus
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      Tour our bright classrooms at Desu Wali Gali and meet our
                      teachers in person.
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-orange-50 border border-orange-100">
                    <p className="text-sm font-bold text-slate-900">
                      03. Friendly Orientation
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      A gentle, child-friendly welcome so your little one feels
                      right at home from day one.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm text-slate-700 pt-2">
                  <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>{SCHOOL_INFO.address}</span>
                </div>
              </div>

              <div className="lg:col-span-7">
                <AdmissionForm preselectedClass={selectedClass} />
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT & MAP SECTION */}
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}
