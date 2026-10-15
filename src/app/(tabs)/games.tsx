import { Brain } from "lucide-react-native";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Serif, T } from "@/components/text";
import { colors } from "@/constants/theme";

export default function GamesScreen() {
  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <View className="w-full max-w-[520px] gap-6 self-center px-5 pt-2">
        <Serif size={42}>Games</Serif>
        <View className="items-center gap-3 rounded-3xl bg-card p-8">
          <Brain size={40} color={colors.forest} />
          <Serif size={22}>Coming soon</Serif>
          <T size={14} color={colors.muted} style={{ textAlign: "center" }}>
            Book trivia and reading challenges with your groups.
          </T>
        </View>
      </View>
    </SafeAreaView>
  );
}
