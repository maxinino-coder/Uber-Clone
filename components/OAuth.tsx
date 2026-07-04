import { useOAuth } from "@clerk/expo";
import { Alert, Image, Text, View } from "react-native";

import CustomButton from "@/components/CustomButton";
import { icons } from "@/constants";
import { googleOAuth } from "@/lib/auth";
import { useRouter } from "expo-router";
import React, { useCallback, useState } from "react";

const OAuth = () => {
  const router = useRouter();
  const { startOAuthFlow } = useOAuth({ strategy: "oauth_google" });
  const [loading, setLoading] = useState(false);


  // const handleGoogleSignIn = useCallback(async () => {
  //   if (loading) return; // prevent double press
  // setLoading(true);
  // try {
  //  const result =  await googleOAuth(startOAuthFlow);
  //  if (result.code === "session_exists" || result.code === "session") {
  //     Alert.alert("Success", "Session exists. Redirecting to home screen.");
  //     router.replace("/(root)/(tabs)/home");
  //   }

  //   Alert.alert(result.success ? "Success" : "Error", result.message);
  
  // } finally {
  //   setLoading(false);
  // }
  // },[]);

   
const handleGoogleSignIn = useCallback(async () => {
  if (loading) return; // prevent double press
  setLoading(true);
  
  try {
    const result = await googleOAuth(startOAuthFlow);
    
    // 1. Check for a successful session creation or existence
    if (result.code === "session_exists" || result.code === "session" || result.success) {
      Alert.alert("Success", "Session exists. Redirecting to home screen.");
      router.replace("/(root)/(tabs)/home");
      return; // ✨ CRITICAL: Stop execution here so the error/success alert below doesn't fire
    }

    // 2. This will now ONLY run if the authentication failed or requires further action
    Alert.alert("Error", result.message || "OAuth login failed");
    
  } catch (error: any) {
    console.error("Google Sign-In Error:", error);
    Alert.alert("Error", error.message || "An unexpected error occurred.");
  } finally {
    setLoading(false);
  }
}, [loading, startOAuthFlow, router]);
    

  return (
    <View>
      <View className="flex flex-row justify-center items-center mt-4 gap-x-3">
        <View className="flex-1 h-[1px] bg-general-100" />
        <Text className="text-lg">Or</Text>
        <View className="flex-1 h-[1px] bg-general-100" />
      </View>

      <CustomButton
        title="Log In with Google"
        className="mt-5 w-full shadow-none"
        IconLeft={() => (
          <Image
            source={icons.google}
            resizeMode="contain"
            className="w-5 h-5 mx-2"
          />
        )}
        bgVariant="outline"
        textVariant="primary"
        onPress={handleGoogleSignIn}
      />
    </View>
  );
};

export default OAuth;