import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

// Colores nativos de iOS
const IOS_BG = '#f5f5f5'; // Blanco puro para el fondo de la pantalla y el encabezado
const IOS_BLUE = '#007AFF';
const IOS_RED = '#FF3B30';
const IOS_GRAY = '#8E8E93';
const SEPARATOR_COLOR = '#C6C6C8';

export default function ProfileScreen() {
  // Datos simulados - Reemplazar con datos reales de tu base/contexto
  const userData = {
    name: 'Mauricio Vidal',
    email: 'mauriciovidalwebs@gmail.com',
    phone: '+54 11 1234-5678',
    objectivesCount: 12,
    profileImage: 'https://i.pravatar.cc/300',
  };

  // Función para cerrar sesión
  const handleLogout = () => {
    // Aquí podrías limpiar tokens o estados globales si los tuvieras
    router.replace('/login');
  };

  // Componente reutilizable para cada fila de la lista
  const ProfileRow = ({
    label,
    value,
    onPress,
    isEditable = true,
    showChevron = true,
    isDestructive = false,
  }: {
    label: string;
    value?: string;
    onPress?: () => void;
    isEditable?: boolean;
    showChevron?: boolean;
    isDestructive?: boolean;
  }) => (
    <TouchableOpacity
      style={styles.rowContainer}
      onPress={onPress}
      disabled={!isEditable && !onPress}
      activeOpacity={0.7}
    >
      <View style={styles.rowContent}>
        <ThemedText 
          style={[
            styles.rowLabel, 
            isDestructive && { color: IOS_RED }
          ]}
        >
          {label}
        </ThemedText>
        
        <View style={styles.rowRightSide}>
          {value && (
            <ThemedText style={styles.rowValue} numberOfLines={1}>
              {value}
            </ThemedText>
          )}
          {showChevron && isEditable && !isDestructive && (
            <Ionicons name="chevron-forward" size={20} color={SEPARATOR_COLOR} />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <ThemedView style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContent}
      >

        <View style={styles.avatarSection}>
          <View style={styles.imageWrapper}>
            <Image
              source={{ uri: userData.profileImage }}
              style={styles.avatar}
            />
            <TouchableOpacity style={styles.editBadge} activeOpacity={0.8}>
              <Ionicons name="camera" size={16} color="white" />
            </TouchableOpacity>
          </View>
          <ThemedText style={styles.userNameText}>{userData.name}</ThemedText>
          <ThemedText style={styles.userEmailText}>{userData.email}</ThemedText>
        </View>

        {/* Grupo: Información Editable */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>INFORMACIÓN</ThemedText>
          <View style={styles.groupCard}>
            <ProfileRow label="Nombre y Apellido" value={userData.name} />
            <View style={styles.separator} />
            
            <ProfileRow label="Correo electrónico" value={userData.email} />
            <View style={styles.separator} />
            <ProfileRow label="Número de teléfono" value={userData.phone} />
          </View>
        </View>

        {/* Grupo: Seguridad */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>SEGURIDAD</ThemedText>
          <View style={styles.groupCard}>
            <ProfileRow label="Cambiar contraseña" value="********" />
          </View>
        </View>

        {/* Grupo: Datos Fijos (Solo lectura) */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>SISTEMA</ThemedText>
          <View style={styles.groupCard}>
            <ProfileRow
              label="Objetivos vinculados"
              value={`${userData.objectivesCount} puntos`}
              isEditable={false}
              showChevron={false}
            />
          </View>
          <ThemedText style={styles.footerNote}>
            Los objetivos vinculados son puntos de localización gestionados exclusivamente por los administradores desde el panel de control.
          </ThemedText>
        </View>

        {/* Grupo: Acciones */}
        <View style={[styles.section, { marginBottom: 40 }]}>
          <View style={styles.groupCard}>
            <ProfileRow 
              label="Cerrar sesión" 
              isDestructive={true} 
              showChevron={false}
              onPress={handleLogout}
            />
          </View>
        </View>

      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: IOS_BG,
  },
  scrollContent: {
    paddingVertical: 40,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20, // Ajuste de padding para el título, ya que el StatusBar no es translúcido
    paddingBottom: 10,
    backgroundColor: IOS_BG,
  },
  titleText: {
    fontSize: 34,
    fontWeight: 'bold',
    color: 'black',
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: IOS_BG,
  },
  imageWrapper: {
    position: 'relative',
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E5E5EA',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: IOS_BLUE,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: IOS_BG,
  },
  userNameText: {
    fontSize: 22,
    fontWeight: '600',
    color: '#000',
  },
  userEmailText: {
    fontSize: 16,
    color: IOS_GRAY,
    marginTop: 4,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 13,
    color: IOS_GRAY,
    marginBottom: 8,
    marginLeft: 16,
    fontWeight: '400',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  groupCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    shadowColor: '#000000b0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 3,
  },
  rowContainer: {
    paddingLeft: 16,
    minHeight: 44, // Permite que la celda crezca si el label es muy largo
    justifyContent: 'center',
  },
  rowContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingRight: 16,
    paddingVertical: 10, // Espaciado para cuando el texto envuelve
  },
  rowLabel: {
    fontSize: 17,
    color: '#000',
  },
  rowRightSide: {
    flex: 1, // Toma el espacio restante para empujar el valor a la derecha
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    marginLeft: 10,
  },
  rowValue: {
    fontSize: 17,
    color: IOS_GRAY,
    flexShrink: 1, // Permite que el valor se encoja y trunque
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: SEPARATOR_COLOR,
    marginHorizontal: 16, 
  },
  footerNote: {
    fontSize: 13,
    color: IOS_GRAY,
    marginTop: 8,
    marginHorizontal: 16,
    lineHeight: 18,
  },
});