import { client } from "@/lib/cleint";
import { formatDuration } from "@/lib/utils";
import { useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { defineQuery } from "groq";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Query to get workout stats for a user
const getWorkoutStatsQuery = defineQuery(`
  *[_type == "workout" && userId == $userId] {
    duration,
    exercises
  }
`);

// Query to get the last workout
const getLastWorkoutQuery = defineQuery(`
  *[_type == "workout" && userId == $userId] | order(date desc)[0] {
    _id,
    date,
    duration,
    exercises[] {
      exercise-> {
        _id,
        name
      },
      sets
    }
  }
`);

interface WorkoutStats {
  totalWorkouts: number;
  totalTime: number;
  avgDuration: number;
}

interface LastWorkout {
  _id: string;
  date: string;
  duration: number;
  exercises:
    | {
        exercise: { _id: string; name: string } | null;
        sets: unknown[] | null;
      }[]
    | null;
}

export default function HomePage() {
  const { user } = useUser();
  const router = useRouter();
  const [stats, setStats] = useState<WorkoutStats>({
    totalWorkouts: 0,
    totalTime: 0,
    avgDuration: 0,
  });
  const [lastWorkout, setLastWorkout] = useState<LastWorkout | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.id) return;

      try {
        setLoading(true);

        const workouts = await client.fetch(getWorkoutStatsQuery, {
          userId: user.id,
        });

        const totalWorkouts = workouts.length;
        const totalTime = workouts.reduce(
          (acc: number, w: { duration?: number }) => acc + (w.duration || 0),
          0,
        );
        const avgDuration =
          totalWorkouts > 0 ? Math.round(totalTime / totalWorkouts) : 0;

        setStats({ totalWorkouts, totalTime, avgDuration });

        const lastWorkoutData = await client.fetch(getLastWorkoutQuery, {
          userId: user.id,
        });
        setLastWorkout(lastWorkoutData);
      } catch (error) {
        console.error("Error fetching home data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.id]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const dateOnly = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );
    const todayOnly = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );
    const yesterdayOnly = new Date(
      yesterday.getFullYear(),
      yesterday.getMonth(),
      yesterday.getDate(),
    );

    if (dateOnly.getTime() === todayOnly.getTime()) {
      return "Today";
    } else if (dateOnly.getTime() === yesterdayOnly.getTime()) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      });
    }
  };

  const userName = user?.firstName || user?.username || "User";

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />
        <View className="w-16 h-16 rounded-full bg-orange-100 items-center justify-center mb-4">
          <ActivityIndicator size={"large"} color={"#F97316"} />
        </View>
        <Text className="text-gray-500">Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Section */}
        <View className="px-6 pt-4 pb-6">
          <Text className="text-gray-500 text-base">Welcome back,</Text>
          <Text className="text-3xl font-bold text-gray-900 mt-1">
            {userName}! 💪
          </Text>
        </View>

        {/* Stats Section */}
        <View className="px-6">
          <Text className="text-gray-500 font-semibold text-sm mb-3 uppercase tracking-wider">
            Your Stats
          </Text>
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
            <View className="flex-row">
              <View className="flex-1 items-center">
                <Text className="text-2xl font-bold text-orange-500">
                  {stats.totalWorkouts}
                </Text>
                <Text className="text-gray-400 text-xs mt-1">Total</Text>
                <Text className="text-gray-400 text-xs">Workouts</Text>
              </View>
              <View className="w-px bg-gray-100" />
              <View className="flex-1 items-center">
                <Text className="text-2xl font-bold text-orange-500">
                  {stats.totalTime > 0 ? formatDuration(stats.totalTime) : "0m"}
                </Text>
                <Text className="text-gray-400 text-xs mt-1">Total</Text>
                <Text className="text-gray-400 text-xs">Time</Text>
              </View>
              <View className="w-px bg-gray-100" />
              <View className="flex-1 items-center">
                <Text className="text-2xl font-bold text-orange-500">
                  {stats.avgDuration > 0
                    ? formatDuration(stats.avgDuration)
                    : "—"}
                </Text>
                <Text className="text-gray-400 text-xs mt-1">Average</Text>
                <Text className="text-gray-400 text-xs">Duration</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Quick Actions Section */}
        <View className="px-6 mt-6">
          <Text className="text-gray-500 font-semibold text-sm mb-3 uppercase tracking-wider">
            Quick Actions
          </Text>

          {/* Start Workout Button */}
          <TouchableOpacity
            onPress={() => router.push("/(app)/(tabs)/workout")}
            activeOpacity={0.9}
            className="rounded-3xl overflow-hidden mb-4"
          >
            <LinearGradient
              colors={["#22C55E", "#16A34A"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              className="p-5 flex-row items-center"
            >
              <View className="w-14 h-14 rounded-2xl bg-white/20 items-center justify-center mr-4">
                <Ionicons name="play" size={28} color="#FFF" />
              </View>
              <View className="flex-1">
                <Text className="text-white font-bold text-xl">
                  Start Workout
                </Text>
                <Text className="text-orange-100 text-sm mt-1">
                  Begin your training session
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color="#FFF" />
            </LinearGradient>
          </TouchableOpacity>

          {/* Quick Links */}
          <View className="flex-row">
            <TouchableOpacity
              className="flex-1 bg-white rounded-3xl p-4 mr-2 items-center border border-gray-100 shadow-sm"
              onPress={() => router.push("/(app)/(tabs)/history")}
              activeOpacity={0.8}
            >
              <View className="w-12 h-12 rounded-2xl bg-orange-50 items-center justify-center mb-3">
                <Ionicons name="time-outline" size={24} color="#F97316" />
              </View>
              <Text className="text-gray-900 font-semibold text-sm">
                Workout
              </Text>
              <Text className="text-gray-400 text-sm">History</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-1 bg-white rounded-3xl p-4 ml-2 items-center border border-gray-100 shadow-sm"
              onPress={() => router.push("/(app)/(tabs)/exercise")}
              activeOpacity={0.8}
            >
              <View className="w-12 h-12 rounded-2xl bg-orange-50 items-center justify-center mb-3">
                <Ionicons name="barbell-outline" size={24} color="#F97316" />
              </View>
              <Text className="text-gray-900 font-semibold text-sm">
                Browse
              </Text>
              <Text className="text-gray-400 text-sm">Exercises</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Last Workout Section */}
        <View className="px-6 mt-6">
          <Text className="text-gray-500 font-semibold text-sm mb-3 uppercase tracking-wider">
            Last Workout
          </Text>

          {lastWorkout ? (
            <TouchableOpacity
              className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm"
              onPress={() =>
                router.push(`/(app)/(tabs)/history/${lastWorkout._id}`)
              }
              activeOpacity={0.8}
            >
              <View className="flex-row items-center justify-between mb-3">
                <View>
                  <Text className="text-xl font-bold text-gray-900">
                    {formatDate(lastWorkout.date)}
                  </Text>
                  <View className="flex-row items-center mt-1">
                    <Ionicons name="time-outline" size={14} color="#9CA3AF" />
                    <Text className="text-gray-400 text-sm ml-1">
                      {formatDuration(lastWorkout.duration || 0)}
                    </Text>
                  </View>
                </View>
                <View className="w-12 h-12 rounded-full bg-orange-100 items-center justify-center">
                  <Ionicons name="chevron-forward" size={22} color="#F97316" />
                </View>
              </View>

              <View className="pt-3 border-t border-gray-100">
                <Text className="text-gray-500 text-sm">
                  {lastWorkout.exercises?.length || 0} exercise
                  {(lastWorkout.exercises?.length || 0) !== 1 ? "s" : ""} •{" "}
                  {lastWorkout.exercises?.reduce(
                    (acc, ex) => acc + (ex.sets?.length || 0),
                    0,
                  ) || 0}{" "}
                  sets
                </Text>
              </View>
            </TouchableOpacity>
          ) : (
            <View className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm items-center">
              <View className="w-16 h-16 rounded-full bg-gray-100 items-center justify-center mb-4">
                <Ionicons name="fitness-outline" size={32} color="#9CA3AF" />
              </View>
              <Text className="text-gray-500 text-center">
                No workouts yet. Start your first one!
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
