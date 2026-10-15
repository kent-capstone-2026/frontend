import { LucideIcon } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { Serif, T } from "@/components/text";
import { colors } from "@/constants/theme";

export function Avatar({
  initials,
  color,
  size = 40,
}: {
  initials: string;
  color: string;
  size?: number;
}) {
  return (
    <View
      className="items-center justify-center rounded-full border-2 border-card"
      style={{ width: size, height: size, backgroundColor: color }}
    >
      <T size={size * 0.3} bold tracking={-0.5}>
        {initials}
      </T>
    </View>
  );
}

/** A row of overlapping avatars. */
export function AvatarStack({
  people,
  size = 26,
}: {
  people: { initials: string; color: string }[];
  size?: number;
}) {
  return (
    <View className="flex-row">
      {people.map((p, i) => (
        <View
          key={p.initials + i}
          style={{ marginLeft: i === 0 ? 0 : -size / 3 }}
        >
          <Avatar initials={p.initials} color={p.color} size={size} />
        </View>
      ))}
    </View>
  );
}

export function IconButton({
  icon: Icon,
  onPress,
  filled,
  label,
}: {
  icon: LucideIcon;
  onPress?: () => void;
  filled?: boolean;
  label: string;
}) {
  return (
    <Pressable
      accessibilityLabel={label}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full"
      style={{ backgroundColor: filled ? colors.forest : colors.sand }}
    >
      <Icon size={20} color={filled ? colors.white : colors.ink} />
    </Pressable>
  );
}

/** Small rounded count, like unread messages. */
export function Badge({
  count,
  color = colors.rust,
}: {
  count: number;
  color?: string;
}) {
  return (
    <View
      className="min-w-[22px] items-center justify-center rounded-full px-1.5"
      style={{ backgroundColor: color, height: 22 }}
    >
      <T size={12} bold color={colors.white}>
        {count}
      </T>
    </View>
  );
}

/**
 * A plain colored book cover with the title and author printed on it,
 * used until we have real cover images.
 */
export function Cover({
  title,
  author,
  color,
  width,
  showText = true,
}: {
  title: string;
  author?: string;
  color: string;
  width: number;
  showText?: boolean;
}) {
  const height = width * 1.45;
  return (
    <View
      className="overflow-hidden rounded-md"
      style={{
        width,
        height,
        backgroundColor: color,
        shadowColor: "#000",
        shadowOpacity: 0.18,
        shadowRadius: 4,
        shadowOffset: { width: 2, height: 3 },
        elevation: 3,
      }}
    >
      {/* Spine shadow */}
      <View
        className="absolute bottom-0 left-0 top-0"
        style={{ width: width * 0.06, backgroundColor: "rgba(0,0,0,0.15)" }}
      />
      {showText && (
        <View className="flex-1 justify-between p-3 pl-4">
          <Serif size={width * 0.11} color={colors.white} numberOfLines={3}>
            {title}
          </Serif>
          {author && (
            <View
              className="border-t pt-1.5"
              style={{ borderColor: "rgba(255,255,255,0.5)" }}
            >
              <T
                size={width * 0.07}
                color={colors.white}
                tracking={1}
                numberOfLines={1}
              >
                {author.toUpperCase()}
              </T>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

/** Underlined text tabs, e.g. All / Want to read / Finished. */
export function UnderlineTabs<K extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { key: K; label: string; count?: number }[];
  active: K;
  onChange: (key: K) => void;
}) {
  return (
    <View className="flex-row border-b border-line">
      {tabs.map((tab) => {
        const selected = tab.key === active;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange(tab.key)}
            className="mr-6 pb-2"
            style={{
              borderBottomWidth: 2,
              borderColor: selected ? colors.ink : "transparent",
              marginBottom: -1,
            }}
          >
            <T
              size={15}
              bold={selected}
              color={selected ? colors.ink : colors.muted}
            >
              {tab.label}
              {tab.count !== undefined && (
                <T size={13} color={colors.muted}>
                  {"  " + tab.count}
                </T>
              )}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Pill-shaped segmented control, e.g. Feed / Groups / Following / Friends. */
export function Segmented<K extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { key: K; label: string }[];
  active: K;
  onChange: (key: K) => void;
}) {
  return (
    <View className="flex-row rounded-full bg-sand p-1">
      {tabs.map((tab) => {
        const selected = tab.key === active;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange(tab.key)}
            className="flex-1 items-center rounded-full py-2.5"
            style={{ backgroundColor: selected ? colors.card : "transparent" }}
          >
            <T size={14} bold color={selected ? colors.ink : colors.muted}>
              {tab.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Outlined button with a hard offset shadow, like "Want to read" and "RSVP". */
export function StampButton({
  label,
  icon: Icon,
  onPress,
  active,
}: {
  label: string;
  icon?: LucideIcon;
  onPress?: () => void;
  active?: boolean;
}) {
  const fg = active ? colors.white : colors.ink;
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center gap-2 rounded-full border-2 border-ink px-4 py-2"
      style={{
        backgroundColor: active ? colors.ink : colors.card,
        shadowColor: colors.ink,
        shadowOpacity: 1,
        shadowRadius: 0,
        shadowOffset: { width: 0, height: 3 },
        elevation: 2,
      }}
    >
      {Icon && <Icon size={16} color={fg} />}
      <T size={14} bold color={fg}>
        {label}
      </T>
    </Pressable>
  );
}
