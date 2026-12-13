import { ActivityEvent, CommitteeMember, GalleryPhoto } from '../types';

export const HERO_IMAGE = '/assets/aistudio/DSCF5832_ddacd7b7.jpg';
export const CLUB_EMBLEM = '/src/assets/images/regenerated_image_1792323758547.jpg';

export const ACTIVITIES: ActivityEvent[] = [
  {
    id: 'act-1',
    title: 'Annual Cultural Fest 2026',
    category: 'Performance',
    date: 'Dec 25, 2026',
    time: '5:00 PM – 10:30 PM BST',
    location: 'Main Auditorium, Academic Building 1',
    image: '/src/assets/images/fest_performance_stage_1792160183499.jpg',
    description:
      'The flagship gala of Metropolitan University featuring orchestral choir ensembles, classical and contemporary dance fusions, and live performances by student bands.',
    highlights: ['Choir chorus of 40 vocalists', 'Live Baul & Rabindra Sangeet renditions', 'Campus rock band finale'],
    spotsRemaining: 45,
    performerCount: 65,
  },
  {
    id: 'act-2',
    title: 'Dance & Vocal Workshop',
    category: 'Workshop',
    date: 'Jan 12, 2027',
    time: '2:30 PM – 5:30 PM BST',
    location: 'Student Cultural Lounge (Room 402)',
    image: '/src/assets/images/workshop_music_dance_1792160184594.jpg',
    description:
      'Intensive hands-on training session covering classical vocal breathing techniques, folk beat rhythms (Dadra & Kaharba), and choreographic stage movement.',
    highlights: ['Guest maestro vocal masterclass', 'Tabla & rhythm accompaniment practice', 'Open auditions prep'],
    spotsRemaining: 20,
    performerCount: 15,
  },
  {
    id: 'act-3',
    title: 'Poetry & Recitation Night',
    category: 'Literature',
    date: 'Feb 06, 2027',
    time: '6:30 PM – 9:00 PM BST',
    location: 'Open Air Amphitheatre, Bateshwar Campus',
    image: '/src/assets/images/poetry_acoustic_night_1792160184772.jpg',
    description:
      'An intimate candle-lit evening celebrating timeless Bengali and English poetry, spoken-word storytelling, and gentle acoustic guitar harmonies.',
    highlights: ['Kazi Nazrul Islam & Jibanananda Das retrospectives', 'Original student spoken word', 'Acoustic violin & guitar backdrops'],
    spotsRemaining: 30,
    performerCount: 22,
  },
  {
    id: 'act-4',
    title: 'Basanta Utsav (Spring Welcoming)',
    category: 'Festival',
    date: 'Feb 14, 2027',
    time: '9:00 AM – 3:00 PM BST',
    location: 'Central Campus Plaza & Green Lawn',
    image: '/src/assets/images/fest_performance_stage_1792160183499.jpg',
    description:
      'Welcoming Falgun with yellow attire, traditional sweets, festive alpana street paintings, folk dance performances, and flute melodies under the spring sky.',
    highlights: ['Campus-wide floral procession', 'Folk dance showcase', 'Alpana artistry competition'],
    spotsRemaining: 150,
    performerCount: 40,
  },
];

export const COMMITTEE: CommitteeMember[] = [
  {
    id: 'c-1',
    name: 'Tanvir Ahmed Shanto',
    role: 'President',
    department: 'Dept. of English',
    batch: 'Batch 52',
    quote: 'Art is the pulse that connects diverse voices into one harmonious student body.',
    initials: 'TS',
  },
  {
    id: 'c-2',
    name: 'Anika Rahman Chowdhury',
    role: 'Vice President',
    department: 'Dept. of Business Administration',
    batch: 'Batch 53',
    quote: 'Every performance on stage begins with months of passion and quiet dedication.',
    initials: 'AR',
  },
  {
    id: 'c-3',
    name: 'Samiur Rashid Chowdhury',
    role: 'General Secretary',
    department: 'Dept. of Computer Science & Eng.',
    batch: 'Batch 53',
    quote: 'Blending technology and cultural roots keeps our campus heritage modern and alive.',
    initials: 'SR',
  },
  {
    id: 'c-4',
    name: 'Nusrat Jahan Meem',
    role: 'Cultural Secretary (Music Wing)',
    department: 'Dept. of Law & Justice',
    batch: 'Batch 54',
    quote: 'From classical ragas to modern melodies, melody speaks what words fail to express.',
    initials: 'NM',
  },
  {
    id: 'c-5',
    name: 'Rohan Sinha',
    role: 'Organizing Secretary',
    department: 'Dept. of Electrical & Electronic Eng.',
    batch: 'Batch 54',
    quote: 'Behind every flawless spotlight is an organized team working in joyful synergy.',
    initials: 'RS',
  },
  {
    id: 'c-6',
    name: 'Fariha Tasnim',
    role: 'Lead, Theatre & Abritti Wing',
    department: 'Dept. of English',
    batch: 'Batch 55',
    quote: 'The theatre stage gives every student the courage to embody empathy and truth.',
    initials: 'FT',
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'g-1',
    title: 'Acoustic Harmonies Under Night Sky',
    event: 'Poetry & Acoustic Night',
    year: '2026',
    image: '/src/assets/images/poetry_acoustic_night_1792160184772.jpg',
    tag: 'Acoustic',
  },
  {
    id: 'g-2',
    title: 'Main Auditorium Gala Chorus',
    event: 'Annual Cultural Fest',
    year: '2026',
    image: '/src/assets/images/fest_performance_stage_1792160183499.jpg',
    tag: 'Stage',
  },
  {
    id: 'g-3',
    title: 'Dance Choreography & Rehearsal Lab',
    event: 'Spring Arts Workshop',
    year: '2026',
    image: '/src/assets/images/workshop_music_dance_1792160184594.jpg',
    tag: 'Workshop',
  },
  {
    id: 'g-4',
    title: 'Grand Open-Air Student Concert',
    event: 'University Foundation Day',
    year: '2025',
    image: '/src/assets/images/hero_cultural_fest_1792160182648.jpg',
    tag: 'Festival',
  },
  {
    id: 'g-5',
    title: 'Metropolitan University Cultural Seal',
    event: 'Club Identity Showcase',
    year: '2026',
    image: '/src/assets/images/mu_cultural_emblem_1792160182497.jpg',
    tag: 'Identity',
  },
];

export const CLUB_WINGS = [
  {
    title: 'Sangeet (Music)',
    desc: 'Classical vocal, Rabindra & Nazrul Sangeet, folk Baul melodies, choral arrangements, and contemporary university band performances.',
    iconName: 'Music',
  },
  {
    title: 'Nritya (Dance)',
    desc: 'Kathak, Manipuri, Bharatnatyam, creative Bangladeshi folk dancing, and high-energy contemporary stage choreography.',
    iconName: 'Sparkles',
  },
  {
    title: 'Natok (Theatre)',
    desc: 'Stage dramas, street plays (Pothonatya), mime performances, and sociopolitical satirical productions written and directed by students.',
    iconName: 'Layers',
  },
  {
    title: 'Abritti (Recitation & Literature)',
    desc: 'Bangla and English poetry recitation, literary adda debates, creative script writing, and annual cultural commemorative magazines.',
    iconName: 'BookOpen',
  },
];
