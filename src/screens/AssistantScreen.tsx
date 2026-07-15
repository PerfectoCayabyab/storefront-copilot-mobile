import React, { useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { streamChat } from "../lib/api";
import { colors, spacing } from "../lib/theme";
import { ChatMessage, Store } from "../lib/types";
import { Input } from "../components/ui";

const SUGGESTIONS = [
  "What are my top sellers?",
  "Which products are low on stock?",
  "Recommend a gift under $50",
];

const AssistantScreen = ({ store }: { store: Store }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const listRef = useRef<FlatList>(null);

  const send = async (text: string) => {
    const message = text.trim();
    // Guard with a ref, not state — rapid taps fire before setBusy commits.
    if (!message || sending.current) {
      return;
    }
    sending.current = true;
    setInput("");
    setBusy(true);

    const history = messages;
    setMessages((prev) => [
      ...prev,
      { role: "user", text: message },
      { role: "model", text: "" },
    ]);

    try {
      await streamChat(store.id, message, history, (chunk) => {
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = {
            role: "model",
            text: next[next.length - 1].text + chunk,
          };
          return next;
        });
        listRef.current?.scrollToEnd({ animated: false });
      });
    } catch (err) {
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = {
          role: "model",
          text:
            err instanceof Error
              ? `⚠️ ${err.message}`
              : "⚠️ Something went wrong.",
        };
        return next;
      });
    } finally {
      sending.current = false;
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={{ padding: spacing(4), gap: spacing(3) }}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>
              Ask about {store.name}
            </Text>
            <Text style={styles.emptyBody}>
              The assistant answers from your live catalog using retrieval
              over product embeddings.
            </Text>
            <View style={{ gap: spacing(2.5), width: "100%" }}>
              {SUGGESTIONS.map((s) => (
                <Pressable
                  key={s}
                  style={styles.suggestion}
                  onPress={() => send(s)}
                >
                  <Text style={styles.suggestionText}>{s}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.bubble,
              item.role === "user" ? styles.userBubble : styles.modelBubble,
            ]}
          >
            <Text style={styles.bubbleText}>
              {item.text || (busy ? "…" : "")}
            </Text>
          </View>
        )}
      />

      <View style={styles.composer}>
        <View style={{ flex: 1 }}>
          <Input
            placeholder="Ask your copilot…"
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => send(input)}
            returnKeyType="send"
          />
        </View>
        <Pressable
          style={[styles.sendButton, (!input.trim() || busy) && { opacity: 0.4 }]}
          onPress={() => send(input)}
          disabled={!input.trim() || busy}
        >
          <Ionicons name="arrow-up" size={20} color="#04281c" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  emptyWrap: {
    alignItems: "center",
    gap: spacing(3),
    paddingTop: spacing(12),
    paddingHorizontal: spacing(4),
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  emptyBody: {
    color: colors.textDim,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: spacing(3),
  },
  suggestion: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing(3.5),
  },
  suggestionText: {
    color: colors.text,
    fontSize: 14,
  },
  bubble: {
    maxWidth: "85%",
    borderRadius: 16,
    padding: spacing(3.5),
  },
  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: colors.accentDark,
    borderBottomRightRadius: 4,
  },
  modelBubble: {
    alignSelf: "flex-start",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 21,
  },
  composer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing(3),
    padding: spacing(4),
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
  },
  sendButton: {
    backgroundColor: colors.accent,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default AssistantScreen;
