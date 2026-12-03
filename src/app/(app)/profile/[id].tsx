/**
 * Another reader's profile: their card, the book they're on (when they share it with you as a
 * friend), their reading goal, and their posts with pinned ones on top.
 */
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { View } from "react-native";

import { apiAsset, getReaderProfile, setFollowing, type ReaderProfile } from "@/api";
import { ProfileActivity } from "@/profile/ProfileActivity";
import { ProfileCard } from "@/profile/ProfileCard";
import { Button, Card, IconButton, Screen, Spinner, Text, useTheme } from "@/ui";

export default function ReaderProfileScreen() {
  const t = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [profile, setProfile] = useState<ReaderProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setError(null);
    getReaderProfile(id).then(
      (loaded) => (loaded.is_me ? router.replace("/profile") : setProfile(loaded)),
      (e: Error) => setError(e.message),
    );
  }, [id, router]);
  useFocusEffect(load);

  async function toggleFollow() {
    if (!profile) return;
    setBusy(true);
    try {
      await setFollowing(profile.reader.id, !profile.reader.following);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  const reader = profile?.reader;
  const friends = reader?.following && reader.follows_you;

  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 18 }}>
        <IconButton icon="arrow-left" label="Back" size="sm" onPress={() => (router.canGoBack() ? router.back() : router.navigate("/community"))} />
        <Text variant="label" style={{ flex: 1, textAlign: "center", marginRight: 36 }}>Profile</Text>
      </View>

      {error && !profile ? (
        <Card variant="outline">
          <Text color={t.colors.danger}>{error}</Text>
          <Button variant="ghost" size="sm" onPress={load} style={{ marginTop: 8 }}>Try again</Button>
        </Card>
      ) : !profile || !reader ? (
        <Spinner label="Loading profile" style={{ alignSelf: "center", marginTop: 40 }} />
      ) : (
        <>
          <ProfileCard
            profile={{
              name: reader.name,
              username: reader.username ?? "",
              bio: profile.bio,
              title: profile.title,
              banner: profile.banner,
              share_reading: false,
              avatarTone: reader.avatar_tone,
              photo: apiAsset(reader.photo),
            }}
          >
            <Text variant="h1">{reader.name}</Text>
            {reader.username ? (
              <Text variant="eyebrow" color="muted" style={{ textTransform: "none", letterSpacing: 0, marginTop: 2 }}>@{reader.username}</Text>
            ) : null}
            {profile.bio ? <Text style={{ marginTop: 14, lineHeight: 23 }}>{profile.bio}</Text> : null}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
              <Button size="sm" variant={reader.following ? "outline" : "primary"} icon={reader.following ? "check" : "user-plus"} loading={busy} onPress={toggleFollow}>
                {reader.following ? "Following" : reader.follows_you ? "Follow back" : "Follow"}
              </Button>
              {friends ? <Text variant="bodySm" color="muted">You're friends</Text> : reader.follows_you ? <Text variant="bodySm" color="muted">Follows you</Text> : null}
            </View>
          </ProfileCard>
          {error ? <Text color={t.colors.danger} style={{ marginTop: 12 }}>{error}</Text> : null}
          <ProfileActivity profile={profile} onChange={load} />
        </>
      )}
    </Screen>
  );
}
