import { client } from "@/lib/cleint";
import { GetWorkoutsForUserQueryResult } from "@/lib/sanity.types";
import { formatDuration } from "@/lib/utils";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { defineQuery } from "groq";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Query to get a single workout by ID
export const getWorkoutByIdQuery = defineQuery(`
  *[_type == "workout" && _id == $id][0] {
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

export default function WorkoutDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchWorkout = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const result = await client.fetch(getWorkoutByIdQuery, { id });
      setWorkout(result);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkout();
  }, [id]);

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
        weekday: "long",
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

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case "beginner":
        return { bg: "bg-emerald-500", text: "text-emerald-500" };
      case "intermediate":
        return { bg: "bg-amber-500", text: "text-amber-500" };
      case "advanced":
        return { bg: "bg-rose-500", text: "text-rose-500" };
      default:
        return { bg: "bg-gray-500", text: "text-gray-500" };
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <View className="w-16 h-16 rounded-full bg-blue-100 items-center justify-center mb-4">
          <ActivityIndicator size={"large"} color={"#3B82F6"} />
        </View>
        <Text className="text-gray-500 mt-2">Loading workout...</Text>
      </SafeAreaView>
    );
  }

  if (!workout) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <View className="w-20 h-20 rounded-full bg-gray-100 items-center justify-center mb-6">
          <Ionicons name="alert-circle" size={40} color="#9CA3AF" />
        </View>
        <Text className="text-xl font-bold text-gray-900 mb-2">
          Workout not found
        </Text>
        <TouchableOpacity
          className="mt-4 bg-blue-500 px-6 py-3 rounded-xl"
          onPress={() => router.back()}
        >
          <Text className="text-white font-bold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-4 py-4 border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center"
          >
            <Ionicons name="arrow-back" size={22} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-bold text-gray-900">
            Workout Details
          </Text>
          <View className="w-10" />
        </View>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Workout Summary Card */}
        <View className="mx-4 mt-4 bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <View className="flex-row items-center mb-4">
            <View className="w-12 h-12 rounded-full overflow-hidden mr-4">
              <LinearGradient
                colors={["#3B82F6", "#8B5CF6"]}
                className="w-12 h-12 rounded-full items-center justify-center"
              >
                <Ionicons name="flame" size={24} color="#FFF" />
              </LinearGradient>
            </View>
            <View>
              <Text className="text-xl font-bold text-gray-900">
                {formatDate(workout.date!)}
              </Text>
              <Text className="text-gray-500">{formatTime(workout.date!)}</Text>
            </View>
          </View>

          {/* Stats Grid */}
          <View className="flex-row flex-wrap -mx-1 mt-2">
            <View className="w-1/3 px-1 mb-2">
              <View className="bg-blue-50 rounded-xl p-3 items-center">
                <Ionicons name="time" size={20} color="#3B82F6" />
                <Text className="text-blue-600 font-bold mt-1">
                  {formatWorkoutDuration(workout.duration!)}
                </Text>
                <Text className="text-gray-400 text-xs">Duration</Text>
              </View>
            </View>
            <View className="w-1/3 px-1 mb-2">
              <View className="bg-purple-50 rounded-xl p-3 items-center">
                <Ionicons name="barbell" size={20} color="#8B5CF6" />
                <Text className="text-purple-600 font-bold mt-1">
                  {workout.exercises?.length || 0}
                </Text>
                <Text className="text-gray-400 text-xs">Exercises</Text>
              </View>
            </View>
            <View className="w-1/3 px-1 mb-2">
              <View className="bg-emerald-50 rounded-xl p-3 items-center">
                <Ionicons name="layers" size={20} color="#10B981" />
                <Text className="text-emerald-600 font-bold mt-1">
                  {workout.exercises?.reduce(
                    (acc, ex) => acc + (ex.sets?.length || 0),
                    0,
                  ) || 0}
                </Text>
                <Text className="text-gray-400 text-xs">Total Sets</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Exercises List */}
        <View className="px-4 mt-6">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Exercises Performed
          </Text>

          {workout.exercises?.map((exerciseEntry, idx) => {
            const diffColors = getDifficultyColor(
              exerciseEntry.exercise?.difficulty ?? undefined,
            );
            return (
              <View
                key={exerciseEntry._key || idx}
                className="bg-white rounded-2xl mb-4 overflow-hidden shadow-sm border border-gray-100"
              >
                {/* Exercise Header */}
                <View className="flex-row items-center p-4 border-b border-gray-50">
                  <View
                    className={`w-10 h-10 rounded-xl ${diffColors.bg} items-center justify-center mr-3`}
                  >
                    <Text className="text-white font-bold">{idx + 1}</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-gray-900 font-bold text-lg">
                      {exerciseEntry.exercise?.name || "Unknown"}
                    </Text>
                    {exerciseEntry.exercise?.difficulty && (
                      <Text className={`text-sm capitalize ${diffColors.text}`}>
                        {exerciseEntry.exercise.difficulty}
                      </Text>
                    )}
                  </View>
                  <View className="bg-gray-100 px-3 py-1 rounded-full">
                    <Text className="text-gray-600 font-medium text-sm">
                      {exerciseEntry.sets?.length || 0} sets
                    </Text>
                  </View>
                </View>

                {/* Sets Table */}
                <View>
                  <View className="flex-row bg-gray-50 px-4 py-2">
                    <Text className="w-12 text-gray-400 text-xs font-semibold">
                      SET
                    </Text>
                    <Text className="flex-1 text-gray-400 text-xs font-semibold text-center">
                      REPS
                    </Text>
                    <Text className="flex-1 text-gray-400 text-xs font-semibold text-right">
                      WEIGHT
                    </Text>
                  </View>
                  {exerciseEntry.sets?.map((set, setIdx) => (
                    <View
                      key={set._key || setIdx}
                      className={`flex-row items-center px-4 py-3 ${
                        setIdx !== (exerciseEntry.sets?.length || 0) - 1
                          ? "border-b border-gray-50"
                          : ""
                      }`}
                    >
                      <View className="w-12">
                        <View className="w-6 h-6 rounded-full bg-gray-100 items-center justify-center">
                          <Text className="text-gray-600 font-medium text-sm">
                            {setIdx + 1}
                          </Text>
                        </View>
                      </View>
                      <Text className="flex-1 text-gray-900 font-bold text-lg text-center">
                        {set.reps}
                      </Text>
                      <Text className="flex-1 text-gray-900 font-bold text-lg text-right">
                        {set.weight
                          ? `${set.weight} ${set.weightUnit || "kg"}`
                          : "BW"}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
