export interface ActivityEvent {
  id: string;
  title: string;
  category: 'Performance' | 'Workshop' | 'Literature' | 'Festival';
  date: string;
  time: string;
  location: string;
  image: string;
  description: string;
  highlights: string[];
  spotsRemaining: number;
  performerCount: number;
}

export interface CommitteeMember {
  id: string;
  name: string;
  role: string;
  department: string;
  batch: string;
  quote: string;
  initials: string;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  event: string;
  year: string;
  image: string;
  tag: string;
}
