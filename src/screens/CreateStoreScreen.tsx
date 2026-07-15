import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { api } from "../lib/api";
import { supabase } from "../lib/supabase";
import { colors, spacing } from "../lib/theme";
import { Button, Card } from "../components/ui";

const CreateStoreScreen = ({ onCreated }: { onCreated: () => void }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const seed = async () => {
    setBusy(true);
    setError(null);
    try {
      await api<{ storeId: string }>("/api/stores", {
        method: "POST",
        body: { seedDemo: true },
      });
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <Card style={{ gap: spacing(4) }}>
        <Text style={styles.title}>No store yet</Text>
        <Text style={styles.body}>
          Spin up “Aurora Outfitters”, a fully seeded demo store with 16
          products and 60 days of orders — the same demo data as the web
          dashboard.
        </Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title="Create demo store" onPress={seed} loading={busy} />
        <Button
          title="Sign out"
          variant="ghost"
          onPress={() => supabase.auth.signOut()}
        />
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: colors.bg,
    justifyContent: "center",
    padding: spacing(6),
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
  body: {
    color: colors.textDim,
    fontSize: 14,
    lineHeight: 21,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
  },
});

export default CreateStoreScreen;
