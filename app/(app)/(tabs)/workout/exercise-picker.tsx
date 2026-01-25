import { client } from "@/lib/cleint";
import { Exercise } from "@/lib/sanity.types";
import { useWorkoutStore } from "@/store/workout-store";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { defineQuery } from "groq";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export const exercisesQuery =
  defineQuery(`*[_type == "exercise" && isActive == true]{
  _id,
  name,
  description,
  difficulty,
  image
}`);

export default function ExercisePicker() {
  const router = useRouter();
  const { addExerciseToWorkout, workoutExercises } = useWorkoutStore();

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filteredExercises, setFilteredExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchExercises();
  }, []);

  useEffect(() => {
    const filtered = exercises.filter((exercise) =>
      exercise.name!.toLowerCase().includes(searchQuery.toLowerCase()),
    );
    setFilteredExercises(filtered);
  }, [searchQuery, exercises]);

  const fetchExercises = async () => {
    try {
      setIsLoading(true);
      const result = await client.fetch(exercisesQuery);
      setExercises(result);
      setFilteredExercises(result || []);
    } catch (error) {
      console.error("Error fetching exercises:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectExercise = (exercise: Exercise) => {
    // Check if exercise is already added
    const isAlreadyAdded = workoutExercises.some(
      (ex) => ex.sanityId === exercise._id,
    );

    if (isAlreadyAdded) {
      // Already added, just go back
      router.back();
      return;
    }

    // Add to workout
    addExerciseToWorkout({
      name: exercise.name!,
      sanityId: exercise._id,
    });

    // Go back to active workout
    router.back();
  };

  const isExerciseAdded = (exerciseId: string) => {
    return workoutExercises.some((ex) => ex.sanityId === exerciseId);
  };

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case "beginner":
        return "bg-emerald-500";
      case "intermediate":
        return "bg-amber-500";
      case "advanced":
        return "bg-rose-500";
      default:
        return "bg-gray-400";
    }
  };

  const renderExercise = ({ item }: { item: Exercise }) => {
    const isAdded = isExerciseAdded(item._id);

    return (
      <TouchableOpacity
        className={`bg-white rounded-2xl p-4 mb-3 border ${
          isAdded ? "border-emerald-500 bg-emerald-50" : "border-gray-100"
        }`}
        onPress={() => handleSelectExercise(item)}
        activeOpacity={0.7}
      >
        <View className="flex-row items-center">
          <View className="flex-1">
            <Text className="text-lg font-bold text-gray-900" numberOfLines={1}>
              {item.name}
            </Text>
            {item.description && (
              <Text className="text-gray-500 text-sm mt-1" numberOfLines={2}>
                {item.description}
              </Text>
            )}
            {item.difficulty && (
              <View className="flex-row mt-2">
                <View
                  className={`px-2 py-0.5 rounded-full ${getDifficultyColor(
                    item.difficulty,
                  )}`}
                >
                  <Text className="text-white text-xs font-medium capitalize">
                    {item.difficulty}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Add/Added indicator */}
          <View className="ml-3">
            {isAdded ? (
              <View className="w-10 h-10 rounded-full bg-emerald-500 items-center justify-center">
                <Ionicons name="checkmark" size={24} color="#FFF" />
              </View>
            ) : (
              <View className="w-10 h-10 rounded-full bg-blue-500 items-center justify-center">
                <Ionicons name="add" size={24} color="#FFF" />
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-4 py-4 border-b border-gray-100">
        <View className="flex-row items-center justify-between mb-4">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center"
          >
            <Ionicons name="arrow-back" size={22} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-bold text-gray-900">Add Exercise</Text>
          <View className="w-10" />
        </View>

        {/* Search */}
        <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-3">
          <Ionicons name="search" size={20} color="#9CA3AF" />
          <TextInput
            className="flex-1 ml-3 text-gray-900"
            placeholder="Search exercises..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Exercise List */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text className="text-gray-500 mt-4">Loading exercises...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredExercises}
          keyExtractor={(item) => item._id}
          renderItem={renderExercise}
          contentContainerStyle={{ padding: 16 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center justify-center py-16">
              <View className="w-16 h-16 rounded-full bg-gray-100 items-center justify-center mb-4">
                <Ionicons name="barbell-outline" size={32} color="#9CA3AF" />
              </View>
              <Text className="text-gray-500 text-center">
                {searchQuery
                  ? "No exercises found matching your search"
                  : "No exercises available"}
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
