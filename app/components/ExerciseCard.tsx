import { urlFor } from "@/lib/cleint";
import { Exercise } from "@/lib/sanity.types";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

export interface ExerciseCardProps {
  item: Exercise;
  onPress: () => void;
  showChevron?: boolean;
}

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

export default function ExerciseCard({
  item,
  onPress,
  showChevron = true,
}: ExerciseCardProps) {
  return (
    <TouchableOpacity
      className="bg-white rounded-2xl mb-3 border border-gray-100 shadow-sm"
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View className="flex-row p-4">
        {/* Exercise Image */}
        <View className="w-16 h-16 bg-gray-100 rounded-xl mr-4 overflow-hidden">
          {item.image ? (
            <Image
              source={{
                uri: urlFor(item.image?.asset?._ref!).url(),
              }}
              className="h-full w-full"
              resizeMode="cover"
            />
          ) : (
            <View className="flex-1 items-center justify-center">
              <Ionicons name="barbell" size={24} color="#9CA3AF" />
            </View>
          )}
        </View>

        {/* Exercise Info */}
        <View className="flex-1 justify-center">
          <Text
            className="text-lg font-semibold text-gray-900"
            numberOfLines={1}
          >
            {item.name}
          </Text>
          {item.description && (
            <Text className="text-gray-500 text-sm mt-1" numberOfLines={1}>
              {item.description}
            </Text>
          )}
          {item.difficulty && (
            <View className="flex-row mt-2">
              <View
                className={`px-2.5 py-1 rounded-full ${getDifficultyColor(item.difficulty)}`}
              >
                <Text className="text-white text-xs font-bold">
                  {getDifficultyText(item.difficulty)}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Chevron */}
        {showChevron && (
          <View className="justify-center">
            <Ionicons name="chevron-forward" size={20} color="#F97316" />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
