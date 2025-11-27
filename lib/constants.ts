export interface EventItem {
  title: string;
  slug: string;
  image: string;
  location: string;
  date: string;
  time: string;
}

export const events: EventItem[] = [
  {
    title: 'React Summit 2025',
    slug: 'react-summit-2025',
    image: '/images/event1.png',
    location: 'San Francisco, CA',
    date: 'December 15, 2025',
    time: '9:00 AM - 6:00 PM'
  },
  {
    title: 'AI & Machine Learning Hackathon',
    slug: 'ai-ml-hackathon',
    image: '/images/event2.png',
    location: 'New York, NY',
    date: 'January 22-24, 2026',
    time: '8:00 AM - 10:00 PM'
  },
  {
    title: 'Web3 Developer Meetup',
    slug: 'web3-developer-meetup',
    image: '/images/event3.png',
    location: 'Austin, TX',
    date: 'February 8, 2026',
    time: '6:00 PM - 9:00 PM'
  },
  {
    title: 'DevOps & Cloud Infrastructure Conference',
    slug: 'devops-cloud-conference',
    image: '/images/event4.png',
    location: 'Seattle, WA',
    date: 'March 12-14, 2026',
    time: '9:00 AM - 5:00 PM'
  },
  {
    title: 'Mobile Development Workshop',
    slug: 'mobile-dev-workshop',
    image: '/images/event5.png',
    location: 'Los Angeles, CA',
    date: 'April 5, 2026',
    time: '10:00 AM - 4:00 PM'
  },
  {
    title: 'Cybersecurity Best Practices Training',
    slug: 'cybersecurity-training',
    image: '/images/event6.png',
    location: 'Boston, MA',
    date: 'April 19-20, 2026',
    time: '9:00 AM - 5:00 PM'
  },
  {
    title: 'JavaScript & TypeScript Masterclass',
    slug: 'js-ts-masterclass',
    image: '/images/event1.png',
    location: 'Chicago, IL',
    date: 'May 3, 2026',
    time: '1:00 PM - 7:00 PM'
  },
  {
    title: 'Open Source Collaboration Summit',
    slug: 'open-source-summit',
    image: '/images/event2.png',
    location: 'Portland, OR',
    date: 'May 28-30, 2026',
    time: '9:00 AM - 6:00 PM'
  },
  {
    title: 'UX/UI Design Sprint',
    slug: 'ux-ui-design-sprint',
    image: '/images/event3.png',
    location: 'Denver, CO',
    date: 'June 14, 2026',
    time: '10:00 AM - 5:00 PM'
  },
  {
    title: 'Full Stack Development Bootcamp',
    slug: 'fullstack-bootcamp',
    image: '/images/event4.png',
    location: 'Miami, FL',
    date: 'July 10-12, 2026',
    time: '9:00 AM - 6:00 PM'
  }
];

export const navbarLinks = [
  { label: "home", href: "/" },
  { label: "Events", href: "/events" },
  { label: "Create events", href: "/create-events" },
];


