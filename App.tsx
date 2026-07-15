import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer, DarkTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import type { Session } from "@supabase/supabase-js";

import { supabase } from "./src/lib/supabase";
import { colors } from "./src/lib/theme";
import type { Store } from "./src/lib/types";
import LoginScreen from "./src/screens/LoginScreen";
import CreateStoreScreen from "./src/screens/CreateStoreScreen";
import OverviewScreen from "./src/screens/OverviewScreen";
import ProductsScreen from "./src/screens/ProductsScreen";
import OrdersScreen from "./src/screens/OrdersScreen";
import AssistantScreen from "./src/screens/AssistantScreen";

const Tab = createBottomTabNavigator();

const TAB_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Overview: "stats-chart",
  Products: "pricetags",
  Orders: "receipt",
  Assistant: "sparkles",
};

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bg,
    card: colors.surface,
    border: colors.border,
    text: colors.text,
    primary: colors.accent,
  },
};

const Loading = () => (
  <View
    style={{
      flex: 1,
      backgroundColor: colors.bg,
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <ActivityIndicator color={colors.accent} size="large" />
  </View>
);

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [store, setStore] = useState<Store | null>(null);
  const [storeReady, setStoreReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
      }
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  const loadStore = useCallback(async () => {
    setStoreReady(false);
    const { data } = await supabase
      .from("stores")
      .select("*")
      .order("created_at")
      .limit(1);
    setStore(data?.[0] ?? null);
    setStoreReady(true);
  }, []);

  useEffect(() => {
    if (session) {
      loadStore();
    } else {
      setStore(null);
      setStoreReady(false);
    }
  }, [session, loadStore]);

  let content: React.ReactNode;
  if (!authReady) {
    content = <Loading />;
  } else if (!session) {
    content = <LoginScreen />;
  } else if (!storeReady) {
    content = <Loading />;
  } else if (!store) {
    content = <CreateStoreScreen onCreated={loadStore} />;
  } else {
    content = (
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerStyle: { backgroundColor: colors.surface },
          headerTitleStyle: { color: colors.text, fontWeight: "700" },
          headerRight: () => (
            <Pressable
              onPress={() => supabase.auth.signOut()}
              style={{ paddingHorizontal: 16 }}
              accessibilityLabel="Sign out"
            >
              <Ionicons name="log-out-outline" size={22} color={colors.textDim} />
            </Pressable>
          ),
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textDim,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name={TAB_ICONS[route.name]} size={size} color={color} />
          ),
        })}
      >
        <Tab.Screen name="Overview">
          {() => <OverviewScreen store={store} />}
        </Tab.Screen>
        <Tab.Screen name="Products">
          {() => <ProductsScreen store={store} />}
        </Tab.Screen>
        <Tab.Screen name="Orders">
          {() => <OrdersScreen store={store} />}
        </Tab.Screen>
        <Tab.Screen name="Assistant">
          {() => <AssistantScreen store={store} />}
        </Tab.Screen>
      </Tab.Navigator>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navTheme}>
        <StatusBar style="light" />
        {content}
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
