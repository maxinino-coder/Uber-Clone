import { useSignUp } from "@clerk/expo";
import { Link, router } from "expo-router";
import { useState } from "react";
import { Alert, Image, ScrollView, Text, View } from "react-native";
import { ReactNativeModal } from "react-native-modal";

import CustomButton from "@/components/CustomButton";
import InputField from "@/components/InputField";
import OAuth from "@/components/OAuth";
import { icons, images } from "@/constants";
import { fetchAPI } from "@/lib/fetch";
import React from "react";

const SignUp = () => {
const { signUp, fetchStatus } = useSignUp();
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [verification, setVerification] = useState({
    state: "default",
    error: "",
    code: "",
  });

  // const onSignUpPress = async () => {
  //   if (!isLoaded) return;
  //   try {
  //     await signUp.create({
  //       emailAddress: form.email,
  //       password: form.password,
  //     });
  //     await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
  //     setVerification({ ...verification, state: "pending" });
  //   } catch (err: any) {
  //     console.log(JSON.stringify(err, null, 2));
  //     Alert.alert("Error", err.errors[0].longMessage);
  //   }
  // };

const onSignUpPress = async () => {
  console.log('Button pressed');
  try {
    const { error } = await signUp.password({
      emailAddress: form.email,
      password: form.password,
    });

    if (error) {
      console.log('Sign up error:', JSON.stringify(error, null, 2));
      Alert.alert("Error", error.message ?? 'Something went wrong');
      return;
    }

    await signUp.verifications.sendEmailCode();
    setVerification({ ...verification, state: "pending" });

  } catch (err: any) {
    console.log('Catch error:', JSON.stringify(err, null, 2));
    Alert.alert("Error", err?.message ?? 'Something went wrong');
  }
};

// const onPressVerify = async () => {
//   try {
//     await signUp.verifications.verifyEmailCode({
//       code: verification.code,
//     });

//     if (signUp.status === 'complete') {

//       await fetchAPI('/(api)/user',
//         {
//             method: "POST",
//             body:JSON.stringify({
//               name: form.name,
//               email:form.email,
//               clerkId:  signUp.createdUserId, 
//             })
//       });


//       await signUp.finalize({
//         navigate: ({ session }) => {
//           setVerification({ ...verification, state: "success" });
//         },
//       });
//     } else {
//       setVerification({
//         ...verification,
//         error: "Verification failed. Please try again.",
//         state: "failed",
//       });
//     }
//   } catch (err: any) {
//     setVerification({
//       ...verification,
//       error: err?.message ?? 'Verification failed',
//       state: "failed",
//     });
//   }
// };
const onPressVerify = async () => {
  try {
    await signUp.verifications.verifyEmailCode({
      code: verification.code,
    });

    if (signUp.status === 'complete') {
      console.log('Calling API with:', {
        name: form.name,
        email: form.email,
        clerk_id: signUp.createdUserId,
      });

      const apiResponse = await fetchAPI('/user', {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          clerk_id: signUp.createdUserId,
        }),
      });

      console.log('API response:', apiResponse);

      await signUp.finalize({
        navigate: () => {
          setVerification({ ...verification, state: "success" });
        },
      });
    } else {
      setVerification({
        ...verification,
        error: "Verification failed. Please try again.",
        state: "failed",
      });
    }
  } catch (err: any) {
    console.log('Verify error:', JSON.stringify(err, null, 2));
    setVerification({
      ...verification,
      error: err?.message ?? 'Verification failed',
      state: "failed",
    });
  }
};
  return (
    <ScrollView className="flex-1 bg-white">
      <View className="flex-1 bg-white">
        <View className="relative w-full h-[250px]">
          <Image source={images.signUpCar} className="z-0 w-full h-[250px]" />
          <Text className="text-2xl text-black font-JakartaSemiBold absolute bottom-5 left-5">
            Create Your Account
          </Text>
        </View>
        <View className="p-5">
          <InputField
            label="Name"
            placeholder="Enter name"
            icon={icons.person}
            value={form.name}
            onChangeText={(value) => setForm({ ...form, name: value })}
          />
          <InputField
            label="Email"
            placeholder="Enter email"
            icon={icons.email}
            textContentType="emailAddress"
            value={form.email}
            onChangeText={(value) => setForm({ ...form, email: value })}
          />
          <InputField
            label="Password"
            placeholder="Enter password"
            icon={icons.lock}
            secureTextEntry={true}
            textContentType="password"
            value={form.password}
            onChangeText={(value) => setForm({ ...form, password: value })}
          />
          <CustomButton
            title="Sign Up"
            onPress={onSignUpPress}
            className="mt-6"
          />
          <OAuth />
          <Link
            href="/sign-in"
            className="text-lg text-center text-general-200 mt-10"
          >
            Already have an account?{" "}
            <Text className="text-primary-500">Log In</Text>
          </Link>
        </View>
        <ReactNativeModal
          isVisible={verification.state === "pending"}
          onModalHide={() => {
            if (verification.state === "success") {
              setShowSuccessModal(true);
            }
          }}
        >
          <View className="bg-white px-7 py-9 rounded-2xl min-h-[300px]">
            <Text className="font-JakartaExtraBold text-2xl mb-2">
              Verification
            </Text>
            <Text className="font-Jakarta mb-5">
              We've sent a verification code to {form.email}.
            </Text>
            <InputField
              label={"Code"}
              icon={icons.lock}
              placeholder={"12345"}
              value={verification.code}
              keyboardType="numeric"
              onChangeText={(code) =>
                setVerification({ ...verification, code })
              }
            />
            {verification.error && (
              <Text className="text-red-500 text-sm mt-1">
                {verification.error}
              </Text>
            )}
            <CustomButton
              title="Verify Email"
              onPress={onPressVerify}
              className="mt-5 bg-success-500"
            />
          </View>
        </ReactNativeModal>
        <ReactNativeModal isVisible={showSuccessModal}>
          <View className="bg-white px-7 py-9 rounded-2xl min-h-[300px]">
            <Image
              source={images.check}
              className="w-[110px] h-[110px] mx-auto my-5"
            />
            <Text className="text-3xl font-JakartaBold text-center">
              Verified
            </Text>
            <Text className="text-base text-gray-400 font-Jakarta text-center mt-2">
              You have successfully verified your account.
            </Text>
            <CustomButton
              title="Browse Home"
              className="mt-5"
              onPress={() => {
                setShowSuccessModal(false)
                router.push(`/(root)/(tabs)/home`);
              }}
            />
          </View>
        </ReactNativeModal>
      </View>
    </ScrollView>
  );
};

export default SignUp;