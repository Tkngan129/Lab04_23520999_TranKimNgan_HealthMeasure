import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Modal, FlatList
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

export default function App() {
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [heartRate, setHeartRate] = useState(72);
  const [calories, setCalories] = useState(0);
  const [steps, setSteps] = useState(0);
  const [distance, setDistance] = useState(0);
  const [speed, setSpeed] = useState(0);

  // Goal
  const targetCalories = 500;
  const targetSteps = 8000;

  // History
  const [history, setHistory] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);

  const timerRef = useRef(null);

  // Load history from AsyncStorage
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const savedHistory = await AsyncStorage.getItem('workoutHistory');
        if (savedHistory) setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.log(e);
      }
    };
    loadHistory();
  }, []);

  // Save workout when pause/finish
  const saveWorkout = async () => {
    if (time === 0) return;
    const workout = {
      id: Date.now(),
      date: new Date().toLocaleDateString('en-US'),
      duration: `${Math.floor(time / 60)}:${(time % 60).toString().padStart(2, '0')}`,
      calories: Math.floor(calories),
      steps: steps,
      distance: distance.toFixed(2),
    };
    const newHistory = [workout, ...history];
    setHistory(newHistory);
    await AsyncStorage.setItem('workoutHistory', JSON.stringify(newHistory));
  };

  // Timer
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTime(prev => prev + 1);
        setHeartRate(prev => Math.min(185, Math.max(72, prev + (Math.random() * 8 - 3))));
        setCalories(prev => prev + 1.3);
        setSteps(prev => prev + 15);
        setDistance(prev => prev + 0.015);
        setSpeed(prev => Math.max(3, Math.min(12, prev + (Math.random() * 1.2 - 0.6))));
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRunning]);

  const formatTime = (seconds) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const startWorkout = () => setIsRunning(true);
  const pauseWorkout = () => {
    setIsRunning(false);
    saveWorkout();
  };

  const finishWorkout = () => {
    setIsRunning(false);
    saveWorkout();
    // Reset after save
    setTimeout(() => {
      setTime(0);
      setHeartRate(72);
      setCalories(0);
      setSteps(0);
      setDistance(0);
      setSpeed(0);
    }, 500);
  };

  const resetWorkout = () => {
    setIsRunning(false);
    setTime(0);
    setHeartRate(72);
    setCalories(0);
    setSteps(0);
    setDistance(0);
    setSpeed(0);
  };

  const renderHistoryItem = ({ item }) => (
    <View style={styles.historyItem}>
      <View>
        <Text style={styles.historyDate}>{item.date}</Text>
        <Text style={styles.historyDuration}>{item.duration}</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={styles.historyValue}>{item.calories} cal</Text>
        <Text style={styles.historyValue}>{item.steps} steps • {item.distance} km</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Health Measure</Text>

      {/* Goal Progress */}
      <View style={styles.goalContainer}>
        <Text style={styles.goalTitle}>Today's Goal</Text>
        <View style={styles.progressRow}>
          <View style={styles.progressItem}>
            <Text style={styles.progressLabel}>Calories</Text>
            <Text style={styles.progressValue}>{Math.floor(calories)} / {targetCalories}</Text>
          </View>
          <View style={styles.progressItem}>
            <Text style={styles.progressLabel}>Steps</Text>
            <Text style={styles.progressValue}>{steps} / {targetSteps}</Text>
          </View>
        </View>
      </View>

      {/* Main Circle */}
      <View style={styles.circleContainer}>
        <View style={styles.bigCircle}>
          <View style={styles.timerContainer}>
            <Ionicons name="time-outline" size={42} color="#F891BB" />
            <Text style={styles.timerText}>{formatTime(time)}</Text>
          </View>

          <View style={styles.metricsRow}>
            <View style={styles.metric}>
              <Ionicons name="heart" size={34} color="#FF4D4D" />
              <Text style={styles.metricValue}>{Math.floor(heartRate)}</Text>
              <Text style={styles.metricLabel}>bpm</Text>
            </View>
            <View style={styles.metric}>
              <Ionicons name="flame" size={34} color="#FF9800" />
              <Text style={styles.metricValue}>{Math.floor(calories)}</Text>
              <Text style={styles.metricLabel}>cal</Text>
            </View>
          </View>

          <View style={styles.metricsRow}>
            <View style={styles.metric}>
              <Ionicons name="walk" size={34} color="#4CAF50" />
              <Text style={styles.metricValue}>{steps}</Text>
              <Text style={styles.metricLabel}>steps</Text>
            </View>
            <View style={styles.metric}>
              <Ionicons name="location" size={34} color="#2196F3" />
              <Text style={styles.metricValue}>{distance.toFixed(2)}</Text>
              <Text style={styles.metricLabel}>km</Text>
            </View>
          </View>

          <View style={styles.speedContainer}>
            <Text style={styles.speedLabel}>Speed</Text>
            <Text style={styles.speedValue}>{speed.toFixed(1)} km/h</Text>
          </View>
        </View>
      </View>

      {/* Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={[styles.button, styles.startButton, isRunning && styles.disabled]} onPress={startWorkout} disabled={isRunning}>
          <Text style={styles.buttonText}>START</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.pauseButton]} onPress={pauseWorkout}>
          <Text style={styles.buttonText}>PAUSE</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.finishButton]} onPress={finishWorkout}>
          <Text style={styles.buttonText}>FINISH</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomButtons}>
        <TouchableOpacity onPress={resetWorkout} style={styles.resetBtn}>
          <Ionicons name="refresh" size={24} color="#C8A8D8" />
          <Text style={styles.resetText}>Reset</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.historyBtn}>
          <Ionicons name="list" size={24} color="#F891BB" />
          <Text style={styles.historyText}>History</Text>
        </TouchableOpacity>
      </View>

      {/* History Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent={false}>
        <SafeAreaView style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Workout History</Text>
          <FlatList
            data={history}
            keyExtractor={item => item.id.toString()}
            renderItem={renderHistoryItem}
            ListEmptyComponent={<Text style={styles.emptyText}>No workouts yet</Text>}
          />
          <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A0F1F', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '700', color: '#F891BB', marginBottom: 10 },
  goalContainer: { width: '85%', backgroundColor: '#2A1F2F', borderRadius: 15, padding: 15, marginBottom: 20 },
  goalTitle: { color: '#F891BB', fontWeight: '600', textAlign: 'center', marginBottom: 8 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-around' },
  progressItem: { alignItems: 'center' },
  progressLabel: { color: '#C8A8D8', fontSize: 13 },
  progressValue: { color: '#fff', fontSize: 18, fontWeight: '700' },
  circleContainer: { width: 340, height: 340, alignItems: 'center', justifyContent: 'center' },
  bigCircle: {
    width: 300, height: 300, borderRadius: 150, backgroundColor: '#2A1F2F',
    borderWidth: 20, borderColor: '#F891BB', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#F891BB', shadowOpacity: 0.8, shadowRadius: 30, elevation: 30,
  },
  timerContainer: { alignItems: 'center', marginBottom: 25 },
  timerText: { fontSize: 56, fontWeight: '700', color: '#F891BB', letterSpacing: 6 },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', paddingHorizontal: 25, marginBottom: 15 },
  metric: { alignItems: 'center', width: 80 },
  metricValue: { fontSize: 24, fontWeight: '700', color: '#fff' },
  metricLabel: { fontSize: 13, color: '#C8A8D8', marginTop: 4 },
  speedContainer: { alignItems: 'center', marginTop: 10 },
  speedLabel: { fontSize: 13, color: '#C8A8D8' },
  speedValue: { fontSize: 22, fontWeight: '700', color: '#F891BB' },
  buttonContainer: { flexDirection: 'row', marginTop: 30, gap: 15 },
  button: { width: 110, height: 55, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  startButton: { backgroundColor: '#F891BB' },
  pauseButton: { backgroundColor: '#3A2A3F' },
  finishButton: { backgroundColor: '#4CAF50' },
  disabled: { opacity: 0.4 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  bottomButtons: { flexDirection: 'row', marginTop: 40, gap: 40 },
  resetBtn: { alignItems: 'center' },
  historyBtn: { alignItems: 'center' },
  resetText: { color: '#C8A8D8', marginTop: 4, fontSize: 14 },
  historyText: { color: '#F891BB', marginTop: 4, fontSize: 14 },
  modalContainer: { flex: 1, backgroundColor: '#1A0F1F', padding: 20 },
  modalTitle: { fontSize: 24, color: '#F891BB', fontWeight: '700', marginBottom: 20, textAlign: 'center' },
  historyItem: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#2A1F2F', padding: 15, borderRadius: 12, marginBottom: 10 },
  historyDate: { color: '#fff', fontWeight: '600' },
  historyDuration: { color: '#C8A8D8', fontSize: 15 },
  historyValue: { color: '#F891BB', fontSize: 15 },
  emptyText: { color: '#888', textAlign: 'center', marginTop: 50, fontSize: 16 },
  closeButton: { backgroundColor: '#F891BB', padding: 15, borderRadius: 999, alignItems: 'center', marginTop: 20 },
  closeButtonText: { color: '#fff', fontWeight: '700', fontSize: 18 },
});