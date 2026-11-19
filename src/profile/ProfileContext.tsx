import { createContext, useContext, useState, type ReactNode } from "react";
import type { Tone } from "@/ui";

export const favouriteBooks = [
  { title: "Braiding Sweetgrass", author: "Robin Wall Kimmerer", isbn: "9781571313560" },
  { title: "Rebecca", author: "Daphne du Maurier", isbn: "9780380730407" },
  { title: "The Hobbit", author: "J. R. R. Tolkien", isbn: "9780547928227" },
  { title: "The Secret History", author: "Donna Tartt", isbn: "9781400031702" },
  { title: "Piranesi", author: "Susanna Clarke", isbn: "9781635575637" },
];

export type Profile = {
  name: string;
  username: string;
  bio: string;
  title: string;
  avatarTone: Tone;
  banner: string;
  photo?: string;
  pinned: string[];
};

const initialProfile: Profile = {
  name: "Sam Reyes", username: "samreads",
  bio: "Slow reader, fast trivia. Mostly nature writing and anything with a moor in it.",
  title: "Trivia champ", avatarTone: "clay", banner: "#4A6530",
  pinned: favouriteBooks.slice(0, 3).map((book) => book.isbn),
};

const ProfileContext = createContext<{ profile: Profile; setProfile: (profile: Profile) => void } | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(initialProfile);
  return <ProfileContext.Provider value={{ profile, setProfile }}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) throw new Error("ProfileProvider is missing");
  return context;
}
