import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import supervisorService from '@/services/supervisores/supervisorService';
import jornadaService from '@/services/jornadas/jornadaService';
import { useEffect } from 'react';

import { ThemedText } from '@/components/themed-text';

const APP_STORE_BLUE = '#4D92E4';
const MEETING_ORANGE = '#FF9500';
const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Generamos fechas dinámicas para el mes actual para que los puntos sean visibles al abrir la app
const now = new Date();
const yearStr = now.getFullYear();
const monthStr = String(now.getMonth() + 1).padStart(2, '0');



const MEETING_DATES = [
  `${yearStr}-${monthStr}-05`, `${yearStr}-${monthStr}-10`, `${yearStr}-${monthStr}-15`,
  `${yearStr}-${monthStr}-25`, `${yearStr}-${monthStr}-28`
];

export default function HomeScreen() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [jornadaFechas, setJornadaFechas] = useState<Set<string>>(new Set());

  // Lógica para generar el calendario basado en currentDate
  const calendarData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth(); // 0-indexed

    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const monthName = new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(currentDate);

    // Ajuste para que la semana empiece en Lunes (0=Dom, 1=Lun...)
    // Convertimos 0 (Dom) a 6, y restamos 1 a los demás
    const startingDayIndex = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

    const days = [];
    // Espacios vacíos para el inicio del mes
    for (let i = 0; i < startingDayIndex; i++) {
      days.push(null);
    }
    // Días del mes
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return { days, monthName, year, month };
  }, [currentDate]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(calendarData.year, calendarData.month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(calendarData.year, calendarData.month + 1, 1));
  };

  const isToday = (day: number) => {
    const today = new Date();
    return today.getDate() === day && today.getMonth() === calendarData.month && today.getFullYear() === calendarData.year;
  };

  const hasWorkday = (day: number) => {
  const dateString = `${calendarData.year}-${String(calendarData.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return jornadaFechas.has(dateString);
};

  const todayDateString = useMemo(() => {
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }, []);

  const todayActivities = useMemo(() => {
    const activities = [];
    if (jornadaFechas.has(todayDateString)) {
      activities.push({
        id: 'workday',
        title: 'Reuniones y jornadas',
        subtitle: 'Actividades del día de hoy',
        icon: 'briefcase' as const,
        color: APP_STORE_BLUE
      });
    }
    if (MEETING_DATES.includes(todayDateString)) {
      activities.push({
        id: 'meeting',
        title: 'Reunión de Equipo',
        subtitle: 'Programada para hoy',
        icon: 'people' as const,
        color: MEETING_ORANGE
      });
    }
    return activities;
  }, [todayDateString]);

  const hasMeeting = (day: number) => {
    const dateString = `${calendarData.year}-${String(calendarData.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return MEETING_DATES.includes(dateString);
  }

  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [historialMes, setHistorialMes] = useState<{ horas: number; jornadas: number }>({ horas: 0, jornadas: 0 });

  useEffect(() => {
    supervisorService.getMe()
      .then(setUserData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    jornadaService.getHistorial()
      .then((data: any[]) => {
        const ahora = new Date();
        const jornadasMes = data.filter((j: any) => {
          if (!j.fin) return false;
          const inicio = new Date(j.inicio);
          return inicio.getMonth() === ahora.getMonth() && inicio.getFullYear() === ahora.getFullYear();
        });
        const totalSegundos = jornadasMes.reduce((acc: number, j: any) => acc + (j.duracion_segundos ?? 0), 0);
        setHistorialMes({
          horas: Math.round(totalSegundos / 3600),
          jornadas: jornadasMes.length,
        });

        // ← nuevo: fechas reales de TODAS las jornadas (no solo del mes)
        const fechas = new Set(
          data
            .filter((j: any) => j.fin)
            .map((j: any) => new Date(j.inicio).toISOString().split('T')[0])
        );
        setJornadaFechas(fechas);
      })
      .catch(() => { });
  }, []);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <ThemedText style={styles.greeting}>Hola, {userData?.first_name}</ThemedText>
      </View>

      <View style={styles.section}>
        <View style={styles.calendarCard}>
          <View style={styles.calendarHeader}>
            <TouchableOpacity onPress={handlePrevMonth} style={styles.navButton}>
              <Ionicons name="chevron-back" size={20} color={APP_STORE_BLUE} />
            </TouchableOpacity>
            <ThemedText style={styles.monthTitle}>
              {calendarData.monthName} {calendarData.year}
            </ThemedText>
            <TouchableOpacity onPress={handleNextMonth} style={styles.navButton}>
              <Ionicons name="chevron-forward" size={20} color={APP_STORE_BLUE} />
            </TouchableOpacity>
          </View>

          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: APP_STORE_BLUE }]} />
              <ThemedText style={styles.legendText}>Jornada</ThemedText>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: MEETING_ORANGE }]} />
              <ThemedText style={styles.legendText}>Reunión</ThemedText>
            </View>
          </View>

          <View style={styles.weekDaysContainer}>
            {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => (
              <ThemedText key={i} style={styles.weekDayText}>{d}</ThemedText>
            ))}
          </View>

          <View style={styles.daysGrid}>
            {calendarData.days.map((day, index) => (
              <View key={index} style={styles.dayCell}>
                {day && (
                  <TouchableOpacity
                    style={[styles.dayButton, isToday(day) && styles.todayButton]}
                    activeOpacity={0.6}
                  >
                    <ThemedText style={[styles.dayText, isToday(day) && styles.todayText]}>
                      {day}
                    </ThemedText>
                    <View style={styles.dotsContainer}>
                      {hasWorkday(day) && <View style={[styles.dot, { backgroundColor: APP_STORE_BLUE }]} />}
                      {hasMeeting(day) && <View style={[styles.dot, { backgroundColor: MEETING_ORANGE }]} />}
                    </View>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Sección de Actividades de Hoy */}
      <View style={[styles.section, { marginTop: 24 }]}>
        <ThemedText style={styles.sectionTitle}>Actividades de hoy</ThemedText>
        {todayActivities.length === 0 ? (
          <View style={styles.emptyActivityCard}>
            <ThemedText style={styles.emptyActivityText}>No hay actividades programadas para hoy</ThemedText>
          </View>
        ) : (
          <View style={styles.activitiesCard}>
            {todayActivities.map((activity, index) => (
              <React.Fragment key={activity.id}>
                <View style={styles.activityItem}>
                  <View style={[styles.activityIcon, { backgroundColor: activity.color + '20' }]}>
                    <Ionicons name={activity.icon} size={20} color={activity.color} />
                  </View>
                  <View style={styles.activityInfo}>
                    <ThemedText style={styles.activityTitle}>{activity.title}</ThemedText>
                    <ThemedText style={styles.activitySubtitle}>{activity.subtitle}</ThemedText>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#C6C6C8" />
                </View>
                {index < todayActivities.length - 1 && <View style={styles.itemSeparator} />}
              </React.Fragment>
            ))}
          </View>
        )}
      </View>

      {/* Resumen rápido debajo del calendario */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <ThemedText style={styles.statLabel}>HORAS ESTE MES</ThemedText>
          <ThemedText style={styles.statValue}>{historialMes.horas}h</ThemedText>
        </View>
        <View style={styles.statCard}>
          <ThemedText style={styles.statLabel}>JORNADAS</ThemedText>
          <ThemedText style={styles.statValue}>{historialMes.jornadas}</ThemedText>
        </View>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  greeting: {
    fontSize: 15,
    color: '#8E8E93',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 10,
  },
  calendarCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    gap: 20,
  },
  monthTitle: {
    fontSize: 18,
    minWidth: 200,
    fontWeight: '700',
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  navButton: {
    padding: 4,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  sectionTitle: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 8,
    marginLeft: 16,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  activitiesCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityInfo: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  activitySubtitle: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  itemSeparator: {
    height: 1,
    backgroundColor: '#F2F2F7',
    marginVertical: 12,
  },
  emptyActivityCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#C6C6C8',
  },
  emptyActivityText: {
    color: '#8E8E93',
    fontSize: 14,
    textAlign: 'center',
  },
  weekDaysContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 10,
  },
  weekDayText: {
    width: '14.28%', // Ajuste de precisión para evitar saltos de línea prematuros
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
    color: '#C6C6C8',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  dayCell: {
    width: '14.28%', // Ajuste de precisión para evitar saltos de línea prematuros
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },
  dayButton: {
    width: 35,
    height: 35,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  todayButton: {
    backgroundColor: '#f1f1f1',
    borderWidth: 1.5,
    borderColor: '#e2e2e2',
  },
  dayText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  todayText: {
    color: APP_STORE_BLUE,
    fontWeight: '700',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 2,
    position: 'absolute',
    bottom: 2,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginTop: 20,
    marginBottom: 40,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '600',
    marginBottom: 4,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  statTarget: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '600',
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: '#F2F2F7',
    borderRadius: 3,
    marginTop: 10,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: APP_STORE_BLUE,
    borderRadius: 3,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1C1C1E',
  },
});