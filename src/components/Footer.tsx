import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, ShieldCheck } from 'lucide-react';
import { SCHOOL_INFO } from '../data/schoolContent';
import { StudyPointSunMark } from './PlayfulIllustrations';

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-200 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <StudyPointSunMark className="w-9 h-9" />
              <span className="font-display text-xl font-bold text-white">
                {SCHOOL_INFO.name}
              </span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              A joyful early childhood learning home in Mahipalpur, New Delhi.
              We nurture curiosity, kindness, and school readiness through play,
              storytelling, art, and caring teachers.
            </p>
            <p className="text-xs text-amber-300 font-medium">
              {SCHOOL_INFO.timings}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Explore</h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <a href="#about" className="hover:text-amber-300 transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="#classes" className="hover:text-amber-300 transition-colors">
                  Our Classes
                </a>
              </li>
              <li>
                <a href="#teachers" className="hover:text-amber-300 transition-colors">
                  Our Teachers
                </a>
              </li>
              <li>
                <a href="#activities" className="hover:text-amber-300 transition-colors">
                  Activities
                </a>
              </li>
              <li>
                <a href="#admissions" className="hover:text-amber-300 transition-colors">
                  Admission Enquiry
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold text-white">Campus & Contact</h3>
            <div className="space-y-2.5 text-sm text-slate-300">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>{SCHOOL_INFO.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <a
                  href={`tel:${SCHOOL_INFO.phone}`}
                  className="hover:text-white transition-colors tabular-nums"
                >
                  {SCHOOL_INFO.phone}
                </a>
              </p>
            </div>
            <div className="pt-3">
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 text-xs font-medium text-sky-300 hover:text-white transition-colors py-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Portal</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {SCHOOL_INFO.name} Play School. All rights reserved.
          </p>
          <p>Desu Wali Gali, Mahipalpur, New Delhi, India</p>
        </div>
      </div>
    </footer>
  );
}
