// Team members shown on the About page. Real people and real photos only
// (ROADMAP D6). Titles come from the previous site; the owner should confirm them.

export interface TeamMember {
  name: string;
  role: string;
  skills: string[];
  photo: { src: string; alt: string };
}

export const team: TeamMember[] = [
  {
    name: 'Marcos Pineda',
    role: 'Founder & Master Craftsman',
    skills: ['Renovation', 'Design', 'Project lead'],
    photo: { src: '/images/team/marcos-pineda.jpg', alt: 'Marcos Pineda, founder of Westside Renovation' },
  },
  {
    name: 'Luis Pineda',
    role: 'Finishing & Installation',
    skills: ['Finishing', 'Installation'],
    photo: { src: '/images/team/luis-pineda.jpg', alt: 'Luis Pineda of Westside Renovation' },
  },
];
