import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { supabase } from "../lib/supabase";
import { colors, spacing } from "../lib/theme";
import { Button, Card, Input } from "../components/ui";

const LoginScreen = () => {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setNotice(null);
    const auth =
      mode === "signin"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    setBusy(false);

    if (auth.error) {
      setNotice(auth.error.message);
      return;
    }
    if (mode === "signup" && !auth.data.session) {
      setNotice("Check your inbox to confirm your email, then sign in.");
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.wrap}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.brand}>
        <Text style={styles.logo}>
          Storefront <Text style={{ color: colors.accent }}>Copilot</Text>
        </Text>
        <Text style={styles.tagline}>Your store, in your pocket.</Text>
      </View>

      <Card style={{ gap: spacing(4) }}>
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@store.com"
        />
        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="••••••••"
        />
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}
        <Button
          title={mode === "signin" ? "Sign in" : "Create account"}
          onPress={submit}
          loading={busy}
          disabled={!email || !password}
        />
        <Button
          title={
            mode === "signin"
              ? "New here? Create an account"
              : "Have an account? Sign in"
          }
          variant="ghost"
          onPress={() => setMode(mode === "signin" ? "signup" : "signin")}
        />
      </Card>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: colors.bg,
    justifyContent: "center",
    padding: spacing(6),
    gap: spacing(8),
  },
  brand: {
    alignItems: "center",
    gap: spacing(2),
  },
  logo: {
    color: colors.text,
    fontSize: 30,
    fontWeight: "800",
  },
  tagline: {
    color: colors.textDim,
    fontSize: 15,
  },
  notice: {
    color: colors.warning,
    fontSize: 13,
    textAlign: "center",
  },
});

export default LoginScreen;
