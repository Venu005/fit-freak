import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Markdown from "react-native-markdown-display";
import { SafeAreaView } from "react-native-safe-area-context";

import { client, urlFor } from "@/lib/cleint";
import { Exercise } from "@/lib/sanity.types";
import { defineQuery } from "groq";

// Markdown styles
const markdownStyles = StyleSheet.create({
  body: {
    color: "#374151",
    fontSize: 15,
    lineHeight: 24,
  },
  heading2: {
    color: "#111827",
    fontSize: 18,
    fontWeight: "700",
    marginTop: 16,
    marginBottom: 8,
  },
  heading3: {
    color: "#1F2937",
    fontSize: 16,
    fontWeight: "600",
    marginTop: 12,
    marginBottom: 6,
  },
  bullet_list: {
    marginVertical: 4,
  },
  list_item: {
    marginVertical: 2,
  },
  strong: {
    fontWeight: "700",
    color: "#111827",
  },
  em: {
    fontStyle: "italic",
  },
  paragraph: {
    marginVertical: 4,
  },
});

const exerciseByIdQuery = defineQuery(`*[_type == "exercise" && _id == $id][0]{
  ...
}`);

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case "beginner":
      return "bg-emerald-500";
    case "intermediate":
      return "bg-orange-500";
    case "advanced":
      return "bg-red-500";
    default:
      return "bg-gray-400";
  }
};

const getDifficultyText = (difficulty: string) => {
  switch (difficulty) {
    case "beginner":
      return "Beginner";
    case "intermediate":
      return "Intermediate";
    case "advanced":
      return "Advanced";
    default:
      return "Unknown";
  }
};

export default function ExerciseDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiGuidance, setAiGuidance] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    const fetchExercise = async () => {
      if (!id) return;
      try {
        const data = await client.fetch(exerciseByIdQuery, { id });
        setExercise(data);
      } catch (error) {
        console.error("Error fetching exercise:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchExercise();
  }, [id]);

  const handleOpenVideo = () => {
    if (exercise?.videoUrl) {
      Linking.openURL(exercise.videoUrl);
    }
  };

  const getAiGuidance = async () => {
    if (!exercise?.name) return;
    setAiLoading(true);
    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ exerciseName: exercise.name }),
      });
      const data = await response.json();
      if (data.error) {
        setAiGuidance("Failed to get AI guidance. Please try again.");
      } else {
        setAiGuidance(data.message);
      }
    } catch (error) {
      console.error("Error fetching AI guidance:", error);
      setAiGuidance("Failed to get AI guidance. Please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />
        <View className="w-16 h-16 rounded-full bg-orange-100 items-center justify-center mb-4">
          <ActivityIndicator size="large" color="#F97316" />
        </View>
        <Text className="text-gray-500">Loading exercise...</Text>
      </SafeAreaView>
    );
  }

  if (!exercise) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />
        <View className="w-20 h-20 rounded-full bg-gray-200 items-center justify-center mb-4">
          <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
        </View>
        <Text className="text-gray-500 mb-4">Exercise not found</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="px-6 py-3 bg-orange-500 rounded-2xl"
        >
          <Text className="text-white font-semibold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

      {/* Modal Header - Close button on left */}
      <View className="flex-row items-center px-4 pt-2 pb-4 bg-white border-b border-gray-100">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 bg-gray-100 rounded-full"
        >
          <Ionicons name="close" size={20} color="#374151" />
        </TouchableOpacity>
        <Text className="flex-1 text-center text-lg font-bold text-gray-900 mr-10">
          Exercise Details
        </Text>
      </View>

      {/* Content */}
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Hero Image */}
        {exercise.image ? (
          <View className="mx-4 mt-4 rounded-2xl overflow-hidden">
            <Image
              source={{ uri: urlFor(exercise.image?.asset?._ref!).url() }}
              className="w-full h-56"
              resizeMode="cover"
            />
          </View>
        ) : (
          <View className="mx-4 mt-4 h-56 bg-gray-200 rounded-2xl items-center justify-center">
            <Ionicons name="image-outline" size={48} color="#9CA3AF" />
            <Text className="text-gray-400 mt-2">No image available</Text>
          </View>
        )}

        {/* Exercise Info */}
        <View className="p-4">
          {/* Exercise Name */}
          <Text className="text-2xl font-bold text-gray-900 mb-3">
            {exercise.name}
          </Text>

          {/* Difficulty Badge */}
          {exercise.difficulty && (
            <View className="flex-row mb-4">
              <View
                className={`px-3 py-1.5 rounded-full ${getDifficultyColor(exercise.difficulty)}`}
              >
                <Text className="text-white text-sm font-bold">
                  {getDifficultyText(exercise.difficulty)}
                </Text>
              </View>
            </View>
          )}

          {/* Description */}
          {exercise.description && (
            <View className="bg-white rounded-2xl p-4 mb-4 border border-gray-100 shadow-sm">
              <Text className="text-gray-600 leading-6">
                {exercise.description}
              </Text>
            </View>
          )}

          {/* Video Button - Red */}
          {exercise.videoUrl && (
            <TouchableOpacity
              onPress={handleOpenVideo}
              className="flex-row items-center justify-center bg-red-500 py-4 rounded-2xl mb-3"
            >
              <Ionicons name="play-circle" size={24} color="#FFF" />
              <Text className="text-white font-bold text-lg ml-2">
                Watch Video Tutorial
              </Text>
            </TouchableOpacity>
          )}

          {/* AI Coach Guidance Button */}
          <TouchableOpacity
            onPress={getAiGuidance}
            disabled={aiLoading}
            className="flex-row items-center justify-center bg-orange-500 py-4 rounded-2xl"
          >
            {aiLoading ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <>
                <Ionicons name="sparkles" size={24} color="#FFF" />
                <Text className="text-white font-bold text-lg ml-2">
                  AI Coach Guidance
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* AI Guidance Response */}
          {aiGuidance && (
            <View className="mt-4 p-4 bg-orange-50 rounded-2xl border border-orange-100">
              <View className="flex-row items-center mb-3">
                <Ionicons name="sparkles" size={18} color="#F97316" />
                <Text className="text-orange-700 font-bold ml-2">
                  AI Coach Says
                </Text>
              </View>
              <Markdown style={markdownStyles}>{aiGuidance}</Markdown>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
