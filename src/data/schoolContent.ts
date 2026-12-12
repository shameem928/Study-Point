import type { SchoolClassName, TeacherProfile } from '../types/school';

export const SCHOOL_INFO = {
  name: 'Study Point',
  tagline: 'Where Little Minds Grow!',
  subtitle: 'Learn, Play, Explore and Shine.',
  phone: '6757577456',
  phoneDisplay: '+91 67575 77456',
  address: 'Desu Wali Gali, Mahipalpur, New Delhi, India',
  shortAddress: 'Desu Wali Gali, Mahipalpur, New Delhi',
  timings: 'Mon – Sat · 8:30 AM – 1:30 PM',
  whatsappUrl:
    'https://wa.me/916757577456?text=Hello%20Study%20Point%20Play%20School%2C%20I%20would%20like%20to%20enquire%20about%20admissions.',
};

export const HERO_CLASSROOM_IMAGE =
  '/src/assets/images/hero_preschool_classroom_1797054037528.jpg';

export const ACTIVITIES_FEATURE_IMAGE =
  '/src/assets/images/preschool_creative_activities_1797054038761.jpg';

export const TEACHER_AVATAR_MAP: Record<string, string> = {
  gautam: '/src/assets/images/teacher_gautam_1797054038641.jpg',
  kartik: '/src/assets/images/teacher_kartik_1797054037848.jpg',
  shameem: '/src/assets/images/teacher_shameem_male_1797054439049.jpg',
  shorya: '/src/assets/images/teacher_shorya_male_1797054438508.jpg',
};

export const DEFAULT_TEACHERS: Omit<TeacherProfile, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'gautam',
    name: 'Gautam',
    subject: 'English',
    roleTitle: 'English Teacher',
    experience: '6+ Years',
    qualification: 'B.A. English & ECCE',
    bio: 'Builds early phonics, joyful storytelling, and confident spoken English through songs and picture games.',
    avatarKey: 'gautam',
    displayOrder: 1,
  },
  {
    id: 'kartik',
    name: 'Kartik',
    subject: 'Hindi',
    roleTitle: 'Hindi Teacher',
    experience: '7+ Years',
    qualification: 'M.A. Hindi & Montessori',
    bio: 'Nurtures Hindi Varnamala, rhymes, and warm cultural values using interactive puppet shows and reading circles.',
    avatarKey: 'kartik',
    displayOrder: 2,
  },
  {
    id: 'shameem',
    name: 'Shameem',
    subject: 'Science',
    roleTitle: 'Science Teacher',
    experience: '5+ Years',
    qualification: 'B.Sc. & Early Childhood Ed.',
    bio: 'Sparks everyday curiosity about nature, plants, seasons, and safe hands-on discovery experiments.',
    avatarKey: 'shameem',
    displayOrder: 3,
  },
  {
    id: 'shorya',
    name: 'Shorya',
    subject: 'Mathematics',
    roleTitle: 'Mathematics Teacher',
    experience: '6+ Years',
    qualification: 'B.Sc. Mathematics & NTT',
    bio: 'Turns numbers, shapes, patterns, and counting into playful wooden-block and abacus adventures.',
    avatarKey: 'shorya',
    displayOrder: 4,
  },
];

export interface ProgramClassItem {
  id: SchoolClassName;
  title: SchoolClassName;
  ageGroup: string;
  schedule: string;
  ratio: string;
  accent: 'sky' | 'amber' | 'orange' | 'teal';
  description: string;
  highlights: string[];
}

export const SCHOOL_PROGRAMS: ProgramClassItem[] = [
  {
    id: 'Play Group',
    title: 'Play Group',
    ageGroup: '1.8 – 2.5 Years',
    schedule: '2.5 Hours / Day',
    ratio: '1:8 Care Ratio',
    accent: 'sky',
    description:
      'A gentle, loving first step outside home focused on sensory play, social comfort, music, and motor confidence.',
    highlights: ['Sensory & tactile exploration', 'Rhyme circles & free play', 'Gentle separation support'],
  },
  {
    id: 'Nursery',
    title: 'Nursery',
    ageGroup: '2.5 – 3.5 Years',
    schedule: '3 Hours / Day',
    ratio: '1:10 Care Ratio',
    accent: 'amber',
    description:
      'Playful discovery of sounds, colours, pre-writing strokes, and joyful peer friendships through guided activities.',
    highlights: ['Phonics & picture vocabulary', 'Colour & shape recognition', 'Clay, finger-paint & craft'],
  },
  {
    id: 'LKG',
    title: 'LKG',
    ageGroup: '3.5 – 4.5 Years',
    schedule: '3.5 Hours / Day',
    ratio: '1:12 Care Ratio',
    accent: 'orange',
    description:
      'Structured early literacy in English and Hindi paired with foundational number sense and curiosity-led themes.',
    highlights: ['English & Hindi reading readiness', 'Number sense & logic games', 'Show-and-tell confidence'],
  },
  {
    id: 'UKG',
    title: 'UKG',
    ageGroup: '4.5 – 5.5 Years',
    schedule: '4 Hours / Day',
    ratio: '1:12 Care Ratio',
    accent: 'teal',
    description:
      'Comprehensive primary school readiness cultivating independent reading, mental maths, science curiosity, and teamwork.',
    highlights: ['Sentence building & comprehension', 'Addition, subtraction & patterns', 'Nature science & creative projects'],
  },
];

export interface ActivityItem {
  id: string;
  title: string;
  category: string;
  accent: 'sky' | 'amber' | 'orange' | 'indigo' | 'emerald' | 'rose';
  description: string;
}

export const SCHOOL_ACTIVITIES: ActivityItem[] = [
  {
    id: 'drawing',
    title: 'Drawing and Painting',
    category: 'Visual Arts',
    accent: 'orange',
    description:
      'Finger painting, crayon sketching, and brush art that build fine motor control and joyful self-expression.',
  },
  {
    id: 'dancing',
    title: 'Dancing and Singing',
    category: 'Music & Rhythm',
    accent: 'amber',
    description:
      'Morning action songs, classical rhythm games, and joyful group movement that develop balance and confidence.',
  },
  {
    id: 'storytelling',
    title: 'Storytelling',
    category: 'Language & Imagination',
    accent: 'sky',
    description:
      'Interactive picture-book mornings, puppet theatre, and bilingual stories that spark imagination and listening.',
  },
  {
    id: 'indoor',
    title: 'Indoor Games',
    category: 'Focus & Cooperation',
    accent: 'indigo',
    description:
      'Wooden puzzles, memory matching, building blocks, and board games that teach turn-taking and problem solving.',
  },
  {
    id: 'outdoor',
    title: 'Outdoor Activities',
    category: 'Active Play',
    accent: 'emerald',
    description:
      'Supervised sunshine play, soft slides, hopscotch, and mini garden walks for healthy physical growth.',
  },
  {
    id: 'creative',
    title: 'Creative Learning',
    category: 'Hands-On Discovery',
    accent: 'rose',
    description:
      'Origami folding, clay sculpting, sorting beads, and nature crafts that connect play with real-world concepts.',
  },
];
