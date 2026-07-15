import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS, LAYOUT, RADIUS, SHADOWS, SPACING } from "@/theme";

interface AuthScreenLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthScreenLayout({
  title,
  subtitle,
  children,
}: AuthScreenLayoutProps) {
  const { width } = useWindowDimensions();

  const horizontalPadding = width < 380 ? SPACING.lg : SPACING.xxl;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingHorizontal: horizontalPadding },
          ]}
        >
          <View
            style={[
              styles.content,
              { maxWidth: Math.min(480, LAYOUT.maxContentWidth) },
            ]}
          >
            <View style={styles.brandSection}>
              <LinearGradient
                colors={["#5B4BFF", "#3929D9"]}
                style={styles.logo}
              >
                <Ionicons
                  name="game-controller"
                  size={34}
                  color={COLORS.white}
                />
              </LinearGradient>

              <Text style={styles.brandName}>Ludo Arena</Text>
            </View>

            <View style={styles.headingSection}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>

            <View style={styles.formCard}>{children}</View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  keyboardView: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingTop: SPACING.xxxl,
    paddingBottom: SPACING.xxxl,
    alignItems: "center",
    justifyContent: "center",
  },

  content: {
    width: "100%",
  },

  brandSection: {
    alignItems: "center",
  },

  logo: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.xl,
    alignItems: "center",
    justifyContent: "center",
    ...SHADOWS.card,
  },

  brandName: {
    marginTop: SPACING.md,
    fontSize: 17,
    fontWeight: "900",
    color: COLORS.primary,
  },

  headingSection: {
    marginTop: SPACING.xxxl,
    alignItems: "center",
  },

  title: {
    fontSize: 30,
    fontWeight: "900",
    textAlign: "center",
    color: COLORS.textPrimary,
  },

  subtitle: {
    marginTop: SPACING.sm,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    color: COLORS.textSecondary,
  },

  formCard: {
    marginTop: SPACING.xxl,
    padding: SPACING.xxl,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xxl,
    ...SHADOWS.card,
  },
});
