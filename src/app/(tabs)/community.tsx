import { router } from "expo-router";
import {
  BadgeCheck,
  BookmarkPlus,
  BookPlus,
  ChartBar,
  Flame,
  Globe,
  Heart,
  Image as ImageIcon,
  Lock,
  LucideIcon,
  MessageCircle,
  PenLine,
  Plus,
  Quote,
  Radar,
  Search,
  Sparkles,
  UserPlus,
} from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Serif, T } from "@/components/text";
import {
  Avatar,
  AvatarStack,
  Badge,
  Cover,
  IconButton,
  Segmented,
  StampButton,
} from "@/components/ui";
import { colors } from "@/constants/theme";
import { Group, groups, me, Post, posts } from "@/data/mock";

type Tab = "feed" | "groups" | "following" | "friends";

const card = "rounded-3xl bg-card p-4";

function Stars({ rating }: { rating: number }) {
  return (
    <T size={16} color="#D9A93A" tracking={2}>
      {"★".repeat(rating) + "☆".repeat(5 - rating)}
    </T>
  );
}

function Composer() {
  const actions: { label: string; icon: LucideIcon; color: string }[] = [
    { label: "Photo", icon: ImageIcon, color: "#4F7480" },
    { label: "Book", icon: BookPlus, color: colors.forest },
    { label: "Passage", icon: Quote, color: colors.rust },
    { label: "Poll", icon: ChartBar, color: "#8A6A4F" },
  ];
  return (
    <View className={`${card} gap-3`}>
      <View className="flex-row items-center gap-3">
        <Avatar initials={me.initials} color={me.color} />
        <Pressable
          onPress={() => router.push("/post/new")}
          className="flex-1 rounded-full bg-sand px-4 py-3"
        >
          <T size={14} color={colors.muted}>
            What's on your mind?
          </T>
        </Pressable>
      </View>
      <View className="flex-row justify-between px-1">
        {actions.map(({ label, icon: Icon, color }) => (
          <Pressable
            key={label}
            onPress={() => router.push("/post/new")}
            className="flex-row items-center gap-1.5"
          >
            <Icon size={16} color={color} />
            <T size={13} bold>
              {label}
            </T>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function PostCard({ post }: { post: Post }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const { author } = post;

  return (
    <View className={`${card} gap-3`}>
      <View className="flex-row items-center gap-3">
        {author.square ? (
          <View
            className="h-10 w-10 items-center justify-center rounded-lg"
            style={{ backgroundColor: author.color }}
          >
            <T size={13} bold>
              {author.initials}
            </T>
          </View>
        ) : (
          <Avatar initials={author.initials} color={author.color} />
        )}
        <View className="flex-1">
          <T size={14} numberOfLines={1}>
            <T size={14} bold>
              {author.name}
            </T>
            {author.badge && "  "}
            <T size={14} color={colors.muted}>
              {" " + post.action}
            </T>
          </T>
          <View className="flex-row items-center gap-1">
            {author.badge && <BadgeCheck size={13} color="#C9A23F" />}
            <T size={11} color={colors.muted}>
              {post.time}
              {author.badge && ` · ${author.badge}`}
            </T>
          </View>
        </View>
      </View>

      {post.book ? (
        <View className="flex-row gap-4">
          <Cover title="" color={post.book.color} width={72} showText={false} />
          <View className="flex-1 gap-1">
            <T size={15} bold>
              {post.book.title}
            </T>
            <Stars rating={post.book.rating} />
            <T size={14}>{post.body}</T>
          </View>
        </View>
      ) : (
        <T size={14}>{post.body}</T>
      )}

      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-4">
          <Pressable
            onPress={() => setLiked(!liked)}
            className="flex-row items-center gap-1.5"
          >
            <Heart
              size={18}
              color={liked ? colors.rust : colors.ink}
              fill={liked ? colors.rust : "transparent"}
            />
            <T size={13}>{post.likes + (liked ? 1 : 0)}</T>
          </Pressable>
          <View className="flex-row items-center gap-1.5">
            <MessageCircle size={18} color={colors.ink} />
            <T size={13}>{post.commentCount}</T>
          </View>
        </View>
        {post.book && (
          <StampButton
            label={saved ? "On your list" : "Want to read"}
            icon={BookmarkPlus}
            active={saved}
            onPress={() => setSaved(!saved)}
          />
        )}
      </View>

      {post.comments.length > 0 && (
        <View className="gap-1 border-t border-line pt-3">
          {post.comments.map((c) => (
            <T key={c.name} size={13}>
              <T size={13} bold>
                {c.name}
              </T>
              {" " + c.text}
            </T>
          ))}
          {post.commentCount > post.comments.length && (
            <T size={13} bold color={colors.forest}>
              View all {post.commentCount} comments
            </T>
          )}
        </View>
      )}
    </View>
  );
}

function Feed() {
  return (
    <View className="gap-4">
      <Composer />
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </View>
  );
}

function GroupRow({ group }: { group: Group }) {
  return (
    <Pressable
      onPress={() => router.push(`/group/${group.id}`)}
      className={`${card} flex-row items-center gap-4`}
    >
      <Cover title="" color={group.coverColor} width={52} showText={false} />
      <View className="flex-1 gap-1">
        <View className="flex-row items-center gap-1.5">
          <T size={16} bold numberOfLines={1} style={{ flexShrink: 1 }}>
            {group.name}
          </T>
          {group.isPrivate ? (
            <Lock size={13} color={colors.muted} />
          ) : (
            <Globe size={13} color={colors.muted} />
          )}
          {group.unread > 0 && <Badge count={group.unread} />}
        </View>
        <T size={13} color={colors.muted}>
          Reading {group.reading}
        </T>
        <View className="flex-row items-center gap-2">
          <AvatarStack people={group.members} size={24} />
          <T size={12} color={colors.muted}>
            {group.memberCount} members
          </T>
        </View>
      </View>
      <View className="items-end gap-2">
        <View
          className="rounded-lg px-2 py-0.5"
          style={{
            backgroundColor: group.rank === 1 ? colors.mustard : colors.sand,
          }}
        >
          <T size={12} bold>
            # {group.rank}
          </T>
        </View>
        <View
          className="flex-row items-center gap-1 rounded-lg px-2 py-0.5"
          style={{ backgroundColor: "#F7E3DA" }}
        >
          <Flame size={12} color={colors.rust} />
          <T size={12} color={colors.rust}>
            {group.streak}
          </T>
        </View>
      </View>
    </Pressable>
  );
}

function Groups() {
  return (
    <View className="gap-4">
      <View
        className="gap-3 rounded-3xl p-5"
        style={{ backgroundColor: colors.mustard }}
      >
        <View className="flex-row items-start justify-between">
          <Serif size={24} style={{ flex: 1 }}>
            Looking for a group?
          </Serif>
          <Radar size={24} color={colors.ink} />
        </View>
        <T size={14}>
          Tell us how you read. We'll let you know when a group fits your style.
        </T>
        <View className="self-start">
          <StampButton label="Set up matching" icon={Sparkles} />
        </View>
      </View>

      <View className="mt-2 flex-row items-center justify-between">
        <Serif size={28}>Your groups</Serif>
        <Pressable className="flex-row items-center gap-1">
          <Plus size={18} color={colors.forest} />
          <T size={15} bold color={colors.forest}>
            New
          </T>
        </Pressable>
      </View>
      {groups.map((group) => (
        <GroupRow key={group.id} group={group} />
      ))}
    </View>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <View className={`${card} items-center py-10`}>
      <T size={14} color={colors.muted}>
        {text}
      </T>
    </View>
  );
}

export default function CommunityScreen() {
  const [tab, setTab] = useState<Tab>("feed");

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <ScrollView contentContainerClassName="self-center w-full max-w-[520px] gap-5 px-4 pb-24">
        <View className="flex-row items-center justify-between px-1 pt-2">
          <Serif size={38} style={{ flexShrink: 1 }} numberOfLines={1}>
            Community
          </Serif>
          <View className="flex-row gap-2">
            <IconButton icon={Search} label="Search" />
            <IconButton icon={UserPlus} label="Add friends" filled />
          </View>
        </View>

        <Segmented
          tabs={[
            { key: "feed", label: "Feed" },
            { key: "groups", label: "Groups" },
            { key: "following", label: "Following" },
            { key: "friends", label: "Friends" },
          ]}
          active={tab}
          onChange={setTab}
        />

        {tab === "feed" && <Feed />}
        {tab === "groups" && <Groups />}
        {tab === "following" && (
          <Empty text="Follow readers to see what they're reading." />
        )}
        {tab === "friends" && <Empty text="Add friends to read together." />}
      </ScrollView>

      {tab === "feed" && (
        <Pressable
          accessibilityLabel="New post"
          onPress={() => router.push("/post/new")}
          className="absolute bottom-5 right-5 h-14 w-14 items-center justify-center rounded-2xl"
          style={{
            backgroundColor: colors.rust,
            shadowColor: "#8C3F20",
            shadowOpacity: 1,
            shadowRadius: 0,
            shadowOffset: { width: 0, height: 4 },
            elevation: 4,
          }}
        >
          <PenLine size={24} color={colors.white} />
        </Pressable>
      )}
    </SafeAreaView>
  );
}
