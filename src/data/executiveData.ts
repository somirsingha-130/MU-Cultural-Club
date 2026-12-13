export interface ExecutiveMember {
  id: string;
  name: string;
  role: string;
  dept: string;
  batch: string;
  quote: string;
  photo: string;
  email: string;
  phone?: string;
  linkedin?: string;
}

export const DEFAULT_EXECUTIVE_MEMBERS: ExecutiveMember[] = [
  {
    id: "ec-1",
    name: "Rina Paul",
    role: "PRESIDENT",
    dept: "DEPARTMENT OF SWE",
    batch: "Faculty / Senior Advisor",
    quote: "Visionary leader dedicated to promoting diverse cultural expressions and fostering a sense of belonging within the university.",
    photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=700&q=80",
    email: "rinapaul@metrouni.edu.bd",
    linkedin: "#",
  },
  {
    id: "ec-2",
    name: "Raj Komol Deb",
    role: "GENERAL SECRETARY",
    dept: "CSE",
    batch: "56TH BATCH",
    quote: "Organizing complex events and managing club operations with precision. Passionate about integrating technology with culture.",
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=80",
    email: "rajkomol@metrouni.edu.bd",
    linkedin: "#",
  },
  {
    id: "ec-3",
    name: "Ishrat Jahan",
    role: "DRAMA ADVISOR",
    dept: "ENGLISH",
    batch: "54TH BATCH",
    quote: "Overseeing financial planning and sponsorship for our major cultural fests and workshop series.",
    photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80",
    email: "ishrat.jahan@metrouni.edu.bd",
    linkedin: "#",
  },
  {
    id: "ec-4",
    name: "Durjoy Bonik Arpon",
    role: "CULTURAL SECRETARY",
    dept: "BBA",
    batch: "59TH BATCH",
    quote: "Coordinating performances, talent hunts, and stage management for annual celebrations.",
    photo: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=700&q=80",
    email: "durjoy.bonik@metrouni.edu.bd",
    linkedin: "#",
  },
  {
    id: "ec-5",
    name: "Nabila Syeda",
    role: "MEDIA & COMMUNICATIONS",
    dept: "LAW",
    batch: "39TH BATCH",
    quote: "Managing the club's digital presence and external outreach to university stakeholders.",
    photo: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=700&q=80",
    email: "nabila.syeda@metrouni.edu.bd",
    linkedin: "#",
  },
  {
    id: "ec-6",
    name: "Zubayer Al-Mahmud",
    role: "EVENT COORDINATOR",
    dept: "EEE",
    batch: "42ND BATCH",
    quote: "Ensuring seamless execution of logistics and vendor management for all club activities.",
    photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=700&q=80",
    email: "zubayer.mahmud@metrouni.edu.bd",
    linkedin: "#",
  },
  {
    id: "ec-7",
    name: "Samiul Haque",
    role: "PUBLIC RELATIONS",
    dept: "ENGLISH",
    batch: "41ST BATCH",
    quote: "Building bridges between the club and other student organizations to foster collaborative events.",
    photo: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=700&q=80",
    email: "samiul.haque@metrouni.edu.bd",
    linkedin: "#",
  },
  {
    id: "ec-8",
    name: "Raisa Islam",
    role: "WORKSHOP LEAD",
    dept: "ECONOMICS",
    batch: "42ND BATCH",
    quote: "Curating educational sessions that empower students with traditional and modern artistic skills.",
    photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=700&q=80",
    email: "raisa.islam@metrouni.edu.bd",
    linkedin: "#",
  },
  {
    id: "ec-9",
    name: "Arif Chowdhury",
    role: "TECHNICAL LEAD",
    dept: "CSE",
    batch: "40TH BATCH",
    quote: "Managing audiovisual equipment and digital logistics for seamless club performances.",
    photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=700&q=80",
    email: "arif.chowdhury@metrouni.edu.bd",
    linkedin: "#",
  },
  {
    id: "ec-10",
    name: "Mehnaz Parveen",
    role: "INTERNAL AUDITOR",
    dept: "BUSINESS ADMINISTRATION",
    batch: "41ST BATCH",
    quote: "Ensuring compliance with university regulations and transparency in all club operations.",
    photo: "https://images.unsplash.com/photo-1573496799652-408c2ac9fe98?auto=format&fit=crop&w=700&q=80",
    email: "mehnaz.parveen@metrouni.edu.bd",
    linkedin: "#",
  },
];
