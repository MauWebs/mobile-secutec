import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import authService from '@/services/authentication/authService';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
const APP_STORE_BLUE = '#4D92E4';
const IOS_GRAY = '#8E8E93';
const INPUT_BG = '#F2F2F7';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) return;

    setIsLoading(true);
    setError('');

    try {
      await authService.login(email, password);
      router.replace('/(tabs)');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <ThemedView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.content}
        >
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Ionicons name="shield-checkmark" size={60} color={APP_STORE_BLUE} />
            </View>
            <ThemedText type="title" style={styles.title}>Secutec</ThemedText>
            <ThemedText style={styles.subtitle}>Gestión de Seguridad Profesional</ThemedText>
          </View>

          <View style={styles.form}>
            {/* Input de Correo */}
            <View style={[styles.inputWrapper, emailFocused && styles.inputFocused]}>
              <Ionicons name="mail-outline" size={20} color={emailFocused ? APP_STORE_BLUE : IOS_GRAY} style={styles.inputIcon} />
              <TextInput
                placeholder="Correo electrónico"
                placeholderTextColor={IOS_GRAY}
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
              />
            </View>

            {/* Input de Contraseña */}
            <View style={[styles.inputWrapper, passwordFocused && styles.inputFocused]}>
              <Ionicons name="lock-closed-outline" size={20} color={passwordFocused ? APP_STORE_BLUE : IOS_GRAY} style={styles.inputIcon} />
              <TextInput
                placeholder="Contraseña"
                placeholderTextColor={IOS_GRAY}
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={IOS_GRAY}
                />
              </TouchableOpacity>
            </View>
            {error ? <ThemedText style={{ color: 'red', marginBottom: 10 }}>{error}</ThemedText> : null}
            <TouchableOpacity
              style={[styles.button, (!email || !password || isLoading) && styles.buttonDisabled]}
              onPress={handleLogin}
              activeOpacity={0.8}
              disabled={!email || !password || isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <ThemedText style={styles.buttonText}>Iniciar Sesión</ThemedText>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </ThemedView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 25,
  },
  header: {
    alignItems: 'center',
    marginBottom: 50,
  },
  logoContainer: {
    marginBottom: 20,
    backgroundColor: '#F0F7FF',
    padding: 15,
    borderRadius: 25,
  },
  title: {
    fontSize: 38,
    fontWeight: 'bold',
    color: APP_STORE_BLUE,
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 16,
    color: IOS_GRAY,
    marginTop: 5,
    fontWeight: '500',
  },
  form: {
    width: '100%',
  },
  button: {
    backgroundColor: APP_STORE_BLUE,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    marginTop: 10,
  },
  buttonDisabled: {
    backgroundColor: '#B4D2F5',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: INPUT_BG,
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 15,
    height: 56,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  inputFocused: {
    borderColor: APP_STORE_BLUE,
    backgroundColor: 'white',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1C1C1E',
    height: '100%',
  },
  eyeIcon: {
    padding: 5,
  },
  forgotContainer: {
    alignSelf: 'flex-end',
    marginBottom: 25,
    marginTop: -5,
  },
  forgotText: {
    color: APP_STORE_BLUE,
    fontSize: 14,
    fontWeight: '600',
  },
});