import { router } from "expo-router";
import {
  BookPlus,
  ChartBar,
  ChevronDown,
  Globe,
  ImagePlus,
  LucideIcon,
  Quote,
  Send,
  X,
} from "lucide-react-native";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import Svg, { Circle } from "react-native-svg";
import { SafeAreaView } from "react-native-safe-area-context";

import { T } from "@/components/text";
import { Avatar } from "@/components/ui";
import { colors, fonts } from "@/constants/theme";
import { me } from "@/data/mock";

const MAX_LENGTH = 500;

/** A ring that fills up as the post gets closer to the length limit. */
function LengthRing({ used }: { used: number }) {
  const r = 8;
  const circumference = 2 * Math.PI * r;
  const near = MAX_LENGTH - used <= 50;
  return (
    <Svg width={20} height={20} viewBox="0 0 20 20">
      <Circle
        cx={10}
        cy={10}
        r={r}
        stroke={colors.line}
        strokeWidth={2.5}
        fill="none"
      />
      <Circle
        cx={10}
        cy={10}
        r={r}
        stroke={near ? colors.rust : colors.forest}
        strokeWidth={2.5}
        fill="none"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - used / MAX_LENGTH)}
        strokeLinecap="round"
        transform="rotate(-90 10 10)"
      />
    </Svg>
  );
}

export default function NewPostScreen() {
  const [text, setText] = useState("");
  const canPost = text.trim().length > 0;

  const extras: {
    label: string;
    icon: LucideIcon;
    tint: string;
    color: string;
  }[] = [
    { label: "Photo", icon: ImagePlus, tint: "#DCE8EC", color: "#4F7480" },
    { label: "Book", icon: BookPlus, tint: "#E1EAD6", color: colors.forest },
    { label: "Passage", icon: Quote, tint: "#F7E3DA", color: colors.rust },
    { label: "Poll", icon: ChartBar, tint: "#EFE6D6", color: "#8A6A4F" },
  ];

  return (
    <SafeAreaView className="flex-1 bg-paper">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View className="flex-row items-center justify-between px-4 py-2">
          <Pressable
            accessibilityLabel="Close"
            onPress={() => router.back()}
            className="h-10 w-10 items-center justify-center rounded-full bg-sand"
          >
            <X size={20} color={colors.ink} />
          </Pressable>
          <T size={17} bold>
            New post
          </T>
          <Pressable
            disabled={!canPost}
            onPress={() => router.back()}
            className="flex-row items-center gap-1.5 rounded-full px-4 py-2"
            style={{ backgroundColor: canPost ? colors.forest : colors.sand }}
          >
            <Send size={15} color={canPost ? colors.white : colors.muted} />
            <T size={14} bold color={canPost ? colors.white : colors.muted}>
              Post
            </T>
          </Pressable>
        </View>

        <View className="flex-row gap-3 px-4 pt-3">
          <Avatar initials={me.initials} color={me.color} size={44} />
          <View className="gap-1.5">
            <T size={15} bold>
              {me.name}
            </T>
            <Pressable
              className="flex-row items-center gap-1.5 self-start rounded-full border px-2.5 py-1"
              style={{ backgroundColor: "#E1EAD6", borderColor: "#B9CDA4" }}
            >
              <Globe size={14} color={colors.forest} />
              <T size={13} bold>
                Everyone
              </T>
              <ChevronDown size={14} color={colors.ink} />
            </Pressable>
          </View>
        </View>

        <TextInput
          autoFocus
          multiline
          maxLength={MAX_LENGTH}
          value={text}
          onChangeText={setText}
          placeholder="What's on your mind?"
          placeholderTextColor={colors.muted}
          className="flex-1 px-4 pt-4"
          style={{
            fontFamily: fonts.type,
            fontSize: 18,
            color: colors.ink,
            textAlignVertical: "top",
            outlineWidth: 0,
          }}
        />

        <View className="gap-3 border-t border-line bg-card px-4 pb-3 pt-3">
          <View className="flex-row items-center justify-between">
            <T size={11} color={colors.muted} tracking={1.5}>
              ADD TO YOUR POST
            </T>
            <View className="flex-row items-center gap-1.5">
              <LengthRing used={text.length} />
              <T size={12} color={colors.muted}>
                {MAX_LENGTH - text.length}
              </T>
            </View>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2"
          >
            {extras.map(({ label, icon: Icon, tint, color }) => (
              <Pressable
                key={label}
                className="flex-row items-center gap-2 rounded-full border border-line bg-paper py-1.5 pl-1.5 pr-4"
              >
                <View
                  className="h-8 w-8 items-center justify-center rounded-full"
                  style={{ backgroundColor: tint }}
                >
                  <Icon size={16} color={color} />
                </View>
                <T size={14} bold>
                  {label}
                </T>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
