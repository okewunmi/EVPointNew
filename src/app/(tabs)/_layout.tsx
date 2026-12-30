// import { Tabs, Redirect } from "expo-router";
// import { Ionicons, MaterialCommunityIcons, Octicons } from "@expo/vector-icons";
// import { ActivityIndicator, View } from "react-native";
// import { Colors } from "@/constants/Colors";
// import { useColorScheme } from "@/hooks/useColorScheme";
// import { useAuth } from "@/context/AuthContext";
// import { ThemedView } from "@/components/ThemedView";
// import { useSafeAreaInsets } from "react-native-safe-area-context";
// import React from "react";

// export default function TabLayout() {
//   const colorScheme = useColorScheme();
//   const { session, loading } = useAuth();
//   const insets = useSafeAreaInsets();

//   if (loading) {
//     return (
//       <ThemedView
//         style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
//       >
//         <ActivityIndicator size="large" color={Colors[colorScheme].tint} />
//       </ThemedView>
//     );
//   }

//   if (!session) {
//     return <Redirect href="/(auth)/sign-in" />;
//   }

//   return (
//     <Tabs
//       screenOptions={{
//         tabBarActiveTintColor: Colors[colorScheme].tabIconSelected,
//         tabBarInactiveTintColor: Colors[colorScheme].tabIconDefault,
//         headerShown: false,
//         tabBarStyle: {
//           height: 80 + insets.bottom,
//           paddingTop: 4,
//           paddingBottom: insets.bottom > 0 ? insets.bottom : 10,
//           backgroundColor: Colors[colorScheme].background,
//           //  borderTopWidth: 1,
//           borderTopColor: colorScheme === "dark" ? "#2A2D36" : "#EEEEEE",
//         },
//         tabBarBackground: () => (
//           <View style={{ flex: 1, backgroundColor: Colors[colorScheme].background }}>
//             <View
//               style={{
//                 position: "absolute",
//                 bottom: 8,
//                 alignSelf: "center",
//                 width: "35%",
//                 height: 4,
//                 borderRadius: 2,
//                 backgroundColor: colorScheme === "dark" ? "#4A4D56" : "#C8C8C8",
//               }}
//             />
//           </View>
//         ),
//         tabBarLabelStyle: {
//           fontSize: 10,
//           fontWeight: "500",
//           // marginTop: 2,
//         },
//       }}
//     >
//       <Tabs.Screen
//         name="index"
//         options={{
//           title: "Home",
//           tabBarIcon: ({ color, size }) => (
//             <Octicons name="home-fill" size={22} color={color} />
//           ),
//         }}
//       />
//       <Tabs.Screen
//         name="saved"
//         options={{
//           title: "Saved",
//           tabBarIcon: ({ color, size }) => (
//             <MaterialCommunityIcons
//               name="bookmark-minus-outline"
//               size={22}
//               color={color}
//             />
//           ),
//         }}
//       />
//       <Tabs.Screen
//         name="booking"
//         options={{
//           title: "My Booking",
//           tabBarIcon: ({ color, size }) => (
//             <Ionicons name="checkbox-outline" size={22} color={color} />
//           ),
//           // tabBarIcon: ({ color, size }) => <Ionicons name="settings" size={size} color={color} />,
//         }}
//       />
//       <Tabs.Screen
//         name="wallet"
//         options={{
//           title: "My Wallet",
//           tabBarIcon: ({ color, size }) => (
//             <Ionicons name="wallet" size={22} color={color} />
//           ),
//           // tabBarIcon: ({ color, size }) => <Ionicons name="settings" size={size} color={color} />,
//         }}
//       />
//       <Tabs.Screen
//         name="account"
//         options={{
//           title: "My Account",
//           tabBarIcon: ({ color, size }) => (
//             <Ionicons name="person" size={22} color={color} />
//           ),
//           // tabBarIcon: ({ color, size }) => <Ionicons name="settings" size={size} color={color} />,
//         }}
//       />
    
//     </Tabs>
//   );
// }


import { Tabs, Redirect } from "expo-router";
import { Ionicons, MaterialCommunityIcons, Octicons } from "@expo/vector-icons";
import { ActivityIndicator, View } from "react-native";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useAuth } from "@/context/AuthContext";
import { ThemedView } from "@/components/ThemedView";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import React from "react";

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { session, loading } = useAuth();
  const insets = useSafeAreaInsets();

  if (loading) {
    return (
      <ThemedView
        style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
      >
        <ActivityIndicator size="large" color={Colors[colorScheme].tint} />
      </ThemedView>
    );
  }

  if (!session) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme].tabIconSelected,
        tabBarInactiveTintColor: Colors[colorScheme].tabIconDefault,
        headerShown: false,
        tabBarStyle: {
          height: 80 + insets.bottom,
          paddingTop: 4,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 10,
          backgroundColor: Colors[colorScheme].background,
          //  borderTopWidth: 1,
          borderTopColor: colorScheme === "dark" ? "#2A2D36" : "#EEEEEE",
        },
        tabBarBackground: () => (
          <View style={{ flex: 1, backgroundColor: Colors[colorScheme].background }}>
            <View
              style={{
                position: "absolute",
                bottom: 8,
                alignSelf: "center",
                width: "35%",
                height: 4,
                borderRadius: 2,
                backgroundColor: colorScheme === "dark" ? "#4A4D56" : "#C8C8C8",
              }}
            />
          </View>
        ),
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "500",
          // marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Octicons name="home-fill" size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: "Saved",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="bookmark-minus-outline"
              size={22}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="booking"
        options={{
          title: "My Booking",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="checkbox-outline" size={22} color={color} />
          ),
          // tabBarIcon: ({ color, size }) => <Ionicons name="settings" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="wallet"
        options={{
          href: null, // hidden: no payment methods are stored
          title: "My Wallet",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="wallet" size={22} color={color} />
          ),
          // tabBarIcon: ({ color, size }) => <Ionicons name="settings" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: "My Account",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={22} color={color} />
          ),
          // tabBarIcon: ({ color, size }) => <Ionicons name="settings" size={size} color={color} />,
        }}
      />
    
    </Tabs>
  );
}