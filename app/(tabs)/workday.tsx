import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar'; // Renombrado para evitar conflicto con Svg
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Dimensions, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';
import { useWorkday } from './_layout';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const APP_STORE_BLUE = '#4D92E4';

// Ícono simple de Mapa/Ubicación
const MapPinIcon = () => (
  <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <Path d="M12 13C13.6569 13 15 11.6569 15 10C15 8.34315 13.6569 7 12 7C10.3431 7 9 8.34315 9 10C9 11.6569 10.3431 13 12 13Z" stroke={APP_STORE_BLUE} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M12 22C16 18 20 14.4183 20 10C20 5.58172 16.4183 2 12 2C7.58172 2 4 5.58172 4 10C4 14.4183 8 18 12 22Z" stroke={APP_STORE_BLUE} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const AnimatedPath = Animated.createAnimatedComponent(Path);

export default function WorkdayScreen() {
  const { isWorkdayActive, setIsWorkdayActive, setIsScannerActive } = useWorkday(); // Obtener setIsScannerActive del contexto
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showScanner, setShowScanner] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const animationRef = useRef<Animated.CompositeAnimation | null>(null); // Ref para almacenar la animación

  // Animación para el movimiento de la línea láser
  const scanAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (showScanner) {
      animationRef.current = Animated.loop(
        Animated.timing(scanAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        })
      );
      animationRef.current?.start();

      // Indicar al contexto que el escáner está activo
      setIsScannerActive(true);

      // Manejar el botón de retroceso de hardware en Android
      const backAction = () => {
        handleCloseScanner(); // Llama a la función para cerrar el escáner
        return true; // Previene la acción por defecto del botón de retroceso
      };

      let backHandlerSubscription: any;
      if (Platform.OS === 'android') {
        backHandlerSubscription = BackHandler.addEventListener('hardwareBackPress', backAction);
      }

      // Función de limpieza para cuando showScanner cambia a false o el componente se desmonta
      return () => {
        animationRef.current?.stop(); // Detener la animación
        scanAnim.setValue(0); // Reiniciar el valor de la animación
        setIsScannerActive(false); // Asegurar que el contexto del escáner se reinicie
        backHandlerSubscription?.remove();
      };
    } else {
      // Si showScanner es false, asegúrate de que la animación esté detenida y el contexto reseteado
      animationRef.current?.stop();
      scanAnim.setValue(0);
      setIsScannerActive(false);
    }
  }, [showScanner, setIsScannerActive, scanAnim]); // Dependencias: showScanner y setIsScannerActive

  useEffect(() => {
    (async () => {
      if (!isWorkdayActive) {
        setLocation(null);
        setErrorMsg(null);
        return;
      }

      // 1. Solicitar permisos de primer plano
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permiso de ubicación denegado');
        return;
      }

      // 2. Obtener la ubicación actual (Precisión equilibrada para ahorrar batería)
      try {
        const currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setLocation(currentLocation);
      } catch (error) {
        setErrorMsg('No se pudo obtener la ubicación');
      }
    })();
  }, [isWorkdayActive]);

  // Texto para mostrar en el Badge del mapa
  const locationBadgeText = location
    ? `${location.coords.latitude.toFixed(5)}, ${location.coords.longitude.toFixed(5)}`
    : errorMsg || 'Obteniendo ubicación GPS...';

  const handleOpenScanner = useCallback(async () => {
    if (!permission?.granted) {
      const { granted } = await requestPermission();
      if (!granted) {
        alert('Se requieren permisos de cámara para escanear el código QR.');
        return;
      }
    }
    setShowScanner(true);
    // setIsScannerActive(true) se maneja ahora en el useEffect
  }, [permission, requestPermission]);

  const handleBarcodeScanned = useCallback(({ data }: { data: string }) => {
    setShowScanner(false);
    // setIsScannerActive(false) se maneja ahora en el useEffect
    // Aquí puedes manejar la lógica después de escanear (ej: registrar punto de control)
    alert(`Punto de control registrado: ${data}`);
  }, []);

  const handleCloseScanner = useCallback(() => {
    setShowScanner(false);
    // setIsScannerActive(false) se maneja ahora en el useEffect
  }, []);

  if (showScanner) {
    return (
      <View style={StyleSheet.absoluteFill}>
        <CameraView
          style={StyleSheet.absoluteFill}
          onBarcodeScanned={handleBarcodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
        >
          {/* Overlay SVG para el diseño del escáner */}
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 375 772"
            style={StyleSheet.absoluteFill}
            preserveAspectRatio="xMidYMid slice"
          >
            <Path
              fillRule="evenodd"
              d="M375 772H0V0H375V772ZM56 173.406C47.1634 173.406 40 180.57 40 189.406V503.238C40 512.075 47.1634 519.238 56 519.238H319C327.837 519.238 335 512.075 335 503.238V189.406C335 180.57 327.837 173.406 319 173.406H56Z"
              fill="black"
              fillOpacity={0.7}
            />
            {/* Rectángulo blanco con bordes redondeados y estilo punteado */}
            <G
              stroke="white"
              strokeWidth={6}
              strokeLinecap="round"
            >
              {/* TOP LEFT */}
              <Line x1="43" y1="196" x2="43" y2="176" />
              <Line x1="43" y1="176" x2="63" y2="176" />

              {/* TOP RIGHT */}
              <Line x1="312" y1="176" x2="332" y2="176" />
              <Line x1="332" y1="176" x2="332" y2="196" />

              {/* BOTTOM LEFT */}
              <Line x1="43" y1="496" x2="43" y2="516" />
              <Line x1="43" y1="516" x2="63" y2="516" />

              {/* BOTTOM RIGHT */}
              <Line x1="312" y1="516" x2="332" y2="516" />
              <Line x1="332" y1="496" x2="332" y2="516" />
            </G>

            {/* Área táctil invisible para facilitar presionar el botón de cerrar (X) */}
            <Rect
              x="330"
              y="10"
              width="45"
              height="45"
              fill="transparent"
              onPress={handleCloseScanner}
            />
          </Svg>
          
          <ThemedText style={styles.scannerInstructionTextPrimary}>
            Escanear QR para ingresar punto de control
          </ThemedText>

          <ThemedText style={styles.scannerInstructionTextSecondary}>
            Una vez escaneado, el punto de control empezará tu supervisión en ese punto
          </ThemedText>

          {/* Botón para volver atrás */}
          <TouchableOpacity style={styles.backButton} onPress={handleCloseScanner}>
            <ThemedText style={styles.backButtonText}>Volver atrás</ThemedText>
          </TouchableOpacity>
          <ExpoStatusBar style="dark" backgroundColor="#ffffff" translucent={false} /> {/* Fondo blanco para el status bar */}
        </CameraView>
      </View>
    );
  }

  if (!isWorkdayActive) {
    return (
      <ThemedView style={styles.emptyContainer}>
        <View style={styles.emptyIllustration}>
          <Svg width="110" height="110" viewBox="0 0 24 24" fill="none">
            <Circle cx="12" cy="12" r="10" stroke="#81a366" strokeWidth="1" />
            <Path d="M8 12L11 15L16 9" stroke="#81a366" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </View>
        <ThemedText style={styles.emptyTitle}>JORNADA FINALIZADA</ThemedText>

        {/* Tarjeta de Resumen Detallado */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <ThemedText style={styles.summaryLabel}>INICIO</ThemedText>
              <ThemedText style={styles.summaryValue}>08:45 AM</ThemedText>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <ThemedText style={styles.summaryLabel}>FIN</ThemedText>
              <ThemedText style={styles.summaryValue}>05:22 PM</ThemedText>
            </View>
          </View>
          <View style={styles.summarySeparator} />
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <ThemedText style={styles.summaryLabel}>ESCANEOS</ThemedText>
              <ThemedText style={styles.summaryValue}>12 QRs</ThemedText>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <ThemedText style={styles.summaryLabel}>DURACIÓN</ThemedText>
              <ThemedText style={styles.summaryValue}>8h 37m</ThemedText>
            </View>
          </View>
        </View>

        <ThemedText style={styles.emptySubtitle}>
          Si deseas iniciar una nueva jornada presiona el botón central de abajo
        </ThemedText>
      </ThemedView>
    );
  }

  return (
    <View style={styles.container}>
      <ExpoStatusBar style="dark" backgroundColor="#ffffff" translucent={false} /> {/* Fondo blanco para el status bar */}

      {/* 1. Mitad Superior: Mapa (Estético) */}
      <View style={styles.mapSection}>
        <View style={styles.mapPlaceholder}>
          {/* Aquí iría el componente de Mapa real, usamos un placeholder visual */}
          <View style={styles.gridOverlay} />
          <View style={styles.pulseContainer}>
            <View style={styles.pulseOuter} />
            <View style={styles.pulseInner} />
          </View>
          <View style={styles.mapBadge}>
            <ThemedText style={styles.mapBadgeText}>{locationBadgeText}</ThemedText>
          </View>
        </View>
      </View>

      {/* 2. Mitad Inferior: Información y Acciones */}
      <View style={styles.infoSection}>
        <View style={styles.handle} />

        <View style={styles.statusHeader}>
          <View>
            <ThemedText style={styles.statusLabel}>ESTADO ACTUAL</ThemedText>
            <ThemedText style={styles.statusValue}>Jornada en curso</ThemedText>
          </View>
          <View style={styles.timeBadge}>
            <ThemedText style={styles.timeText}>08:45:22</ThemedText>
          </View>
        </View>

        <View style={styles.objectiveCard}>
          <MapPinIcon />
          <View style={{ flex: 1 }}>
            <ThemedText style={styles.objectiveTitle}>Base Central Secutec</ThemedText>
            <ThemedText style={styles.objectiveSubtitle}>Punto de control asignado</ThemedText>
          </View>
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.qrButton}
            activeOpacity={0.8}
            onPress={handleOpenScanner}
          >
            <ThemedText style={styles.qrButtonText}>Iniciar una supervisión</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.endButton}
            onPress={() => setIsWorkdayActive(false)}
            activeOpacity={0.7}
          >
            <ThemedText style={styles.endButtonText}>Finalizar Jornada</ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  // Estilos Estado Inactivo
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyIllustration: {
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#11181C',
    marginBottom: 10,
  },
  emptySubtitle: {
    textAlign: 'center',
    color: '#687076',
    fontSize: 16,
    lineHeight: 22,
  },
  summaryCard: {
    width: '100%',
    backgroundColor: '#F8F9FA',
    borderRadius: 24,
    padding: 24,
    marginVertical: 32,
    borderWidth: 1,
    borderColor: '#ccd0d4',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8E8E93',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  summaryValue: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  summaryDivider: {
    width: 1,
    height: 20,
    backgroundColor: '#ccd0d4c9',
  },
  summarySeparator: {
    height: 1,
    backgroundColor: '#ccd0d4c9',
    marginVertical: 20,
  },
  // Estilos Estado Activo
  mapSection: {
    flex: 1.1, // Un poco más de la mitad
    backgroundColor: '#F0F4F8',
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EBF3FF',
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.1,
    borderWidth: 1,
    borderColor: APP_STORE_BLUE,
  },
  mapBadge: {
    position: 'absolute',
    top: 60,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  mapBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: APP_STORE_BLUE,
  },
  pulseOuter: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: APP_STORE_BLUE,
    opacity: 0.2,
  },
  pulseInner: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: APP_STORE_BLUE,
    borderWidth: 3,
    borderColor: 'white',
  },
  pulseContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoSection: {
    flex: 1,
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
    paddingHorizontal: 24,
    paddingTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 20,
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: '#E5E5E5',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8E8E93',
    letterSpacing: 0.5,
  },
  statusValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  timeBadge: {
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  timeText: {
    fontFamily: 'Courier',
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  objectiveCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 16,
    gap: 16,
    marginBottom: 30,
  },
  objectiveTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  objectiveSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
  },
  actionsContainer: {
    gap: 12,
  },
  qrButton: {
    backgroundColor: APP_STORE_BLUE,
    height: 56,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrButtonText: {
    color: 'white',
    fontSize: 17,
    fontWeight: '600',
  },
  endButton: {
    height: 56,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#8E8E93',
  },
  endButtonText: {
    color: 'white',
    fontSize: 17,
    fontWeight: '600',
  },
  backButton: {
    position: 'absolute',
    bottom: 60,
    alignSelf: 'center',
    backgroundColor: '#474747',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 30, // Para que sea 100% redondo en las puntas
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
    zIndex: 100,
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  scannerInstructionTextPrimary: {
    position: 'absolute',
    top: 630, // Adjusted for the first line
    width: '80%',
    alignSelf: 'center',
    textAlign: 'center',
    color: 'white',
    fontSize: 16,
    lineHeight: 22,
  },
  scannerInstructionTextSecondary: {
    position: 'absolute',
    top: 660, // Positioned below the first line
    width: '80%',
    alignSelf: 'center',
    textAlign: 'center',
    color: 'white', // Assuming the same color as the primary text
    fontSize: 16,
    lineHeight: 22,
  },
});