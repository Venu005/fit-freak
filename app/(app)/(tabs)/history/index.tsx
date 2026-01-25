import { client } from "@/lib/cleint";
import { GetWorkoutsForUserQueryResult } from "@/lib/sanity.types";
import { formatDuration } from "@/lib/utils";
import { useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { defineQuery } from "groq";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Query to get all workouts for a specific user, ordered by date (newest first)
export const getWorkoutsForUserQuery = defineQuery(`
  *[_type == "workout" && userId == $userId] | order(date desc) {
    _id,
    date,
    duration,
    exercises[] {
      exercise-> {
        _id,
        name,
        difficulty
      },
      sets[] {
        reps,
        weight,
        weightUnit,
        _type,
        _key
      },
      _type,
      _key,
    }
  }
`);

type Workout = GetWorkoutsForUserQueryResult[number];

export default function HistoryIndex() {
  const { user } = useUser();
  const router = useRouter();

  const [previousWorkouts, setPreviousWorkouts] =
    useState<GetWorkoutsForUserQueryResult>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const { refresh } = useLocalSearchParams();

  const fetchWorkouts = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const results = await client.fetch(getWorkoutsForUserQuery, {
        userId: user.id,
      });
      setPreviousWorkouts(results);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchWorkouts();
  }, [user?.id]);

  useEffect(() => {
    if (refresh === "true") {
      fetchWorkouts();
      router.replace("/(app)/(tabs)/history");
    }
  }, [refresh]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchWorkouts();
  };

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

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatWorkoutDuration = (seconds?: number) => {
    if (!seconds) return "—";
    return formatDuration(seconds);
  };

  const getTotalWeight = (workout: Workout) => {
    let total = 0;
    workout.exercises?.forEach((ex) => {
      ex.sets?.forEach((set) => {
        if (set.weight && set.reps) {
          total += set.weight * set.reps;
        }
      });
    });
    return total;
  };

  const renderWorkoutCard = ({ item }: { item: Workout }) => {
    const exerciseCount = item.exercises?.length || 0;
    const totalSets =
      item.exercises?.reduce((acc, ex) => acc + (ex.sets?.length || 0), 0) || 0;
    const totalWeight = getTotalWeight(item);
    const exerciseNames = item.exercises
      ?.slice(0, 3)
      .map((ex) => ex.exercise?.name)
      .filter(Boolean)
      .join(" • ");

    return (
      <TouchableOpacity
        className="mb-3 rounded-2xl overflow-hidden"
        onPress={() => router.push(`/(app)/(tabs)/history/${item._id}`)}
        activeOpacity={0.8}
      >
        <View className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
          {/* Header Row */}
          <View className="flex-row justify-between items-start">
            <View className="flex-1">
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-full bg-orange-500 items-center justify-center mr-3">
                  <Ionicons name="flame" size={20} color="#FFF" />
                </View>
                <View>
                  <Text className="text-lg font-bold text-gray-900">
                    {formatDate(item.date!)}
                  </Text>
                  <Text className="text-gray-400 text-sm">
                    {formatTime(item.date!)}
                  </Text>
                </View>
              </View>
            </View>
            <View className="items-end">
              <View className="bg-orange-100 px-3 py-1.5 rounded-full">
                <Text className="text-orange-600 font-bold text-sm">
                  {formatWorkoutDuration(item.duration!)}
                </Text>
              </View>
            </View>
          </View>

          {/* Exercise Preview */}
          {exerciseNames && (
            <Text className="text-gray-500 text-sm mt-3 mb-3" numberOfLines={1}>
              {exerciseNames}
              {(item.exercises?.length || 0) > 3 && " ..."}
            </Text>
          )}

          {/* Stats Row */}
          <View className="flex-row mt-2 pt-3 border-t border-gray-100">
            <View className="flex-1 flex-row items-center">
              <View className="w-8 h-8 rounded-lg bg-gray-100 items-center justify-center mr-2">
                <Ionicons name="barbell" size={16} color="#F97316" />
              </View>
              <View>
                <Text className="text-gray-400 text-xs">Exercises</Text>
                <Text className="text-gray-900 font-bold">{exerciseCount}</Text>
              </View>
            </View>
            <View className="flex-1 flex-row items-center">
              <View className="w-8 h-8 rounded-lg bg-gray-100 items-center justify-center mr-2">
                <Ionicons name="layers" size={16} color="#F97316" />
              </View>
              <View>
                <Text className="text-gray-400 text-xs">Sets</Text>
                <Text className="text-gray-900 font-bold">{totalSets}</Text>
              </View>
            </View>
            <View className="flex-1 flex-row items-center">
              <View className="w-8 h-8 rounded-lg bg-emerald-100 items-center justify-center mr-2">
                <Ionicons name="trending-up" size={16} color="#22C55E" />
              </View>
              <View>
                <Text className="text-gray-400 text-xs">Volume</Text>
                <Text className="text-gray-900 font-bold">
                  {totalWeight > 0 ? `${totalWeight}kg` : "—"}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />
        <View className="w-16 h-16 rounded-full bg-orange-100 items-center justify-center mb-4">
          <ActivityIndicator size={"large"} color={"#F97316"} />
        </View>
        <Text className="text-gray-500 mt-2">Loading your workouts...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

      {/* Header */}
      <View className="px-6 pt-4 pb-4">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-bold text-gray-900">History</Text>
            <Text className="text-gray-500 mt-1">
              {previousWorkouts.length} workout
              {previousWorkouts.length !== 1 ? "s" : ""} logged
            </Text>
          </View>
          <View className="w-12 h-12 rounded-full bg-orange-100 items-center justify-center">
            <Ionicons name="calendar" size={24} color="#F97316" />
          </View>
        </View>

        {/* Quick Stats */}
        {previousWorkouts.length > 0 && (
          <View className="flex-row mt-4 -mx-1">
            <View className="flex-1 mx-1 bg-white rounded-2xl p-3 border border-gray-100 shadow-sm">
              <Text className="text-gray-500 text-xs">This Week</Text>
              <Text className="text-orange-500 text-xl font-bold">
                {
                  previousWorkouts.filter((w) => {
                    const workoutDate = new Date(w.date!);
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return workoutDate >= weekAgo;
                  }).length
                }
              </Text>
            </View>
            <View className="flex-1 mx-1 bg-white rounded-2xl p-3 border border-gray-100 shadow-sm">
              <Text className="text-gray-500 text-xs">Avg Duration</Text>
              <Text className="text-gray-900 text-xl font-bold">
                {previousWorkouts.length > 0
                  ? formatWorkoutDuration(
                      Math.round(
                        previousWorkouts.reduce(
                          (acc, w) => acc + (w.duration || 0),
                          0,
                        ) / previousWorkouts.length,
                      ),
                    )
                  : "—"}
              </Text>
            </View>
            <View className="flex-1 mx-1 bg-white rounded-2xl p-3 border border-gray-100 shadow-sm">
              <Text className="text-gray-500 text-xs">Total</Text>
              <Text className="text-orange-500 text-xl font-bold">
                {previousWorkouts.length}
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Workout List */}
      <FlatList
        data={previousWorkouts}
        keyExtractor={(item) => item._id}
        renderItem={renderWorkoutCard}
        contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#F97316"]}
            tintColor={"#F97316"}
          />
        }
        ListEmptyComponent={
          <View className="items-center justify-center mt-16 px-8">
            <View className="w-20 h-20 rounded-full bg-gray-100 items-center justify-center mb-6">
              <Ionicons name="fitness" size={40} color={"#F97316"} />
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-2 text-center">
              No workouts yet
            </Text>
            <Text className="text-gray-500 text-center leading-6">
              Start your first workout and watch your progress unfold here
            </Text>
            <TouchableOpacity
              className="mt-6 bg-emerald-500 px-8 py-4 rounded-2xl"
              onPress={() => router.push("/(app)/(tabs)/workout")}
              activeOpacity={0.9}
            >
              <Text className="text-white font-bold text-lg">
                Start Workout
              </Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}
