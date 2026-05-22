import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import * as NavigationBar from 'expo-navigation-bar';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';


export const unstable_settings = {
  initialRouteName: 'login',
};

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS === 'android') {
      // Configuramos la barra de navegación de Android para que los botones 
      // (círculo, cuadrado, triángulo) sean oscuros sobre el fondo blanco.
      NavigationBar.setButtonStyleAsync('dark');
    }
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={DefaultTheme}>
        <Stack>
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        <StatusBar style="dark" backgroundColor="#ffffff" translucent={false} />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
