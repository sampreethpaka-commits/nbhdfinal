import React, { useEffect } from "react";
import { StyleSheet, View, Dimensions } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import Svg, { Path, Circle } from "react-native-svg";
import { useRouter } from "expo-router";
import Theme from "@/theme";

const { width, height } = Dimensions.get("window");

// Animated SVG Path and Circle wrappers
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

export default function OpeningAnimation() {
  const router = useRouter();

  // Animation values
  const dotOpacity = useSharedValue(0);
  const dotScale = useSharedValue(0.8);

  const linesScale = useSharedValue(0.5);
  const linesOpacity = useSharedValue(0);
  const linesRotation = useSharedValue(0);

  const monogramStrokeDash = useSharedValue(120);
  const monogramOpacity = useSharedValue(0);

  const wordmarkOpacity = useSharedValue(0);
  const wordmarkTranslateY = useSharedValue(10);

  const screenOpacity = useSharedValue(1);

  useEffect(() => {
    // Phase 1: Dot appears (0 - 0.5s)
    dotOpacity.value = withTiming(1, {
      duration: 500,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });
    dotScale.value = withTiming(1, {
      duration: 500,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });

    // Phase 2: Dot expands into rotating lines (0.5s - 1.5s)
    linesOpacity.value = withDelay(
      400,
      withTiming(1, { duration: 300, easing: Easing.linear })
    );
    linesScale.value = withDelay(
      400,
      withTiming(1, {
        duration: 800,
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      })
    );
    linesRotation.value = withDelay(
      400,
      withTiming(2 * Math.PI, {
        duration: 1200,
        easing: Easing.bezier(0.25, 0.46, 0.45, 0.94),
      })
    );

    // Fade out rotating lines as monogram appears
    dotOpacity.value = withDelay(1200, withTiming(0, { duration: 300 }));
    linesOpacity.value = withDelay(1200, withTiming(0, { duration: 300 }));

    // Phase 3: Monogram draws (1.5s - 2.3s)
    monogramOpacity.value = withDelay(1100, withTiming(1, { duration: 200 }));
    monogramStrokeDash.value = withDelay(
      1100,
      withTiming(0, {
        duration: 900,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      })
    );

    // Phase 4: Wordmark fade-in (2.3s - 2.8s)
    wordmarkOpacity.value = withDelay(
      1900,
      withTiming(1, { duration: 500, easing: Easing.ease })
    );
    wordmarkTranslateY.value = withDelay(
      1900,
      withTiming(0, {
        duration: 500,
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      })
    );

    // Transition to Auth / Role selection (2.8s - 3.2s)
    screenOpacity.value = withDelay(
      2800,
      withTiming(0, { duration: 400 }, (finished) => {
        if (finished) {
          runOnJS(navigateNext)();
        }
      })
    );
  }, []);

  const navigateNext = () => {
    router.replace("/(auth)/login");
  };

  // Animated styles
  const dotStyle = useAnimatedStyle(() => ({
    opacity: dotOpacity.value,
    transform: [{ scale: dotScale.value }],
  }));

  const linesStyle = useAnimatedStyle(() => ({
    opacity: linesOpacity.value,
    transform: [
      { scale: linesScale.value },
      { rotate: `${(linesRotation.value * 180) / Math.PI}deg` },
    ],
  }));

  const monogramStyle = useAnimatedStyle(() => ({
    opacity: monogramOpacity.value,
  }));

  const wordmarkStyle = useAnimatedStyle(() => ({
    opacity: wordmarkOpacity.value,
    transform: [{ translateY: wordmarkTranslateY.value }],
  }));

  const screenStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
  }));

  return (
    <Animated.View style={[styles.container, screenStyle]}>
      <View style={styles.centerContainer}>
        {/* Swirling Arc Lines */}
        <Animated.View style={[styles.absolute, linesStyle]}>
          <Svg width={120} height={120} viewBox="0 0 120 120">
            {/* Elegant luxury loading rings */}
            <Circle
              cx="60"
              cy="60"
              r="40"
              stroke={Theme.colors.gold}
              strokeWidth="1"
              strokeDasharray="60 180"
              fill="none"
              opacity="0.3"
            />
            <Circle
              cx="60"
              cy="60"
              r="30"
              stroke={Theme.colors.gold}
              strokeWidth="0.8"
              strokeDasharray="40 120"
              fill="none"
              opacity="0.5"
            />
          </Svg>
        </Animated.View>

        {/* Central Gold Dot */}
        <Animated.View style={[styles.absolute, dotStyle]}>
          <Svg width={20} height={20} viewBox="0 0 20 20">
            <Circle cx="10" cy="10" r="4" fill={Theme.colors.gold} />
          </Svg>
        </Animated.View>

        {/* Calligraphy N Monogram */}
        <Animated.View style={[styles.absolute, monogramStyle]}>
          <Svg width={100} height={100} viewBox="0 0 100 100">
            {/* Styled monogram N using elegant paths */}
            <AnimatedPath
              d="M 35 75 L 35 25 L 65 75 L 65 25"
              stroke={Theme.colors.gold}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              strokeDasharray="120"
              strokeDashoffset={monogramStrokeDash as any}
            />
          </Svg>
        </Animated.View>
      </View>

      {/* Wordmark */}
      <Animated.View style={[styles.wordmarkContainer, wordmarkStyle]}>
        <Animated.Text style={styles.wordmark}>N B H D</Animated.Text>
        <Animated.Text style={styles.subtext}>
          LUXURY RESIDENTIAL OS
        </Animated.Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  centerContainer: {
    width: 150,
    height: 150,
    alignItems: "center",
    justifyContent: "center",
  },
  absolute: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  wordmarkContainer: {
    position: "absolute",
    bottom: 80,
    alignItems: "center",
  },
  wordmark: {
    fontFamily: Theme.fonts.display,
    fontSize: 22,
    fontWeight: "300",
    letterSpacing: 8,
    color: Theme.colors.textPrimary,
    marginBottom: 6,
  },
  subtext: {
    fontFamily: Theme.fonts.sans,
    fontSize: 9,
    fontWeight: "400",
    letterSpacing: 3,
    color: Theme.colors.textSecondary,
    opacity: 0.8,
  },
});
