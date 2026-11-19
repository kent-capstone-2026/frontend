import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { ProfileCard } from "@/profile/ProfileCard";
import { favouriteBooks, useProfile } from "@/profile/ProfileContext";
import { BookCover, Button, Card, Checkbox, Dialog, IconButton, ProgressBar, Screen, Text } from "@/ui";

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, setProfile } = useProfile();
  const [coverWidth, setCoverWidth] = useState(88);
  const [choosing, setChoosing] = useState(false);
  const [pinned, setPinned] = useState(profile.pinned);

  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 18 }}>
        <IconButton icon="arrow-left" label="Back to Home" size="sm" onPress={() => router.navigate("/")} />
        <Text variant="label" style={{ flex: 1, textAlign: "center" }}>Profile</Text>
        <Button variant="ghost" size="sm" onPress={() => router.push("/profile/edit")}>Edit</Button>
      </View>
      <ProfileCard profile={profile} />
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 24, marginBottom: 12 }}>
        <Text variant="h2">Pinned favourites</Text>
        <Button variant="ghost" size="sm" onPress={() => { setPinned(profile.pinned); setChoosing(true); }}>Change</Button>
      </View>
      <View onLayout={(event) => setCoverWidth(Math.floor((event.nativeEvent.layout.width - 24) / 3))} style={{ flexDirection: "row", gap: 12 }}>
        {profile.pinned.map((isbn) => favouriteBooks.find((book) => book.isbn === isbn)).map((book) => book ? (
          <View key={book.isbn} style={{ flex: 1, minWidth: 0 }}>
              <BookCover isbn={book.isbn} title={book.title} author={book.author} width={coverWidth} />
            <Text variant="label" numberOfLines={2} style={{ marginTop: 8 }}>{book.title}</Text>
            <Text variant="bodySm" color="muted" numberOfLines={1}>{book.author}</Text>
          </View>
        ) : null)}
      </View>
      <Card padding={16} style={{ marginTop: 26 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
          <Text variant="bodySm">2026 reading goal · 18 of 30</Text>
          <Text variant="numeral" style={{ fontSize: 12 }}>60%</Text>
        </View>
        <ProgressBar value={60} size="sm" />
      </Card>
      <Dialog open={choosing} title="Pinned favourites" description="Choose up to three books." onClose={() => setChoosing(false)} actions={<Button onPress={() => { setProfile({ ...profile, pinned }); setChoosing(false); }}>Save</Button>}>
        {favouriteBooks.map((book) => <Checkbox key={book.isbn} label={book.title} checked={pinned.includes(book.isbn)} onChange={(checked) => setPinned((current) => checked ? current.length < 3 ? [...current, book.isbn] : current : current.filter((isbn) => isbn !== book.isbn))} />)}
      </Dialog>
    </Screen>
  );
}
