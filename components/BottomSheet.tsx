import React, { useEffect } from "react";
import {
  StyleSheet,
  View,
  Modal,
  Pressable,
  Dimensions,
  Text,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Theme from "@/theme";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export default function BottomSheet({
  visible,
  onClose,
  title,
  children,
}: BottomSheetProps) {
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const backdropOpacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, { damping: 20, stiffness: 120 });
      backdropOpacity.value = withTiming(0.4, { duration: 300 });
    } else {
      translateY.value = withTiming(SCREEN_HEIGHT, { duration: 250 });
      backdropOpacity.value = withTiming(0, { duration: 200 });
    }
  }, [visible]);

  const animatedSheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const animatedBackdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const handleClose = () => {
    translateY.value = withTiming(SCREEN_HEIGHT, { duration: 250 });
    backdropOpacity.value = withTiming(0, { duration: 200 }, (finished) => {
      if (finished) {
        // Callback in main thread
      }
    });
    // Delay onClose slightly to let animation finish
    setTimeout(onClose, 250);
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        {/* Backdrop overlay */}
        <Pressable style={StyleSheet.absoluteFill} onPress={handleClose}>
          <Animated.View style={[styles.backdrop, animatedBackdropStyle]} />
        </Pressable>

        {/* Slide up sheet */}
        <Animated.View style={[styles.sheet, animatedSheetStyle]}>
          <View style={styles.dragHandle} />
          {title && (
            <View style={styles.header}>
              <Text style={styles.title}>{title}</Text>
            </View>
          )}
          <View style={styles.content}>{children}</View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#000",
  },
  sheet: {
    backgroundColor: Theme.colors.background,
    borderTopLeftRadius: Theme.radius.xxl,
    borderTopRightRadius: Theme.radius.xxl,
    paddingTop: Theme.spacing.md,
    paddingBottom: Theme.spacing.xxxl,
    paddingHorizontal: Theme.spacing.xxl,
    maxHeight: SCREEN_HEIGHT * 0.85,
    borderWidth: 1.5,
    borderColor: Theme.colors.border,
    borderBottomWidth: 0,
  },
  dragHandle: {
    width: 40,
    height: 5,
    backgroundColor: Theme.colors.border,
    borderRadius: 2.5,
    alignSelf: "center",
    marginBottom: Theme.spacing.md,
  },
  header: {
    paddingVertical: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
    alignItems: "center",
  },
  title: {
    fontFamily: Theme.fonts.display,
    fontSize: 18,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
    letterSpacing: 0.5,
  },
  content: {
    minHeight: 100,
  },
});
