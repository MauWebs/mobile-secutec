import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const HistoryDecorationIcon = () => (
  <Svg width="30" height="34" viewBox="0 0 30 34" fill="none">
    <Path fillRule="evenodd" clipRule="evenodd" d="M25.689 10.1121H4.069C1.822 10.1121 0 11.9341 0 14.1821V29.7521C0 31.9991 1.822 33.8211 4.069 33.8211H25.689C27.937 33.8211 29.758 31.9991 29.758 29.7521V14.1821C29.758 11.9341 27.937 10.1121 25.689 10.1121Z" fill="#4D92E4"/>
    <Path fillRule="evenodd" clipRule="evenodd" d="M23.8335 2.385V2.153C23.8335 0.964 22.8685 0 21.6795 0H8.0785C6.8895 0 5.9255 0.964 5.9255 2.153V2.385H23.8335Z" fill="#FC2F55"/>
    <Path fillRule="evenodd" clipRule="evenodd" d="M26.979 7.67021C26.866 6.16421 25.622 4.97321 24.086 4.97321H5.672C4.137 4.97321 2.892 6.16421 2.779 7.67021H26.979Z" fill="#FECD00"/>
    <Path fillRule="evenodd" clipRule="evenodd" d="M14.8794 15.0462C11.0374 15.0462 7.9224 18.1612 7.9224 22.0032C7.9224 25.8452 11.0374 28.9602 14.8794 28.9602C18.7214 28.9602 21.8354 25.8452 21.8354 22.0032C21.8354 18.1612 18.7214 15.0462 14.8794 15.0462Z" fill="white"/>
    <Path fillRule="evenodd" clipRule="evenodd" d="M17.8599 19.2015C17.6529 19.0535 17.3979 18.9935 17.1479 19.0355C16.8969 19.0775 16.6759 19.2155 16.5289 19.4225L14.0349 22.9095L13.1779 21.9075C12.8369 21.5085 12.2329 21.4605 11.8329 21.8035C11.4329 22.1445 11.3859 22.7485 11.7279 23.1485L13.3769 25.0765C13.5569 25.2875 13.8199 25.4095 14.1379 25.4095H14.1419C14.4369 25.3965 14.7049 25.2525 14.8779 25.0115L18.0819 20.5325C18.2299 20.3255 18.2889 20.0725 18.2469 19.8215C18.2049 19.5695 18.0669 19.3495 17.8599 19.2015Z" fill="#4D92E4"/>
  </Svg>
);

const MOCK_HISTORY = [
  { id: '1', date: 'Hoy', range: '08:00 - 17:00', duration: '9h' },
  { id: '2', date: 'Ayer', range: '09:15 - 18:30', duration: '9h 15m' },
  { id: '3', date: '22 May', range: '08:30 - 17:45', duration: '9h 15m' },
  { id: '4', date: '21 May', range: '08:00 - 12:00', duration: '4h' },
  { id: '5', date: '20 May', range: '08:15 - 17:30', duration: '9h 15m' },
  { id: '6', date: '19 May', range: '07:50 - 16:50', duration: '9h' },
  { id: '7', date: '18 May', range: '08:00 - 17:00', duration: '9h' },
];

export default function TabTwoScreen() {
  const renderItem = ({ item }: { item: typeof MOCK_HISTORY[0] }) => (
    <TouchableOpacity style={styles.row} activeOpacity={0.7}>
      <View style={{ flex: 1.5, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={styles.statusDot} />
        <ThemedText style={styles.dateText} numberOfLines={1}>{item.date}</ThemedText>
      </View>
      <View style={{ flex: 1.8 }}>
        <ThemedText style={styles.rangeText} numberOfLines={1}>{item.range}</ThemedText>
      </View>
      <View style={{ flex: 1.1, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 4 }}>
        <ThemedText style={styles.durationText}>{item.duration}</ThemedText>
        <Ionicons name="chevron-forward" size={14} color="#C6C6C8" />
      </View>
    </TouchableOpacity>
  );

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <ThemedText type="title" style={styles.title}>Historial</ThemedText>
          <HistoryDecorationIcon />
        </View>
        <ThemedText style={styles.subtitle}>Resumen de tus jornadas pasadas</ThemedText>
      </View>

      <View style={styles.sectionContainer}>
        <View style={styles.groupCard}>
          <View style={styles.tableHeader}>
            <ThemedText style={[styles.columnLabel, { flex: 1.5, paddingLeft: 14 }]}>FECHA</ThemedText>
            <ThemedText style={[styles.columnLabel, { flex: 1.8 }]}>HORARIO</ThemedText>
            <ThemedText style={[styles.columnLabel, { flex: 1.1, textAlign: 'right', paddingRight: 18 }]}>TOTAL</ThemedText>
          </View>
          
          <FlatList
            data={MOCK_HISTORY}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false} // Se desplaza con el contenedor principal si fuera necesario
          />
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7', // Color de fondo "Grouped" oficial de iOS
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#000',
  },
  subtitle: {
    fontSize: 15,
    color: '#8E8E93',
    marginTop: 5,
  },
  sectionContainer: {
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '400',
    color: '#8E8E93',
    marginLeft: 36,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  groupCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginHorizontal: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  columnLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#C6C6C8',
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#56b867', // Verde iOS para indicar jornada completada
  },
  rangeText: {
    fontSize: 14,
    color: '#8E8E93',
  },
  durationText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#4D92E4',
  },
  separator: {
    height: 1,
    backgroundColor: '#F2F2F7',
  },
});