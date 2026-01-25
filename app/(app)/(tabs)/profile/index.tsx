import { client } from "@/lib/cleint";
import { formatDuration } from "@/lib/utils";
import { useAuth, useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { defineQuery } from "groq";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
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
    date
  }
`);

interface WorkoutStats {
  totalWorkouts: number;
  totalTime: number;
  avgDuration: number;
  daysSinceJoining: number;
}

export default function Profile() {
  const { user } = useUser();
  const { signOut } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<WorkoutStats>({
    totalWorkouts: 0,
    totalTime: 0,
    avgDuration: 0,
    daysSinceJoining: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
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

        // Calculate days since joining
        const createdAt = user.createdAt
          ? new Date(user.createdAt)
          : new Date();
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - createdAt.getTime());
        const daysSinceJoining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        setStats({ totalWorkouts, totalTime, avgDuration, daysSinceJoining });
      } catch (error) {
        console.error("Error fetching profile stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user?.id]);

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace("/sign-in");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const formatMemberSince = () => {
    if (!user?.createdAt) return "Member";
    const date = new Date(user.createdAt);
    return `Member since ${date.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    })}`;
  };

  const userName =
    user?.fullName || user?.firstName || user?.username || "User";
  const userEmail =
    user?.primaryEmailAddress?.emailAddress ||
    user?.emailAddresses?.[0]?.emailAddress ||
    "";

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />
        <View className="w-16 h-16 rounded-full bg-orange-100 items-center justify-center mb-4">
          <ActivityIndicator size={"large"} color={"#F97316"} />
        </View>
        <Text className="text-gray-500">Loading profile...</Text>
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
        {/* Header */}
        <View className="px-6 pt-4 pb-4">
          <Text className="text-2xl font-bold text-gray-900">Profile</Text>
          <Text className="text-gray-500 mt-1">
            Manage your account and stats
          </Text>
        </View>

        {/* User Info Card */}
        <View className="px-6">
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
            <View className="flex-row items-center">
              {user?.imageUrl ? (
                <Image
                  source={{ uri: user.imageUrl }}
                  className="w-16 h-16 rounded-full mr-4"
                />
              ) : (
                <View className="w-16 h-16 rounded-full bg-orange-500 items-center justify-center mr-4">
                  <Text className="text-white text-2xl font-bold">
                    {userName.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              <View className="flex-1">
                <Text className="text-xl font-bold text-gray-900">
                  {userName}
                </Text>
                <Text className="text-gray-500 text-sm mt-0.5">
                  {userEmail}
                </Text>
                <Text className="text-gray-400 text-xs mt-1">
                  {formatMemberSince()}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Fitness Stats Section */}
        <View className="px-6 mt-6">
          <Text className="text-gray-500 font-semibold text-sm mb-3 uppercase tracking-wider">
            Your Fitness Stats
          </Text>
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
            {/* Stats Row */}
            <View className="flex-row mb-4">
              <View className="flex-1 items-center">
                <Text className="text-3xl font-bold text-orange-500">
                  {stats.totalWorkouts}
                </Text>
                <Text className="text-gray-400 text-xs mt-1">Total</Text>
                <Text className="text-gray-400 text-xs">Workouts</Text>
              </View>
              <View className="w-px bg-gray-100" />
              <View className="flex-1 items-center">
                <Text className="text-3xl font-bold text-orange-500">
                  {stats.totalTime > 0 ? formatDuration(stats.totalTime) : "0m"}
                </Text>
                <Text className="text-gray-400 text-xs mt-1">Total</Text>
                <Text className="text-gray-400 text-xs">Time</Text>
              </View>
              <View className="w-px bg-gray-100" />
              <View className="flex-1 items-center">
                <Text className="text-3xl font-bold text-orange-500">
                  {stats.daysSinceJoining}
                </Text>
                <Text className="text-gray-400 text-xs mt-1">Days</Text>
                <Text className="text-gray-400 text-xs">Since Joining</Text>
              </View>
            </View>

            {/* Average Duration */}
            <View className="pt-4 border-t border-gray-100">
              <View className="flex-row items-center justify-between">
                <Text className="text-gray-500">Average workout duration:</Text>
                <Text className="text-gray-900 font-bold">
                  {stats.avgDuration > 0
                    ? formatDuration(stats.avgDuration)
                    : "—"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Sign Out Button */}
        <View className="px-6 mt-6">
          <TouchableOpacity
            className="bg-red-500 rounded-2xl py-4 flex-row items-center justify-center"
            onPress={handleSignOut}
            activeOpacity={0.9}
          >
            <Ionicons name="log-out-outline" size={20} color="#FFF" />
            <Text className="text-white font-bold text-lg ml-2">Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
