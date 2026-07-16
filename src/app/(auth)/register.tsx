import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AuthScreenLayout } from "@/components/auth/AuthScreenLayout";
import { AppTextField } from "@/components/forms/AppTextField";
import { AppButton } from "@/components/ui/AppButton";
import { ROUTES } from "@/constants/routes";
import { getApiErrorMessage } from "@/services/api/api-error";
import { COLORS, SPACING } from "@/theme";
import { Alert } from "react-native";

import { useAuth } from "@/features/auth/AuthContext";

interface RegisterForm {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

type RegisterErrors = Partial<Record<keyof RegisterForm, string>>;

const INITIAL_FORM: RegisterForm = {
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterScreen() {
  const [form, setForm] = useState<RegisterForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const { signUp } = useAuth();

  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: keyof RegisterForm, value: string): void {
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
    const nextErrors: RegisterErrors = {};

    if (form.username.trim().length < 3) {
      nextErrors.username = "Username must contain at least 3 characters.";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!form.email.includes("@")) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (form.password.length < 8) {
      nextErrors.password = "Password must contain at least 8 characters.";
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = "Confirm your password.";
    } else if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  async function handleRegister(): Promise<void> {
    if (!validateForm() || isSubmitting) {
      return;
    }

    try {
      setIsSubmitting(true);

      await signUp({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
    } catch (error) {
      console.error("Registration failed:", error);

      Alert.alert(
        "Unable to create account",
        getApiErrorMessage(error, "Account could not be created."),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthScreenLayout
      title="Create your account"
      subtitle="Join the game, invite friends and start winning."
    >
      <AppTextField
        label="Username"
        icon="person-outline"
        placeholder="Choose a username"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="next"
        value={form.username}
        error={errors.username}
        onChangeText={(value) => updateField("username", value)}
      />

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
        placeholder="Minimum 8 characters"
        secureTextEntry
        returnKeyType="next"
        value={form.password}
        error={errors.password}
        onChangeText={(value) => updateField("password", value)}
      />

      <AppTextField
        label="Confirm password"
        icon="shield-checkmark-outline"
        placeholder="Enter your password again"
        secureTextEntry
        returnKeyType="done"
        value={form.confirmPassword}
        error={errors.confirmPassword}
        onChangeText={(value) => updateField("confirmPassword", value)}
        onSubmitEditing={handleRegister}
      />

      <View style={styles.buttonContainer}>
        <AppButton
          title="Create account"
          isLoading={isSubmitting}
          disabled={isSubmitting}
          onPress={() => {
            void handleRegister();
          }}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account?</Text>

        <Pressable
          accessibilityRole="link"
          onPress={() => router.replace(ROUTES.LOGIN)}
        >
          <Text style={styles.footerLink}> Sign in</Text>
        </Pressable>
      </View>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  buttonContainer: {
    marginTop: SPACING.sm,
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
