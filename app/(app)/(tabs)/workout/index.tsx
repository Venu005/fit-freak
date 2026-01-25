import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { StatusBar, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Workout() {
  const router = useRouter();
  const startWorkout = () => {
    router.push("/(app)/(tabs)/workout/active-workout");
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

      {/* Header */}
      <View className="px-6 pt-4 pb-6">
        <Text className="text-3xl font-bold text-gray-900 mb-2">
          Ready to Train?
        </Text>
        <Text className="text-lg text-gray-500">
          Start your workout session
        </Text>
      </View>

      <View className="flex-1 px-4">
        {/* Start Workout Card */}
        <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
          <View className="flex-row items-center justify-between mb-6">
            <View className="flex-row items-center">
              <View className="w-14 h-14 bg-orange-100 rounded-2xl items-center justify-center mr-4">
                <Ionicons name="fitness" size={28} color="#F97316" />
              </View>
              <View>
                <Text className="text-xl font-bold text-gray-900">
                  Start Workout
                </Text>
                <Text className="text-gray-500 mt-0.5">
                  Begin your training session
                </Text>
              </View>
            </View>
            <View className="bg-emerald-100 px-3 py-1.5 rounded-full">
              <Text className="text-emerald-600 font-bold text-sm">Ready</Text>
            </View>
          </View>

          {/* Start Button */}
          <TouchableOpacity
            onPress={startWorkout}
            activeOpacity={0.9}
            className="rounded-3xl overflow-hidden"
          >
            <LinearGradient
              colors={["#22C55E", "#16A34A"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              className="py-4 items-center justify-center"
            >
              <View className="flex-row items-center">
                <Ionicons
                  name="play"
                  size={22}
                  color={"white"}
                  style={{ marginRight: 8 }}
                />
                <Text className="text-white font-bold text-lg">
                  Start Workout
                </Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Tips Section */}
        <View className="mt-6">
          <Text className="text-gray-500 font-semibold text-sm mb-3 uppercase tracking-wider px-2">
            Quick Tips
          </Text>

          <View className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-3">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-xl bg-blue-100 items-center justify-center mr-3">
                <Ionicons name="add-circle" size={22} color="#3B82F6" />
              </View>
              <View className="flex-1">
                <Text className="text-gray-900 font-semibold">
                  Add Exercises
                </Text>
                <Text className="text-gray-500 text-sm mt-0.5">
                  Browse and add exercises to your workout
                </Text>
              </View>
            </View>
          </View>

          <View className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-3">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-xl bg-emerald-100 items-center justify-center mr-3">
                <Ionicons name="checkmark-circle" size={22} color="#22C55E" />
              </View>
              <View className="flex-1">
                <Text className="text-gray-900 font-semibold">Track Sets</Text>
                <Text className="text-gray-500 text-sm mt-0.5">
                  Log weight and reps for each set
                </Text>
              </View>
            </View>
          </View>

          <View className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-xl bg-orange-100 items-center justify-center mr-3">
                <Ionicons name="save" size={22} color="#F97316" />
              </View>
              <View className="flex-1">
                <Text className="text-gray-900 font-semibold">
                  Save Progress
                </Text>
                <Text className="text-gray-500 text-sm mt-0.5">
                  Your workout is saved to history
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
