import { useSignUp } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import * as React from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SignUpScreen() {
  const { isLoaded, signUp, setActive } = useSignUp();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [pendingVerification, setPendingVerification] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  // Handle submission of sign-up form
  const onSignUpPress = async () => {
    if (!isLoaded) return;
    setError("");
    setIsLoading(true);

    // Start sign-up process using email and password provided
    try {
      await signUp.create({
        emailAddress,
        password,
      });

      // Send user an email with verification code
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });

      // Set 'pendingVerification' to true to display second form
      // and capture code
      setPendingVerification(true);
    } catch (err: any) {
      // See https://clerk.com/docs/guides/development/custom-flows/error-handling
      // for more info on error handling
      console.error(JSON.stringify(err, null, 2));
      setError(err.errors?.[0]?.message || "Could not create account");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle submission of verification form
  const onVerifyPress = async () => {
    if (!isLoaded) return;
    setError("");
    setIsLoading(true);

    try {
      // Use the code the user provided to attempt verification
      const signUpAttempt = await signUp.attemptEmailAddressVerification({
        code,
      });

      // If verification was completed, set the session to active
      // and redirect the user
      if (signUpAttempt.status === "complete") {
        await setActive({ session: signUpAttempt.createdSessionId });
        router.replace("/(app)/(tabs)");
      } else {
        // If the status is not complete, check why. User may need to
        // complete further steps.
        console.error(JSON.stringify(signUpAttempt, null, 2));
        setError("Verification incomplete. Please try again.");
      }
    } catch (err: any) {
      // See https://clerk.com/docs/guides/development/custom-flows/error-handling
      // for more info on error handling
      console.error(JSON.stringify(err, null, 2));
      setError(err.errors?.[0]?.message || "Invalid verification code");
    } finally {
      setIsLoading(false);
    }
  };

  if (pendingVerification) {
    return (
      <SafeAreaView className="flex-1 bg-slate-900">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="flex-1 justify-center px-6 py-12">
              {/* Header */}
              <View className="mb-10">
                <View className="w-16 h-16 bg-emerald-600 rounded-2xl items-center justify-center mb-6">
                  <Ionicons name="mail-open" size={32} color="white" />
                </View>
                <Text className="text-4xl font-bold text-white mb-2">
                  Verify your email
                </Text>
                <Text className="text-lg text-slate-400">
                  We sent a verification code to{"\n"}
                  <Text className="text-violet-400">{emailAddress}</Text>
                </Text>
              </View>

              {/* Error Message */}
              {error ? (
                <View className="bg-red-500/20 border border-red-500/50 rounded-xl px-4 py-3 mb-6">
                  <Text className="text-red-400 text-center">{error}</Text>
                </View>
              ) : null}

              {/* Verification Code Input */}
              <View className="mb-6">
                <Text className="text-slate-300 text-sm font-medium mb-2">
                  Verification Code
                </Text>
                <View className="flex-row items-center bg-slate-800 rounded-xl border border-slate-700 px-4">
                  <Ionicons name="key-outline" size={20} color="#94a3b8" />
                  <TextInput
                    value={code}
                    placeholder="Enter 6-digit code"
                    placeholderTextColor="#64748b"
                    keyboardType="number-pad"
                    onChangeText={(code) => setCode(code)}
                    className="flex-1 py-4 px-3 text-white text-base text-center tracking-widest"
                    maxLength={6}
                  />
                </View>
              </View>

              {/* Verify Button */}
              <TouchableOpacity
                onPress={onVerifyPress}
                disabled={isLoading || code.length < 6}
                className={`py-4 rounded-xl items-center justify-center ${
                  isLoading || code.length < 6
                    ? "bg-emerald-600/50"
                    : "bg-emerald-600"
                }`}
                style={{
                  shadowColor: "#10b981",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 4,
                }}
              >
                {isLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-semibold text-lg">
                    Verify Email
                  </Text>
                )}
              </TouchableOpacity>

              {/* Resend code hint */}
              <View className="mt-6">
                <Text className="text-slate-500 text-center text-sm">
                  Didn't receive the code? Check your spam folder
                </Text>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-900">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 justify-center px-6 py-12">
            {/* Header */}
            <View className="mb-10">
              <View className="w-16 h-16 bg-violet-600 rounded-2xl items-center justify-center mb-6">
                <Ionicons name="fitness" size={32} color="white" />
              </View>
              <Text className="text-4xl font-bold text-white mb-2">
                Create account
              </Text>
              <Text className="text-lg text-slate-400">
                Start your fitness transformation today
              </Text>
            </View>

            {/* Error Message */}
            {error ? (
              <View className="bg-red-500/20 border border-red-500/50 rounded-xl px-4 py-3 mb-6">
                <Text className="text-red-400 text-center">{error}</Text>
              </View>
            ) : null}

            {/* Form */}
            <View className="space-y-4">
              {/* Email Input */}
              <View className="mb-4">
                <Text className="text-slate-300 text-sm font-medium mb-2">
                  Email Address
                </Text>
                <View className="flex-row items-center bg-slate-800 rounded-xl border border-slate-700 px-4">
                  <Ionicons name="mail-outline" size={20} color="#94a3b8" />
                  <TextInput
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={emailAddress}
                    placeholder="you@example.com"
                    placeholderTextColor="#64748b"
                    onChangeText={(email) => setEmailAddress(email)}
                    className="flex-1 py-4 px-3 text-white text-base"
                  />
                </View>
              </View>

              {/* Password Input */}
              <View className="mb-6">
                <Text className="text-slate-300 text-sm font-medium mb-2">
                  Password
                </Text>
                <View className="flex-row items-center bg-slate-800 rounded-xl border border-slate-700 px-4">
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color="#94a3b8"
                  />
                  <TextInput
                    value={password}
                    placeholder="Create a strong password"
                    placeholderTextColor="#64748b"
                    secureTextEntry={!showPassword}
                    onChangeText={(pass) => setPassword(pass)}
                    className="flex-1 py-4 px-3 text-white text-base"
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <Ionicons
                      name={showPassword ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color="#94a3b8"
                    />
                  </TouchableOpacity>
                </View>
                <Text className="text-slate-500 text-xs mt-2">
                  Password must be at least 8 characters
                </Text>
              </View>

              {/* Sign Up Button */}
              <TouchableOpacity
                onPress={onSignUpPress}
                disabled={isLoading || !emailAddress || !password}
                className={`py-4 rounded-xl items-center justify-center ${
                  isLoading || !emailAddress || !password
                    ? "bg-violet-600/50"
                    : "bg-violet-600"
                }`}
                style={{
                  shadowColor: "#8b5cf6",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 4,
                }}
              >
                {isLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-semibold text-lg">
                    Create Account
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Footer */}
            <View className="flex-row justify-center items-center mt-8">
              <Text className="text-slate-400">Already have an account? </Text>
              <Link href="/sign-in" asChild>
                <TouchableOpacity>
                  <Text className="text-violet-400 font-semibold">Sign in</Text>
                </TouchableOpacity>
              </Link>
            </View>

            {/* Terms */}
            <Text className="text-slate-500 text-xs text-center mt-6 px-4">
              By creating an account, you agree to our{" "}
              <Text className="text-violet-400">Terms of Service</Text> and{" "}
              <Text className="text-violet-400">Privacy Policy</Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
