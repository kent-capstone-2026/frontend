import { Children, ReactNode } from "react";
import { Text, TextProps } from "react-native";

import { colors, fonts } from "@/constants/theme";

// Typewriters struck some letters lighter than others. Drawing every lowercase
// "e" a bit smaller than its neighbours gives text that slightly uneven, typed look.
const E_SCALE = 0.8;

function shrinkEs(node: ReactNode, size: number): ReactNode {
  if (typeof node === "number") node = String(node);
  if (typeof node !== "string") return node;
  return node.split(/(e)/).map((part, i) =>
    i % 2 === 1 ? (
      <Text key={i} style={{ fontSize: size * E_SCALE }}>
        {part}
      </Text>
    ) : (
      part
    ),
  );
}

type Props = TextProps & {
  size?: number;
  color?: string;
  bold?: boolean;
  tracking?: number;
};

/** Typewriter text. Use for everything except big headings. */
export function T({
  size = 14,
  color = colors.ink,
  bold,
  tracking,
  style,
  children,
  ...props
}: Props) {
  return (
    <Text
      {...props}
      style={[
        {
          fontFamily: bold ? fonts.typeBold : fonts.type,
          fontSize: size,
          lineHeight: Math.round(size * 1.4),
          letterSpacing: tracking,
          color,
        },
        style,
      ]}
    >
      {Children.map(children, (child) => shrinkEs(child, size))}
    </Text>
  );
}

/** Serif display text for screen titles, headings and book titles. */
export function Serif({
  size = 28,
  color = colors.ink,
  style,
  ...props
}: Omit<Props, "bold" | "tracking">) {
  return (
    <Text
      {...props}
      style={[
        {
          fontFamily: fonts.serif,
          fontSize: size,
          lineHeight: Math.round(size * 1.15),
          color,
        },
        style,
      ]}
    />
  );
}
