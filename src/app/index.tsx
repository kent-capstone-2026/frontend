import { Pressable, Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-white dark:bg-black">
      <Text className="text-xl font-bold text-blue-500">hello </Text>
      <Pressable onPress={(_e) => {console.log("HETsrio")}}><Text className="text-blue-500">Press ME</Text></Pressable>
    </View>
  );
}
