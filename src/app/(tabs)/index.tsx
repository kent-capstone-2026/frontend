import { router } from "expo-router";
import { Bell, Video } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CurrentlyReading } from "@/components/currently-reading";
import { Serif, T } from "@/components/text";
import { IconButton } from "@/components/ui";
import { colors } from "@/constants/theme";
import { books, groupDetails, groups, me } from "@/data/mock";

export default function HomeScreen() {
  const current = books.find((b) => b.shelf === "reading");
  const group = groups[0];
  const meeting = groupDetails[group.id]?.meetings[0];

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <ScrollView contentContainerClassName="self-center w-full max-w-[520px] gap-6 px-5 pb-10">
        <View className="flex-row items-center justify-between pt-2">
          <View>
            <T size={13} color={colors.muted}>
              Good evening,
            </T>
            <Serif size={36}>{me.name.split(" ")[0]}</Serif>
          </View>
          <IconButton icon={Bell} label="Notifications" />
        </View>

        {current && <CurrentlyReading book={current} />}

        {meeting && (
          <View className="gap-3">
            <Serif size={24}>Coming up</Serif>
            <Pressable
              onPress={() => router.push(`/group/${group.id}`)}
              className="flex-row items-center gap-3 rounded-2xl bg-card p-4"
            >
              <View
                className="h-12 w-12 items-center justify-center rounded-xl"
                style={{ backgroundColor: "#DCE8EC" }}
              >
                <Video size={22} color="#4F7480" />
              </View>
              <View className="flex-1">
                <T size={15} bold>
                  {meeting.title}
                </T>
                <T size={12} color={colors.muted}>
                  {group.name} · {meeting.when}
                </T>
              </View>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
