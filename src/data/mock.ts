// Placeholder data for screens the backend has no endpoints for yet
// (shelves, posts, groups). Replace with API calls as those land.

export type Shelf = "want_to_read" | "reading" | "finished";

export type ShelfBook = {
  id: string;
  title: string;
  author: string;
  color: string;
  shelf: Shelf;
  pages?: number;
  currentPage?: number;
};

export const me = { name: "Sam Reyes", initials: "SR", color: "#EDB49A" };

export const books: ShelfBook[] = [
  {
    id: "overstory",
    title: "The Overstory",
    author: "Richard Powers",
    color: "#2F5D50",
    shelf: "reading",
    pages: 502,
    currentPage: 311,
  },
  {
    id: "braiding",
    title: "Braiding Sweetgrass",
    author: "Robin Wall Kimmerer",
    color: "#4D6E37",
    shelf: "finished",
  },
  {
    id: "middlemarch",
    title: "Middlemarch",
    author: "George Eliot",
    color: "#BC5B34",
    shelf: "want_to_read",
  },
  {
    id: "pilgrim",
    title: "Pilgrim at Tinker Creek",
    author: "Annie Dillard",
    color: "#5E7A3A",
    shelf: "finished",
  },
  {
    id: "rebecca",
    title: "Rebecca",
    author: "Daphne du Maurier",
    color: "#7E4256",
    shelf: "want_to_read",
  },
  {
    id: "hawk",
    title: "H is for Hawk",
    author: "Helen Macdonald",
    color: "#2E2A26",
    shelf: "finished",
  },
  {
    id: "piranesi",
    title: "Piranesi",
    author: "Susanna Clarke",
    color: "#4F7480",
    shelf: "finished",
  },
  {
    id: "entangled",
    title: "Entangled Life",
    author: "Merlin Sheldrake",
    color: "#C9A23F",
    shelf: "want_to_read",
  },
  {
    id: "gilead",
    title: "Gilead",
    author: "Marilynne Robinson",
    color: "#8A6A4F",
    shelf: "finished",
  },
  {
    id: "stoner",
    title: "Stoner",
    author: "John Williams",
    color: "#3D4B63",
    shelf: "want_to_read",
  },
];

export type Post = {
  id: string;
  author: {
    name: string;
    initials: string;
    color: string;
    badge?: string;
    square?: boolean;
  };
  action: string;
  time: string;
  book?: { title: string; color: string; rating: number };
  body: string;
  likes: number;
  comments: { name: string; text: string }[];
  commentCount: number;
};

export const posts: Post[] = [
  {
    id: "p1",
    author: { name: "Maya", initials: "MO", color: "#C98A9B" },
    action: "finished a book",
    time: "2h",
    book: {
      title: "Tomorrow, and Tomorrow, and Tomorrow",
      color: "#BC5B34",
      rating: 5,
    },
    body: "Cried on the train. Worth it. Sadie and Sam will live in my head for a while.",
    likes: 12,
    comments: [
      { name: "Ines", text: "The chapter set in the hospital wrecked me." },
    ],
    commentCount: 5,
  },
  {
    id: "p2",
    author: {
      name: "Fern & Folio Books",
      initials: "FF",
      color: "#C7D6A8",
      badge: "Bookstore",
      square: true,
    },
    action: "is hosting an event",
    time: "1h",
    body: "Signed copies of The Overstory arrive Friday. Come by for tea and a reading at 6pm. First 20 people get a tote.",
    likes: 31,
    comments: [],
    commentCount: 0,
  },
];

export type Person = { initials: string; color: string };

const people: Record<string, Person> = {
  MO: { initials: "MO", color: "#C98A9B" },
  SR: { initials: "SR", color: "#EDB49A" },
  IP: { initials: "IP", color: "#B88AA4" },
  LB: { initials: "LB", color: "#7FA3AE" },
  PR: { initials: "PR", color: "#8FB0B8" },
  TH: { initials: "TH", color: "#B9A28A" },
  LE: { initials: "LE", color: "#8FB0B8" },
  AI: { initials: "AI", color: "#B5C99A" },
  RS: { initials: "RS", color: "#E8C98A" },
};

export type Group = {
  id: string;
  name: string;
  reading: string;
  coverColor: string;
  members: Person[];
  memberCount: number;
  isPrivate: boolean;
  unread: number;
  rank: number;
  streak: number;
};

export const groups: Group[] = [
  {
    id: "sunday-readers",
    name: "Sunday Readers",
    reading: "Piranesi",
    coverColor: "#4F7480",
    members: [people.MO, people.SR, people.IP],
    memberCount: 4,
    isPrivate: true,
    unread: 3,
    rank: 2,
    streak: 6,
  },
  {
    id: "slow-classics",
    name: "Slow Classics Club",
    reading: "Middlemarch",
    coverColor: "#BC5B34",
    members: [people.PR, people.IP, people.TH],
    memberCount: 12,
    isPrivate: false,
    unread: 0,
    rank: 5,
    streak: 2,
  },
  {
    id: "nature-nerds",
    name: "Nature Nerds",
    reading: "Entangled Life",
    coverColor: "#E1B84A",
    members: [people.LE, people.AI, people.RS],
    memberCount: 7,
    isPrivate: false,
    unread: 12,
    rank: 1,
    streak: 11,
  },
];

export const groupDetails: Record<
  string,
  {
    members: Person[];
    meetings: {
      id: string;
      title: string;
      when: string;
      kind: "video" | "audio";
      going: number;
    }[];
    channels: { name: string; unread: number; spoilers?: boolean }[];
    rooms: { name: string; here: Person[] }[];
  }
> = {
  "sunday-readers": {
    members: [people.MO, people.SR, people.IP, people.LB],
    meetings: [
      {
        id: "m1",
        title: "Piranesi: Parts 3 and 4",
        when: "Sun · 4:00 pm",
        kind: "video",
        going: 3,
      },
      {
        id: "m2",
        title: "Read-along sprint",
        when: "Wed · 8:00 pm",
        kind: "audio",
        going: 2,
      },
    ],
    channels: [
      { name: "general", unread: 3 },
      { name: "piranesi-spoilers", unread: 2, spoilers: true },
      { name: "recommendations", unread: 0 },
      { name: "trivia-banter", unread: 0 },
    ],
    rooms: [
      { name: "Reading room", here: [people.MO, people.IP] },
      { name: "Quiet co-reading", here: [people.LB] },
    ],
  },
};
