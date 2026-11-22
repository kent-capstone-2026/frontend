import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { CropPhoto } from "@/profile/CropPhoto";
import { ProfileCard } from "@/profile/ProfileCard";
import { useProfile } from "@/profile/ProfileContext";
import { Button, Checkbox, IconButton, Input, Screen, Spinner, Tag, Text, useTheme, type Tone } from "@/ui";

const avatarTones: Tone[] = ["moss", "clay", "ochre", "slate", "berry"];
const banners = ["#4A6530", "#B85A33", "#E3B552", "#4E7278", "#7D4656", "#2F2821"];
const titles = ["Night owl", "Classics devotee", "Trivia champ", "Shelf builder", "Nature nerd"];

export default function EditProfileScreen() {
  const { loading, error, reload } = useProfile();
  if (loading) return <Screen>{error ? <><Text color="danger">{error}</Text><Button onPress={reload}>Try again</Button></> : <Spinner label="Loading your profile" />}</Screen>;
  return <EditProfileForm />;
}

function EditProfileForm() {
  const t = useTheme();
  const router = useRouter();
  const avatarColors = { moss: t.palette.moss[200], clay: t.palette.clay[200], ochre: t.palette.ochre[200], slate: t.palette.slate[300], berry: t.palette.berry[300] };
  const { profile, setProfile } = useProfile();
  const [draft, setDraft] = useState(profile);
  const [photoToCrop, setPhotoToCrop] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const valid = draft.name.trim().length > 0 && /^[a-zA-Z0-9_]+$/.test(draft.username);
  // Opened directly or after a refresh on web there is nothing to go back to.
  const leave = () => (router.canGoBack() ? router.back() : router.replace("/profile"));

  async function save() {
    setSaving(true);
    setError(null);
    try {
      await setProfile({ ...draft, name: draft.name.trim() });
      leave();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save your profile");
    } finally {
      setSaving(false);
    }
  }

  async function choosePhoto() {
    try {
      const photo = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: false, quality: 1 });
      if (!photo.canceled) setPhotoToCrop(photo.assets[0]);
    } catch {
      setError("Could not open your photos. Please try again.");
    }
  }

  return (
    <Screen keyboard>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 18 }}>
        <IconButton icon="arrow-left" label="Cancel profile edits" size="sm" disabled={saving} onPress={leave} />
        <Text variant="label" style={{ flex: 1, textAlign: "center" }}>Edit profile</Text>
        <Button size="sm" disabled={!valid || saving} onPress={save}>{saving ? "Saving…" : "Save"}</Button>
      </View>
      <ProfileCard profile={draft} onPhotoPress={choosePhoto}>
      <View style={{ marginTop: 12, gap: 18 }}>
        <Input label="Display name" value={draft.name} maxLength={50} onChangeText={(name) => setDraft({ ...draft, name })} />
        <Input label="Username" icon="at-sign" value={draft.username} maxLength={30} autoCapitalize="none" onChangeText={(username) => setDraft({ ...draft, username })} error={draft.username && !/^[a-zA-Z0-9_]+$/.test(draft.username) ? "Use letters, numbers, and underscores." : undefined} />
        <Input label="Bio" multiline value={draft.bio} maxLength={160} hint={`${160 - draft.bio.length} characters left`} onChangeText={(bio) => setDraft({ ...draft, bio })} />
      </View>
      </ProfileCard>
      <Text variant="label" style={{ marginTop: 24, marginBottom: 10 }}>Avatar colour</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
        {avatarTones.map((tone) => (
          <Pressable key={tone} accessibilityRole="button" accessibilityLabel={`${tone} avatar`} accessibilityState={{ selected: draft.avatarTone === tone && !draft.photo }} onPress={() => setDraft({ ...draft, avatarTone: tone, photo: undefined })} style={{ width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: draft.avatarTone === tone && !draft.photo ? t.colors.text.body : "transparent", padding: 3 }}>
            <View style={{ flex: 1, borderRadius: 18, backgroundColor: avatarColors[tone] }} />
          </Pressable>
        ))}
      </View>
      <Text variant="label" style={{ marginTop: 20, marginBottom: 10 }}>Banner</Text>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {banners.map((color, index) => (
          <Pressable key={color} accessibilityRole="button" accessibilityLabel={`${["Moss", "Clay", "Ochre", "Slate", "Berry", "Bark"][index]} banner`} accessibilityState={{ selected: draft.banner === color }} onPress={() => setDraft({ ...draft, banner: color })} style={{ width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: draft.banner === color ? t.colors.text.body : "transparent", padding: 3 }}>
            <View style={{ flex: 1, borderRadius: 18, backgroundColor: color }} />
          </Pressable>
        ))}
      </View>
      <Text variant="label" style={{ marginTop: 24, marginBottom: 10 }}>Title shown on your profile</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {titles.map((title) => <Tag key={title} selected={draft.title === title} onPress={() => setDraft({ ...draft, title: draft.title === title ? "" : title })}>{title}</Tag>)}
      </View>
      <Text variant="label" style={{ marginTop: 24, marginBottom: 10 }}>Privacy</Text>
      <Checkbox
        label="Show friends what I'm reading"
        description="Friends are readers you follow who follow you back. They'll see the book you're on and how far through you are."
        checked={draft.share_reading}
        onChange={(share_reading) => setDraft({ ...draft, share_reading })}
      />
      {error ? <Text color="danger" style={{ marginTop: 12 }}>{error}</Text> : null}
      {photoToCrop ? <CropPhoto photo={photoToCrop} onCancel={() => setPhotoToCrop(null)} onApply={(uri) => { setDraft((current) => ({ ...current, photo: uri })); setPhotoToCrop(null); }} /> : null}
    </Screen>
  );
}
