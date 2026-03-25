import React, { useEffect } from "react";
import { View, Image } from "react-native";
import images from "../../constant/images";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SplashScreen = ({ navigation }: any) => {

  useEffect(() => {
    const checkLogin = async () => {
      try {
        const user = await AsyncStorage.getItem("user");

        setTimeout(() => {
          if (user) {
            navigation.replace("Main"); // auto login
          } else {
            navigation.replace("Login"); // need login
          }
        }, 2000);

      } catch (error) {
        navigation.replace("Login");
      }
    };

    checkLogin();
  }, []);

  return (
    <View className="flex-1 justify-center items-center bg-white">
      <Image
        source={images.logo}
        className="w-45 h-40"
        resizeMode="contain"
      />
    </View>
  );
};

export default SplashScreen;