import { router } from "expo-router";
import { BottomTabBarProps, Tabs } from "expo-router/tabs";
import {
  Brain,
  House,
  Library,
  LucideIcon,
  ScanLine,
  Users,
} from "lucide-react-native";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { T } from "@/components/text";
import { Badge } from "@/components/ui";
import { colors } from "@/constants/theme";

const TABS: Record<
  string,
  { label: string; icon: LucideIcon; badge?: number }
> = {
  index: { label: "Home", icon: House },
  library: { label: "Library", icon: Library },
  community: { label: "Community", icon: Users, badge: 15 },
  games: { label: "Games", icon: Brain },
};

function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  const tab = (index: number) => {
    const route = state.routes[index];
    const { label, icon: Icon, badge } = TABS[route.name];
    const focused = state.index === index;
    const color = focused ? colors.forestDark : colors.muted;
    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        onPress={() => navigation.navigate(route.name)}
        className="flex-1 items-center gap-1"
      >
        <View>
          <Icon size={24} color={color} strokeWidth={focused ? 2.2 : 1.8} />
          {badge !== undefined && (
            <View className="absolute -right-3 -top-2">
              <Badge count={badge} />
            </View>
          )}
        </View>
        <T size={11} bold={focused} color={color}>
          {label}
        </T>
      </Pressable>
    );
  };

  return (
    <View
      className="flex-row items-end border-t border-line bg-card px-2 pt-3"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
    >
      {tab(0)}
      {tab(1)}
      <View className="flex-1 items-center">
        <Pressable
          accessibilityLabel="Scan a book"
          onPress={() => router.push("/scan")}
          className="-mt-10 h-16 w-16 items-center justify-center rounded-2xl"
          style={{
            backgroundColor: colors.forest,
            shadowColor: colors.forestDark,
            shadowOpacity: 1,
            shadowRadius: 0,
            shadowOffset: { width: 0, height: 4 },
            elevation: 4,
          }}
        >
          <ScanLine size={28} color={colors.white} />
        </Pressable>
      </View>
      {tab(2)}
      {tab(3)}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.paper },
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="library" />
      <Tabs.Screen name="community" />
      <Tabs.Screen name="games" />
    </Tabs>
  );
}
