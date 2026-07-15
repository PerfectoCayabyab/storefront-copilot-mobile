import React, { useCallback, useEffect, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { supabase } from "../lib/supabase";
import { colors, spacing } from "../lib/theme";
import { formatMoney, Order, Store } from "../lib/types";
import { Card, EmptyState } from "../components/ui";

type DayBucket = { label: string; total: number };

const StatCard = ({ label, value }: { label: string; value: string }) => (
  <Card style={styles.stat}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </Card>
);

const RevenueBars = ({ days }: { days: DayBucket[] }) => {
  const max = Math.max(...days.map((d) => d.total), 1);
  return (
    <View style={styles.chart}>
      {days.map((day, i) => (
        <View key={i} style={styles.chartCol}>
          <View
            style={[
              styles.chartBar,
              { height: `${Math.max((day.total / max) * 100, 2)}%` },
            ]}
          />
          {i % 7 === 0 ? (
            <Text style={styles.chartLabel}>{day.label}</Text>
          ) : (
            <Text style={styles.chartLabel}> </Text>
          )}
        </View>
      ))}
    </View>
  );
};

const OverviewScreen = ({ store }: { store: Store }) => {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [lowStock, setLowStock] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const since = new Date();
    since.setDate(since.getDate() - 30);

    const [orderRes, stockRes] = await Promise.all([
      supabase
        .from("orders")
        .select("*")
        .eq("store_id", store.id)
        .gte("placed_at", since.toISOString())
        .order("placed_at", { ascending: false }),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("store_id", store.id)
        .lte("inventory", 5)
        .eq("status", "active"),
    ]);

    setOrders(orderRes.data ?? []);
    setLowStock(stockRes.count ?? 0);
  }, [store.id]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const paidOrders = (orders ?? []).filter(
    (o) => o.status === "paid" || o.status === "fulfilled"
  );
  const revenue = paidOrders.reduce((sum, o) => sum + Number(o.total), 0);

  const days: DayBucket[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({
      label: `${d.getMonth() + 1}/${d.getDate()}`,
      total: paidOrders
        .filter((o) => o.placed_at.slice(0, 10) === key)
        .reduce((sum, o) => sum + Number(o.total), 0),
    });
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: spacing(4), gap: spacing(4) }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.accent}
        />
      }
    >
      <View>
        <Text style={styles.storeName}>{store.name}</Text>
        <Text style={styles.subtitle}>Last 30 days</Text>
      </View>

      <View style={styles.statRow}>
        <StatCard
          label="Revenue"
          value={formatMoney(revenue, store.currency)}
        />
        <StatCard label="Orders" value={String(paidOrders.length)} />
        <StatCard label="Low stock" value={String(lowStock)} />
      </View>

      <Card style={{ gap: spacing(3) }}>
        <Text style={styles.cardTitle}>Daily revenue</Text>
        {orders === null ? (
          <EmptyState text="Loading…" />
        ) : (
          <RevenueBars days={days} />
        )}
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  storeName: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.textDim,
    fontSize: 13,
    marginTop: spacing(1),
  },
  statRow: {
    flexDirection: "row",
    gap: spacing(3),
  },
  stat: {
    flex: 1,
    gap: spacing(1.5),
    padding: spacing(3.5),
  },
  statLabel: {
    color: colors.textDim,
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statValue: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
  },
  cardTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 140,
    gap: 2,
  },
  chartCol: {
    flex: 1,
    height: "100%",
    justifyContent: "flex-end",
  },
  chartBar: {
    backgroundColor: colors.accent,
    borderRadius: 2,
    opacity: 0.85,
  },
  chartLabel: {
    color: colors.textDim,
    fontSize: 8,
    marginTop: spacing(1),
  },
});

export default OverviewScreen;
