import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { api } from "../lib/api";
import { supabase } from "../lib/supabase";
import { colors, spacing } from "../lib/theme";
import { formatMoney, Product, ProductStatus, Store } from "../lib/types";
import { Button, Card, Chip, EmptyState, Input } from "../components/ui";

const STATUSES: ProductStatus[] = ["active", "draft", "archived"];

const EditSheet = ({
  store,
  product,
  onClose,
  onSaved,
}: {
  store: Store;
  product: Product;
  onClose: () => void;
  onSaved: (updated: Product) => void;
}) => {
  const [price, setPrice] = useState(String(product.price));
  const [inventory, setInventory] = useState(String(product.inventory));
  const [status, setStatus] = useState<ProductStatus>(product.status);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      const { product: updated } = await api<{ product: Product }>(
        `/api/products/${product.id}`,
        {
          method: "PATCH",
          body: {
            price: Number(price),
            inventory: Math.round(Number(inventory)),
            status,
          },
        }
      );
      onSaved(updated);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.sheet}>
        <Text style={styles.sheetTitle}>{product.title}</Text>
        {product.category ? (
          <Text style={styles.sheetMeta}>{product.category}</Text>
        ) : null}

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Input
              label={`Price (${store.currency})`}
              value={price}
              onChangeText={setPrice}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label="Inventory"
              value={inventory}
              onChangeText={setInventory}
              keyboardType="number-pad"
            />
          </View>
        </View>

        <View style={{ gap: spacing(1.5) }}>
          <Text style={styles.label}>Status</Text>
          <View style={styles.row}>
            {STATUSES.map((s) => (
              <Pressable
                key={s}
                onPress={() => setStatus(s)}
                style={[
                  styles.statusOption,
                  status === s && styles.statusOptionActive,
                ]}
              >
                <Text
                  style={[
                    styles.statusOptionText,
                    status === s && { color: "#04281c" },
                  ]}
                >
                  {s}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
        <Button title="Save changes" onPress={save} loading={busy} />
        <Button title="Cancel" variant="ghost" onPress={onClose} />
      </View>
    </Modal>
  );
};

const ProductsScreen = ({ store }: { store: Store }) => {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("store_id", store.id)
      .order("title");
    setProducts(data ?? []);
  }, [store.id]);

  useEffect(() => {
    load();
  }, [load]);

  const visible = (products ?? []).filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: spacing(4), paddingBottom: 0 }}>
        <Input
          placeholder="Search products…"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <FlatList
        data={visible}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing(4), gap: spacing(3) }}
        ListEmptyComponent={
          <EmptyState
            text={products === null ? "Loading…" : "No products found."}
          />
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => setEditing(item)}>
            <Card style={styles.productCard}>
              <View style={{ flex: 1, gap: spacing(1.5) }}>
                <Text style={styles.productTitle}>{item.title}</Text>
                <View style={styles.metaRow}>
                  <Chip label={item.status} />
                  <Text
                    style={[
                      styles.inventory,
                      item.inventory <= 5 && { color: colors.warning },
                    ]}
                  >
                    {item.inventory} in stock
                  </Text>
                </View>
              </View>
              <Text style={styles.price}>
                {formatMoney(Number(item.price), store.currency)}
              </Text>
            </Card>
          </Pressable>
        )}
      />

      {editing ? (
        <EditSheet
          store={store}
          product={editing}
          onClose={() => setEditing(null)}
          onSaved={(updated) =>
            setProducts(
              (prev) =>
                prev?.map((p) => (p.id === updated.id ? updated : p)) ?? null
            )
          }
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  productCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing(3),
  },
  productTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing(3),
  },
  inventory: {
    color: colors.textDim,
    fontSize: 12,
  },
  price: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing(5),
    gap: spacing(4),
  },
  sheetTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  sheetMeta: {
    color: colors.textDim,
    fontSize: 13,
    marginTop: -spacing(2.5),
  },
  row: {
    flexDirection: "row",
    gap: spacing(3),
  },
  label: {
    color: colors.textDim,
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  statusOption: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingVertical: spacing(2.5),
    alignItems: "center",
  },
  statusOptionActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  statusOptionText: {
    color: colors.textDim,
    fontWeight: "600",
    textTransform: "capitalize",
    fontSize: 13,
  },
});

export default ProductsScreen;
