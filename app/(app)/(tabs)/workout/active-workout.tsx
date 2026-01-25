import { adminClient } from "@/lib/cleint";
import {
  useWorkoutStore,
  WorkoutExercise,
  WorkoutSet,
} from "@/store/workout-store";
import { useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Alert,
  FlatList,
  Platform,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function ActiveWorkout() {
  const router = useRouter();
  const { user } = useUser();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const {
    workoutExercises,
    workoutPhase,
    elapsedSeconds,
    weightUnit,
    setWeightUnit,
    addSetToExercise,
    updateSet,
    toggleSetCompletion,
    removeSetFromExercise,
    removeExerciseFromWorkout,
    startWorkoutSession,
    pauseWorkoutSession,
    resumeWorkoutSession,
    updateElapsedTime,
    resetWorkout,
  } = useWorkoutStore();

  // Timer logic
  useEffect(() => {
    if (workoutPhase === "active") {
      timerRef.current = setInterval(() => {
        updateElapsedTime(elapsedSeconds + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [workoutPhase, elapsedSeconds]);

  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    if (hrs > 0) {
      return `${hrs.toString().padStart(2, "0")}:${mins
        .toString()
        .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const cancelWorkout = () => {
    Alert.alert(
      "Cancel Workout",
      "Are you sure you want to cancel? All progress will be lost.",
      [
        { text: "Keep Going", style: "cancel" },
        {
          text: "Cancel",
          style: "destructive",
          onPress: () => {
            resetWorkout();
            router.back();
          },
        },
      ],
    );
  };

  const startSession = () => {
    if (workoutExercises.length === 0) {
      Alert.alert("No Exercises", "Add at least one exercise before starting.");
      return;
    }
    startWorkoutSession();
  };

  const togglePause = () => {
    if (workoutPhase === "active") {
      pauseWorkoutSession();
    } else if (workoutPhase === "paused") {
      resumeWorkoutSession();
    }
  };

  const finishWorkout = async () => {
    const completedSets = workoutExercises.reduce(
      (acc, ex) => acc + ex.sets.filter((s) => s.isCompleted).length,
      0,
    );

    if (completedSets === 0) {
      Alert.alert(
        "No Sets Completed",
        "Complete at least one set before finishing.",
      );
      return;
    }

    Alert.alert(
      "Finish Workout",
      `You completed ${completedSets} sets in ${formatTime(elapsedSeconds)}. Save this workout?`,
      [
        { text: "Keep Going", style: "cancel" },
        {
          text: "Finish & Save",
          onPress: async () => {
            await saveWorkoutToSanity();
          },
        },
      ],
    );
  };

  const saveWorkoutToSanity = async () => {
    try {
      const workoutData = {
        _type: "workout",
        userId: user?.id,
        date: new Date().toISOString(),
        duration: elapsedSeconds,
        exercises: workoutExercises
          .filter((ex) => ex.sets.some((s) => s.isCompleted))
          .map((ex) => ({
            _key: ex.id,
            _type: "exerciseEntry",
            exercise: { _type: "reference", _ref: ex.sanityId },
            sets: ex.sets
              .filter((s) => s.isCompleted)
              .map((s) => ({
                _key: s.id,
                _type: "set",
                reps: parseInt(s.reps) || 0,
                weight: parseFloat(s.weight) || 0,
                weightUnit: s.weightUnit,
              })),
          })),
      };

      await adminClient.create(workoutData);
      resetWorkout();
      router.replace("/(app)/(tabs)/history?refresh=true");
    } catch (error) {
      console.error("Error saving workout:", error);
      Alert.alert("Error", "Failed to save workout. Please try again.");
    }
  };

  const addExercise = () => {
    router.push("/(app)/(tabs)/workout/exercise-picker");
  };

  const renderSet = (
    set: WorkoutSet,
    setIndex: number,
    exerciseId: string,
    totalSets: number,
  ) => {
    const canComplete = set.reps.length > 0;

    return (
      <View
        key={set.id}
        className={`flex-row items-center py-3 px-2 ${
          set.isCompleted ? "bg-emerald-50" : "bg-white"
        } ${setIndex !== totalSets - 1 ? "border-b border-gray-100" : ""}`}
      >
        {/* Set Number */}
        <View className="w-10">
          <View
            className={`w-7 h-7 rounded-full items-center justify-center ${
              set.isCompleted ? "bg-emerald-500" : "bg-gray-200"
            }`}
          >
            <Text
              className={`font-bold text-sm ${
                set.isCompleted ? "text-white" : "text-gray-600"
              }`}
            >
              {setIndex + 1}
            </Text>
          </View>
        </View>

        {/* Weight Input */}
        <View className="flex-1 items-center">
          <TextInput
            className={`w-16 text-center py-2 rounded-lg font-bold ${
              set.isCompleted
                ? "bg-emerald-100 text-emerald-700"
                : "bg-gray-100 text-gray-900"
            }`}
            placeholder="0"
            placeholderTextColor="#9CA3AF"
            keyboardType="numeric"
            value={set.weight}
            onChangeText={(text) =>
              updateSet(exerciseId, set.id, { weight: text })
            }
            editable={!set.isCompleted}
          />
        </View>

        {/* Reps Input */}
        <View className="flex-1 items-center">
          <TextInput
            className={`w-16 text-center py-2 rounded-lg font-bold ${
              set.isCompleted
                ? "bg-emerald-100 text-emerald-700"
                : "bg-gray-100 text-gray-900"
            }`}
            placeholder="0"
            placeholderTextColor="#9CA3AF"
            keyboardType="numeric"
            value={set.reps}
            onChangeText={(text) =>
              updateSet(exerciseId, set.id, { reps: text })
            }
            editable={!set.isCompleted}
          />
        </View>

        {/* Complete Checkbox */}
        <TouchableOpacity
          className="w-10 items-center"
          onPress={() => {
            if (workoutPhase !== "active" && workoutPhase !== "paused") {
              Alert.alert(
                "Start Workout First",
                "Start your workout session before marking sets complete.",
              );
              return;
            }
            if (!canComplete && !set.isCompleted) {
              Alert.alert("Enter Reps", "Please enter the number of reps.");
              return;
            }
            toggleSetCompletion(exerciseId, set.id);
          }}
          disabled={workoutPhase === "planning"}
        >
          <View
            className={`w-7 h-7 rounded-lg items-center justify-center ${
              set.isCompleted ? "bg-emerald-500" : "bg-gray-200"
            }`}
          >
            <Ionicons
              name="checkmark"
              size={18}
              color={set.isCompleted ? "#FFF" : "#9CA3AF"}
            />
          </View>
        </TouchableOpacity>

        {/* Delete Set Button */}
        {totalSets > 1 && (
          <TouchableOpacity
            className="w-8 items-center"
            onPress={() => {
              Alert.alert(
                "Delete Set",
                `Are you sure you want to delete set ${setIndex + 1}?`,
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => removeSetFromExercise(exerciseId, set.id),
                  },
                ],
              );
            }}
          >
            <Ionicons name="trash-outline" size={16} color="#EF4444" />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderExercise = ({
    item,
    index,
  }: {
    item: WorkoutExercise;
    index: number;
  }) => (
    <View className="bg-white rounded-2xl mb-4 overflow-hidden shadow-sm border border-gray-100">
      {/* Exercise Header */}
      <View className="flex-row items-center justify-between p-4 border-b border-gray-100">
        <View className="flex-row items-center flex-1">
          <View className="w-10 h-10 rounded-xl bg-orange-500 items-center justify-center mr-3">
            <Text className="text-white font-bold">{index + 1}</Text>
          </View>
          <Text
            className="text-gray-900 font-bold text-lg flex-1"
            numberOfLines={1}
          >
            {item.name}
          </Text>
        </View>
        {workoutPhase === "planning" && (
          <TouchableOpacity
            onPress={() => removeExerciseFromWorkout(item.id)}
            className="p-2"
          >
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        )}
      </View>

      {/* Sets Header */}
      <View className="flex-row bg-gray-50 py-2 px-2">
        <View className="w-10">
          <Text className="text-gray-400 text-xs font-semibold text-center">
            SET
          </Text>
        </View>

        <View className="flex-1">
          <Text className="text-gray-400 text-xs font-semibold text-center">
            {weightUnit.toUpperCase()}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-gray-400 text-xs font-semibold text-center">
            REPS
          </Text>
        </View>
        <View className="w-10">
          <Text className="text-gray-400 text-xs font-semibold text-center">
            ✓
          </Text>
        </View>
      </View>

      {/* Sets List */}
      {item.sets.map((set: WorkoutSet, setIndex: number) =>
        renderSet(set, setIndex, item.id, item.sets.length),
      )}

      {/* Add Set Button */}
      <TouchableOpacity
        className="flex-row items-center justify-center py-3 bg-gray-50"
        onPress={() => addSetToExercise(item.id)}
      >
        <Ionicons name="add-circle" size={20} color="#F97316" />
        <Text className="text-orange-500 font-semibold ml-2">Add Set</Text>
      </TouchableOpacity>
    </View>
  );

  // Planning Phase Header
  const renderPlanningHeader = () => (
    <View className="px-4 py-4">
      <View className="flex-row items-center justify-between">
        <TouchableOpacity
          onPress={cancelWorkout}
          className="px-4 py-2 rounded-full bg-gray-200"
        >
          <Text className="text-gray-700 font-semibold">Cancel</Text>
        </TouchableOpacity>

        <View className="items-center">
          <Text className="text-gray-400 text-xs">PLANNING</Text>
          <Text className="text-gray-900 text-lg font-bold">Add Exercises</Text>
        </View>

        <View className="w-20" />
      </View>

      {/* Weight Unit Toggle */}
      <View className="flex-row items-center justify-center mt-4">
        <TouchableOpacity
          className={`px-4 py-1.5 rounded-l-full ${
            weightUnit === "kg" ? "bg-orange-500" : "bg-gray-200"
          }`}
          onPress={() => setWeightUnit("kg")}
        >
          <Text
            className={`font-semibold ${
              weightUnit === "kg" ? "text-white" : "text-gray-600"
            }`}
          >
            KG
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`px-4 py-1.5 rounded-r-full ${
            weightUnit === "lbs" ? "bg-orange-500" : "bg-gray-200"
          }`}
          onPress={() => setWeightUnit("lbs")}
        >
          <Text
            className={`font-semibold ${
              weightUnit === "lbs" ? "text-white" : "text-gray-600"
            }`}
          >
            LBS
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // Active/Paused Phase Header
  const renderActiveHeader = () => (
    <View className="px-4 py-4">
      <View className="flex-row items-center justify-between">
        <TouchableOpacity
          onPress={cancelWorkout}
          className="px-4 py-2 rounded-full bg-gray-200"
        >
          <Text className="text-gray-700 font-semibold">Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={togglePause} className="items-center">
          <Text className="text-gray-400 text-xs">
            {workoutPhase === "paused" ? "PAUSED" : "DURATION"}
          </Text>
          <View className="flex-row items-center">
            <Text className="text-gray-900 text-2xl font-bold mr-2">
              {formatTime(elapsedSeconds)}
            </Text>
            <View
              className={`w-8 h-8 rounded-full items-center justify-center ${
                workoutPhase === "paused" ? "bg-amber-500" : "bg-gray-200"
              }`}
            >
              <Ionicons
                name={workoutPhase === "paused" ? "play" : "pause"}
                size={16}
                color={workoutPhase === "paused" ? "#FFF" : "#6B7280"}
              />
            </View>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={finishWorkout}
          className="px-4 py-2 rounded-full bg-emerald-500"
        >
          <Text className="text-white font-semibold">Finish</Text>
        </TouchableOpacity>
      </View>

      {/* Weight Unit Toggle */}
      <View className="flex-row items-center justify-center mt-4">
        <TouchableOpacity
          className={`px-4 py-1.5 rounded-l-full ${
            weightUnit === "kg" ? "bg-orange-500" : "bg-gray-200"
          }`}
          onPress={() => setWeightUnit("kg")}
        >
          <Text
            className={`font-semibold ${
              weightUnit === "kg" ? "text-white" : "text-gray-600"
            }`}
          >
            KG
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`px-4 py-1.5 rounded-r-full ${
            weightUnit === "lbs" ? "bg-orange-500" : "bg-gray-200"
          }`}
          onPress={() => setWeightUnit("lbs")}
        >
          <Text
            className={`font-semibold ${
              weightUnit === "lbs" ? "text-white" : "text-gray-600"
            }`}
          >
            LBS
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const completedSetsCount = workoutExercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.isCompleted).length,
    0,
  );
  const totalSetsCount = workoutExercises.reduce(
    (acc, ex) => acc + ex.sets.length,
    0,
  );

  return (
    <View className="flex-1 bg-gray-50">
      <StatusBar barStyle={"dark-content"} backgroundColor={"#F9FAFB"} />

      {/* Header */}
      <View
        className="bg-white border-b border-gray-100"
        style={{
          paddingTop: Platform.OS === "ios" ? 55 : StatusBar.currentHeight || 0,
        }}
      >
        {workoutPhase === "planning"
          ? renderPlanningHeader()
          : renderActiveHeader()}
      </View>

      {/* Progress Bar (when active) */}
      {workoutPhase !== "planning" && totalSetsCount > 0 && (
        <View className="bg-white px-4 py-3 border-b border-gray-100">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-gray-500 text-sm">Progress</Text>
            <Text className="text-gray-900 font-bold">
              {completedSetsCount} / {totalSetsCount} sets
            </Text>
          </View>
          <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <View
              className="h-full bg-orange-500 rounded-full"
              style={{
                width: `${totalSetsCount > 0 ? (completedSetsCount / totalSetsCount) * 100 : 0}%`,
              }}
            />
          </View>
        </View>
      )}

      {/* Exercises List */}
      <FlatList
        data={workoutExercises}
        keyExtractor={(item) => item.id}
        renderItem={renderExercise}
        contentContainerStyle={{ padding: 16, paddingBottom: 220 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View className="items-center justify-center py-16">
            <View className="w-20 h-20 rounded-full bg-orange-100 items-center justify-center mb-6">
              <Ionicons name="barbell" size={40} color="#F97316" />
            </View>
            <Text className="text-xl font-bold text-gray-900 mb-2">
              No Exercises Yet
            </Text>
            <Text className="text-gray-500 text-center mb-6">
              Add exercises to start planning your workout
            </Text>
          </View>
        }
        ListFooterComponent={
          workoutExercises.length > 0 ? (
            <TouchableOpacity
              className="bg-white rounded-2xl p-4 flex-row items-center justify-center border-2 border-dashed border-orange-300 shadow-sm"
              onPress={addExercise}
            >
              <Ionicons name="add-circle" size={24} color="#F97316" />
              <Text className="text-orange-500 font-bold text-lg ml-2">
                Add Exercise
              </Text>
            </TouchableOpacity>
          ) : null
        }
      />

      {/* Bottom Action Button */}
      <View className="absolute bottom-24 left-0 right-0 p-4 bg-white border-t border-gray-100">
        {workoutPhase === "planning" ? (
          <View>
            <TouchableOpacity
              className="bg-white rounded-2xl p-4 flex-row items-center justify-center border-2 border-dashed border-orange-300 mb-3"
              onPress={addExercise}
            >
              <Ionicons name="add-circle" size={24} color="#F97316" />
              <Text className="text-orange-500 font-bold text-lg ml-2">
                Add Exercise
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`rounded-2xl py-4 items-center justify-center ${
                workoutExercises.length > 0 ? "bg-emerald-500" : "bg-gray-200"
              }`}
              onPress={startSession}
              disabled={workoutExercises.length === 0}
            >
              <View className="flex-row items-center">
                <Ionicons name="play" size={20} color="#FFF" />
                <Text className="text-white font-bold text-lg ml-2">
                  Start Workout Session
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            className="bg-emerald-500 rounded-2xl py-4 items-center justify-center"
            onPress={finishWorkout}
          >
            <View className="flex-row items-center">
              <Ionicons name="checkmark-circle" size={20} color="#FFF" />
              <Text className="text-white font-bold text-lg ml-2">
                Finish Workout
              </Text>
            </View>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
