import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { colors, spacing, statusColors } from "../lib/theme";

export const Screen = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.screen}>{children}</View>
);

export const Card = ({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: object;
}) => <View style={[styles.card, style]}>{children}</View>;

export const Chip = ({ label }: { label: string }) => (
  <View
    style={[
      styles.chip,
      { borderColor: statusColors[label] ?? colors.border },
    ]}
  >
    <Text
      style={[styles.chipText, { color: statusColors[label] ?? colors.textDim }]}
    >
      {label}
    </Text>
  </View>
);

export const Button = ({
  title,
  onPress,
  variant = "primary",
  disabled,
  loading,
}: {
  title: string;
  onPress: () => void;
  variant?: "primary" | "ghost" | "danger";
  disabled?: boolean;
  loading?: boolean;
}) => (
  <Pressable
    onPress={onPress}
    disabled={disabled || loading}
    style={({ pressed }) => [
      styles.button,
      variant === "primary" && styles.buttonPrimary,
      variant === "ghost" && styles.buttonGhost,
      variant === "danger" && styles.buttonDanger,
      (disabled || loading) && { opacity: 0.5 },
      pressed && { opacity: 0.8 },
    ]}
  >
    {loading ? (
      <ActivityIndicator color={variant === "primary" ? "#04281c" : colors.text} />
    ) : (
      <Text
        style={[
          styles.buttonText,
          variant === "primary" && { color: "#04281c" },
          variant === "danger" && { color: "#fff" },
        ]}
      >
        {title}
      </Text>
    )}
  </Pressable>
);

export const Input = (props: TextInputProps & { label?: string }) => (
  <View style={{ gap: spacing(1.5) }}>
    {props.label ? <Text style={styles.inputLabel}>{props.label}</Text> : null}
    <TextInput
      placeholderTextColor={colors.textDim}
      {...props}
      style={[styles.input, props.style]}
    />
  </View>
);

export const EmptyState = ({ text }: { text: string }) => (
  <View style={styles.empty}>
    <Text style={{ color: colors.textDim, textAlign: "center" }}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: spacing(4),
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing(4),
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: spacing(2.5),
    paddingVertical: spacing(0.75),
    alignSelf: "flex-start",
  },
  chipText: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  button: {
    borderRadius: 10,
    paddingVertical: spacing(3),
    paddingHorizontal: spacing(4),
    alignItems: "center",
    justifyContent: "center",
  },
  buttonPrimary: {
    backgroundColor: colors.accent,
  },
  buttonGhost: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonDanger: {
    backgroundColor: colors.danger,
  },
  buttonText: {
    fontWeight: "700",
    color: colors.text,
    fontSize: 15,
  },
  inputLabel: {
    color: colors.textDim,
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    color: colors.text,
    paddingHorizontal: spacing(3.5),
    paddingVertical: spacing(3),
    fontSize: 15,
  },
  empty: {
    padding: spacing(10),
    alignItems: "center",
  },
});
