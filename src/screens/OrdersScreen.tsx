import React, { useCallback, useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { supabase } from "../lib/supabase";
import { colors, spacing } from "../lib/theme";
import { formatMoney, Order, Store } from "../lib/types";
import { Card, Chip, EmptyState } from "../components/ui";

const OrdersScreen = ({ store }: { store: Store }) => {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("orders")
      .select("*")
      .eq("store_id", store.id)
      .order("placed_at", { ascending: false })
      .limit(100);
    setOrders(data ?? []);
  }, [store.id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.bg }}
      data={orders ?? []}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ padding: spacing(4), gap: spacing(3) }}
      refreshing={refreshing}
      onRefresh={async () => {
        setRefreshing(true);
        await load();
        setRefreshing(false);
      }}
      ListEmptyComponent={
        <EmptyState text={orders === null ? "Loading…" : "No orders yet."} />
      }
      renderItem={({ item }) => (
        <Card style={styles.card}>
          <View style={{ flex: 1, gap: spacing(1.5) }}>
            <Text style={styles.customer}>{item.customer_name}</Text>
            <Text style={styles.date}>
              {new Date(item.placed_at).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </Text>
          </View>
          <View style={{ alignItems: "flex-end", gap: spacing(1.5) }}>
            <Text style={styles.total}>
              {formatMoney(Number(item.total), store.currency)}
            </Text>
            <Chip label={item.status} />
          </View>
        </Card>
      )}
    />
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
  },
  customer: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  date: {
    color: colors.textDim,
    fontSize: 12,
  },
  total: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
});

export default OrdersScreen;
