import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { API_URL, getProfile, saveProfile, saveProfilePhoto, removeProfilePhoto, type ProfileSettings } from "@/api";
import { useCachedState } from "@/useCachedState";
import { useAuth } from "@/auth/AuthContext";

export type Profile = Omit<ProfileSettings, "avatar_tone" | "photo"> & {
  avatarTone: ProfileSettings["avatar_tone"];
  photo?: string;
};

function fromApi(settings: ProfileSettings): Profile {
  const { avatar_tone, photo, ...rest } = settings;
  return { ...rest, avatarTone: avatar_tone, photo: photo ? `${API_URL}${photo}` : undefined };
}

const ProfileContext = createContext<{
  profile: Profile;
  setProfile: (profile: Profile) => Promise<void>;
  loading: boolean;
  error: string | null;
  reload: () => void;
} | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { state } = useAuth();
  const [settings] = useCachedState<ProfileSettings | null>("/profile", null);
  const [error, setError] = useState<string | null>(null);
  function load() {
    setError(null);
    getProfile().catch((e: Error) => setError(e.message));
  }
  useEffect(() => { getProfile().catch((e: Error) => setError(e.message)); }, []);
  const user = state.status === "signedIn" ? state.user : null;
  const profile = settings ? fromApi(settings) : {
    name: [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.email.split("@")[0] || "",
    username: "", bio: "", title: "", avatarTone: "clay" as const, banner: "#4A6530", share_reading: false, photo: undefined,
  };

  async function setProfile(draft: Profile) {
    const { avatarTone, photo, ...rest } = draft;
    await saveProfile({ ...rest, avatar_tone: avatarTone });
    try {
      if (photo && photo !== profile.photo) await saveProfilePhoto(photo);
      else if (!photo && profile.photo) await removeProfilePhoto();
    } catch (e) {
      // The details are saved already (a separate request), so say that rather than a bare
      // failure; the app shows them, and saving again only has the photo left to do.
      await getProfile(true).catch(() => undefined);
      throw new Error(`Your details were saved, but not the photo: ${e instanceof Error ? e.message : "it couldn't be uploaded"}`);
    }
    await getProfile(true);
  }

  return <ProfileContext.Provider value={{ profile, setProfile, loading: !settings, error, reload: load }}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) throw new Error("ProfileProvider is missing");
  return context;
}
