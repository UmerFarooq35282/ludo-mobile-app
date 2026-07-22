import { useEffect, useRef, useState } from "react";

import { Animated, StyleSheet, View } from "react-native";

interface AnimatedDiceProps {
  value: number | null;
  isRolling: boolean;
  size?: number;
}

const DOT_POSITIONS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function normalizeDiceValue(value: number | null): number {
  if (typeof value === "number" && value >= 1 && value <= 6) {
    return value;
  }

  return 1;
}

export function AnimatedDice({
  value,
  isRolling,
  size = 64,
}: AnimatedDiceProps) {
  const rotation = useRef(new Animated.Value(0)).current;

  const scale = useRef(new Animated.Value(1)).current;

  const [displayedValue, setDisplayedValue] = useState(
    normalizeDiceValue(value),
  );

  useEffect(() => {
    if (!isRolling) {
      setDisplayedValue(normalizeDiceValue(value));

      rotation.setValue(0);
      scale.setValue(1);

      return;
    }

    const valueTimer = setInterval(() => {
      setDisplayedValue(Math.floor(Math.random() * 6) + 1);
    }, 90);

    rotation.setValue(0);

    const animation = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(rotation, {
            toValue: 1,
            duration: 240,
            useNativeDriver: true,
          }),

          Animated.timing(scale, {
            toValue: 1.09,
            duration: 120,
            useNativeDriver: true,
          }),
        ]),

        Animated.timing(scale, {
          toValue: 1,
          duration: 120,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();

    return () => {
      clearInterval(valueTimer);
      animation.stop();

      rotation.setValue(0);
      scale.setValue(1);

      setDisplayedValue(normalizeDiceValue(value));
    };
  }, [isRolling, rotation, scale, value]);

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const activeDots = DOT_POSITIONS[displayedValue] ?? DOT_POSITIONS[1];

  const dotSize = Math.max(size * 0.105, 5);

  return (
    <Animated.View
      style={[
        styles.dice,
        {
          width: size,
          height: size,
          borderRadius: size * 0.23,
          padding: size * 0.16,

          transform: [
            {
              rotate,
            },
            {
              scale,
            },
          ],
        },
      ]}
    >
      {Array.from({
        length: 9,
      }).map((_, index) => (
        <View key={index} style={styles.dotPosition}>
          {activeDots.includes(index) ? (
            <View
              style={[
                styles.dot,
                {
                  width: dotSize,
                  height: dotSize,
                  borderRadius: dotSize / 2,
                },
              ]}
            />
          ) : null}
        </View>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dice: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDD9FF",
    flexDirection: "row",
    flexWrap: "wrap",

    shadowColor: "#241B66",
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 5,
    },

    elevation: 6,
  },

  dotPosition: {
    width: "33.333%",
    height: "33.333%",
    alignItems: "center",
    justifyContent: "center",
  },

  dot: {
    backgroundColor: "#5E55E7",
  },
});
