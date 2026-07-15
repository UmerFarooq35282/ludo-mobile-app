import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AuthScreenLayout } from "@/components/auth/AuthScreenLayout";
import { AppTextField } from "@/components/forms/AppTextField";
import { AppButton } from "@/components/ui/AppButton";
import { ROUTES } from "@/constants/routes";
import { COLORS, SPACING } from "@/theme";

interface LoginForm {
  email: string;
  password: string;
}

type LoginErrors = Partial<Record<keyof LoginForm, string>>;

const INITIAL_FORM: LoginForm = {
  email: "",
  password: "",
};

export default function LoginScreen() {
  const [form, setForm] = useState<LoginForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<LoginErrors>({});

  function updateField(field: keyof LoginForm, value: string): void {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));
  }

  function validateForm(): boolean {
    const nextErrors: LoginErrors = {};
    const normalizedEmail = form.email.trim();

    if (!normalizedEmail) {
      nextErrors.email = "Email address is required.";
    } else if (!normalizedEmail.includes("@")) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!form.password) {
      nextErrors.password = "Password is required.";
    } else if (form.password.length < 8) {
      nextErrors.password = "Password must contain at least 8 characters.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  function handleLogin(): void {
    if (!validateForm()) {
      return;
    }

    /*
     * Temporary UI navigation.
     * Backend login API will replace this in the authentication lesson.
     */
    router.replace(ROUTES.HOME);
  }

  return (
    <AuthScreenLayout
      title="Welcome back"
      subtitle="Sign in to continue playing with your friends."
    >
      <AppTextField
        label="Email address"
        icon="mail-outline"
        placeholder="name@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="next"
        value={form.email}
        error={errors.email}
        onChangeText={(value) => updateField("email", value)}
      />

      <AppTextField
        label="Password"
        icon="lock-closed-outline"
        placeholder="Enter your password"
        secureTextEntry
        returnKeyType="done"
        value={form.password}
        error={errors.password}
        onChangeText={(value) => updateField("password", value)}
        onSubmitEditing={handleLogin}
      />

      <Pressable
        accessibilityRole="button"
        onPress={() => {
          // Forgot-password route will be added later.
        }}
        style={styles.forgotButton}
      >
        <Text style={styles.forgotText}>Forgot password?</Text>
      </Pressable>

      <View style={styles.buttonContainer}>
        <AppButton title="Sign in" onPress={handleLogin} />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>New to Ludo Arena?</Text>

        <Pressable
          accessibilityRole="link"
          onPress={() => router.push(ROUTES.REGISTER)}
        >
          <Text style={styles.footerLink}> Create account</Text>
        </Pressable>
      </View>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  forgotButton: {
    alignSelf: "flex-end",
    marginTop: -SPACING.sm,
    paddingVertical: SPACING.sm,
  },

  forgotText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primary,
  },

  buttonContainer: {
    marginTop: SPACING.lg,
  },

  footer: {
    marginTop: SPACING.xxl,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },

  footerText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  footerLink: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.primary,
  },
});
