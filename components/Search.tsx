import React from "react";
import { StyleSheet, ViewStyle, StyleProp } from "react-native";
import { Search as SearchIcon, X } from "lucide-react-native";
import Theme from "@/theme";
import Input from "./Input";
import { Pressable } from "react-native";

interface SearchProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
}

export default function Search({
  value,
  onChangeText,
  placeholder = "Search...",
  style,
}: SearchProps) {
  return (
    <Input
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      containerStyle={[styles.container, style]}
      inputStyle={styles.input}
      icon={<SearchIcon size={18} color={Theme.colors.textSecondary} />}
      rightIcon={
        value.length > 0 ? (
          <Pressable onPress={() => onChangeText("")}>
            <X size={16} color={Theme.colors.textSecondary} />
          </Pressable>
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Theme.spacing.md,
  },
  input: {
    fontSize: 14,
  },
});
