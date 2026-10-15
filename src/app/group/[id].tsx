import { router, useLocalSearchParams } from "expo-router";
import {
  ArrowLeft,
  AudioLines,
  CalendarPlus,
  EyeOff,
  Flame,
  Hash,
  Lock,
  Plus,
  SlidersHorizontal,
  UserPlus,
  Video,
} from "lucide-react-native";
import { ReactNode, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Serif, T } from "@/components/text";
import {
  AvatarStack,
  Badge,
  IconButton,
  StampButton,
  UnderlineTabs,
} from "@/components/ui";
import { colors } from "@/constants/theme";
import { groupDetails, groups } from "@/data/mock";

type Tab = "board" | "channels" | "club";

function SectionLabel({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <View className="flex-row items-center justify-between">
      <T size={11} color={colors.muted} tracking={1.5}>
        {title}
      </T>
      {action}
    </View>
  );
}

function Meeting({
  title,
  when,
  kind,
  going,
}: {
  title: string;
  when: string;
  kind: "video" | "audio";
  going: number;
}) {
  const [rsvp, setRsvp] = useState(false);
  const Icon = kind === "video" ? Video : AudioLines;
  return (
    <View className="flex-row items-center gap-3 rounded-2xl bg-card p-3">
      <View
        className="h-12 w-12 items-center justify-center rounded-xl"
        style={{ backgroundColor: kind === "video" ? "#DCE8EC" : "#E1EAD6" }}
      >
        <Icon size={22} color={kind === "video" ? "#4F7480" : colors.forest} />
      </View>
      <View className="flex-1">
        <T size={14} bold numberOfLines={1}>
          {title}
        </T>
        <T size={11} color={colors.muted} numberOfLines={1}>
          {when} · {kind === "video" ? "Video" : "Audio"} ·{" "}
          {going + (rsvp ? 1 : 0)} going
        </T>
      </View>
      <StampButton
        label={rsvp ? "Going" : "RSVP"}
        active={rsvp}
        onPress={() => setRsvp(!rsvp)}
      />
    </View>
  );
}

export default function GroupScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const group = groups.find((g) => g.id === id);
  const details = groupDetails[id];
  const [tab, setTab] = useState<Tab>("channels");

  if (!group) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-paper">
        <T>Group not found</T>
      </SafeAreaView>
    );
  }

  const members = details?.members ?? group.members;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <ScrollView contentContainerClassName="self-center w-full max-w-[520px] gap-5 px-5 pb-10">
        <View className="flex-row items-center justify-between pt-2">
          <IconButton
            icon={ArrowLeft}
            label="Back"
            onPress={() => router.back()}
          />
          <View className="flex-row gap-2">
            <IconButton icon={UserPlus} label="Invite" />
            <IconButton icon={SlidersHorizontal} label="Group settings" />
          </View>
        </View>

        <View className="gap-2">
          <T size={11} color={colors.muted} tracking={1.5}>
            BOOKWORM GROUP · {group.memberCount} MEMBERS
          </T>
          <Serif size={40}>{group.name}</Serif>
          <View className="flex-row flex-wrap items-center gap-2">
            <AvatarStack people={members} size={30} />
            {group.isPrivate && (
              <View className="flex-row items-center gap-1 rounded-full bg-sand px-2.5 py-1">
                <Lock size={12} color={colors.ink} />
                <T size={11} tracking={1}>
                  PRIVATE
                </T>
              </View>
            )}
            <View
              className="flex-row items-center gap-1 rounded-full px-2.5 py-1"
              style={{ backgroundColor: "#F7E3DA" }}
            >
              <Flame size={12} color={colors.rust} />
              <T size={11} color={colors.rust} tracking={1}>
                {group.streak} DAY STREAK
              </T>
            </View>
          </View>
        </View>

        <UnderlineTabs
          tabs={[
            { key: "board", label: "Board" },
            {
              key: "channels",
              label: "Channels",
              count: details?.channels.length,
            },
            { key: "club", label: "Book club" },
          ]}
          active={tab}
          onChange={setTab}
        />

        {tab === "channels" && details ? (
          <View className="gap-6">
            <View className="gap-3">
              <SectionLabel
                title="UPCOMING MEETINGS"
                action={
                  <Pressable className="flex-row items-center gap-1">
                    <CalendarPlus size={15} color={colors.forest} />
                    <T size={13} bold color={colors.forest}>
                      Schedule
                    </T>
                  </Pressable>
                }
              />
              {details.meetings.map((m) => (
                <Meeting key={m.id} {...m} />
              ))}
            </View>

            <View className="gap-1">
              <SectionLabel
                title="TEXT CHANNELS"
                action={<Plus size={18} color={colors.muted} />}
              />
              {details.channels.map((c) => {
                const Icon = c.spoilers ? EyeOff : Hash;
                return (
                  <Pressable
                    key={c.name}
                    className="flex-row items-center gap-3 py-2.5"
                  >
                    <Icon
                      size={18}
                      color={c.unread ? colors.ink : colors.muted}
                    />
                    <T
                      size={16}
                      bold={c.unread > 0}
                      color={c.unread ? colors.ink : colors.muted}
                      style={{ flex: 1 }}
                    >
                      {c.name}
                    </T>
                    {c.unread > 0 && <Badge count={c.unread} />}
                  </Pressable>
                );
              })}
            </View>

            <View className="gap-1">
              <SectionLabel
                title="AUDIO ROOMS"
                action={<Plus size={18} color={colors.muted} />}
              />
              {details.rooms.map((room) => (
                <Pressable
                  key={room.name}
                  className="flex-row items-center gap-3 py-2.5"
                >
                  <AudioLines size={18} color={colors.muted} />
                  <View className="flex-1 gap-1">
                    <T size={16}>{room.name}</T>
                    <View className="flex-row items-center gap-2">
                      <AvatarStack people={room.here} size={20} />
                      <T size={12} color={colors.rust}>
                        {room.here.length} in now
                      </T>
                    </View>
                  </View>
                  <View
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: colors.rust }}
                  />
                </Pressable>
              ))}
            </View>
          </View>
        ) : (
          <View className="items-center rounded-3xl bg-card py-10">
            <T size={14} color={colors.muted}>
              Nothing here yet.
            </T>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
