import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import ExerciseCard from "@/app/components/ExerciseCard";
import { client } from "@/lib/cleint";
import { Exercise } from "@/lib/sanity.types";
import { defineQuery } from "groq";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export const exercisesQuery = defineQuery(`*[_type == "exercise"]{
  ...
}`);

export default function ExercisePage() {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filteredExercises, setFilteredExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchExercises();
    setIsRefreshing(false);
  };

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
      const exercises = await client.fetch(exercisesQuery);
      setExercises(exercises);
      setFilteredExercises(exercises || []);
    } catch (error) {
      console.error("Error fetching exercises:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

      {/* Header */}
      <View className="px-6 pt-4 pb-4">
        <Text className="text-2xl font-bold text-gray-900">
          Exercise Library
        </Text>
        <Text className="text-gray-500 mt-1">
          Discover and master new exercises
        </Text>

        {/* Search Bar */}
        <View className="flex-row items-center bg-white rounded-2xl px-4 py-3 mt-4 border border-gray-100 shadow-sm">
          <Ionicons name="search" size={20} color={"#9CA3AF"} />
          <TextInput
            className="flex-1 ml-3 text-gray-900"
            placeholder="Search exercises..."
            placeholderTextColor={"#9CA3AF"}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color={"#F97316"} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Exercise List */}
      <FlatList
        data={filteredExercises}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
        renderItem={({ item }) => (
          <ExerciseCard
            item={item}
            onPress={() =>
              router.push(`/modals/exercise-detail?id=${item._id}`)
            }
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={["#F97316"]}
            tintColor={"#F97316"}
          />
        }
        ListEmptyComponent={
          isLoading ? (
            <View className="flex-1 items-center justify-center mt-16">
              <View className="w-16 h-16 rounded-full bg-orange-100 items-center justify-center mb-4">
                <ActivityIndicator size="large" color="#F97316" />
              </View>
              <Text className="text-gray-500">Loading exercises...</Text>
            </View>
          ) : (
            <View className="flex-1 items-center justify-center mt-16">
              <View className="w-20 h-20 rounded-full bg-gray-100 items-center justify-center mb-4">
                <Ionicons name="barbell" size={40} color={"#F97316"} />
              </View>
              <Text className="text-xl font-bold text-gray-900 mb-2">
                No exercises found
              </Text>
              <Text className="text-gray-500 text-center px-8">
                Try adjusting your search or check back later for new exercises
              </Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}
