import { useApp } from '@/contexts/AppContext';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Play, Pause, RotateCcw, X, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useEffect, useState, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';



export default function ReaderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { texts, settings, updateTextProgress, addSession, updateSettings } = useApp();
  
  const text = texts.find(t => t.id === id);
  const words = text?.content.trim().split(/\s+/).filter(w => w.length > 0) || [];
  
  const [currentIndex, setCurrentIndex] = useState(text?.currentWordIndex || 0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wpm, setWpm] = useState(settings.wpm);
  
  const sessionStartTime = useRef<number>(Date.now());
  const sessionStartIndex = useRef<number>(currentIndex);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const currentWord = words[currentIndex] || '';
  const progress = words.length > 0 ? (currentIndex / words.length) * 100 : 0;

  const focusLetterIndex = Math.floor(currentWord.length / 2);

  const handleStop = useCallback(() => {
    setIsPlaying(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    if (text && currentIndex > sessionStartIndex.current) {
      const wordsRead = currentIndex - sessionStartIndex.current;
      const timeElapsed = (Date.now() - sessionStartTime.current) / 1000 / 60;
      const sessionWpm = Math.round(wordsRead / timeElapsed);
      
      addSession(text.id, wordsRead, sessionWpm, sessionStartTime.current);
      updateTextProgress(text.id, currentIndex, progress, currentIndex >= words.length - 1);
    }
  }, [text, currentIndex, progress, words.length, addSession, updateTextProgress]);

  useEffect(() => {
    if (isPlaying && currentIndex < words.length) {
      const interval = 60000 / wpm;
      
      intervalRef.current = setInterval(() => {
        setCurrentIndex(prev => {
          const next = prev + 1;
          if (next >= words.length) {
            handleStop();
            return prev;
          }
          
          Animated.sequence([
            Animated.parallel([
              Animated.timing(scaleAnim, {
                toValue: 1.1,
                duration: 50,
                useNativeDriver: true,
              }),
              Animated.timing(fadeAnim, {
                toValue: 0.7,
                duration: 50,
                useNativeDriver: true,
              }),
            ]),
            Animated.parallel([
              Animated.timing(scaleAnim, {
                toValue: 1,
                duration: 100,
                useNativeDriver: true,
              }),
              Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 100,
                useNativeDriver: true,
              }),
            ]),
          ]).start();
          
          return next;
        });
      }, interval);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, wpm, currentIndex, words.length, handleStop, scaleAnim, fadeAnim]);

  const handlePlayPause = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!isPlaying && currentIndex >= words.length - 1) {
      setCurrentIndex(0);
      sessionStartIndex.current = 0;
      sessionStartTime.current = Date.now();
    }
    setIsPlaying(!isPlaying);
  };

  const handleRestart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    handleStop();
    setCurrentIndex(0);
    sessionStartIndex.current = 0;
    sessionStartTime.current = Date.now();
  };

  const handleClose = () => {
    handleStop();
    router.back();
  };

  const adjustWpm = (delta: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const newWpm = Math.max(100, Math.min(1000, wpm + delta));
    setWpm(newWpm);
    updateSettings({ wpm: newWpm });
  };

  const handleStepBackward = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentIndex(Math.max(0, currentIndex - 1));
  };

  const handleStepForward = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentIndex(Math.min(words.length - 1, currentIndex + 1));
  };

  if (!text) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Text not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose} style={styles.headerButton}>
            <X size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>{text.title}</Text>
          <View style={styles.headerButton} />
        </View>

        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${progress}%` }]} />
        </View>

        <View style={styles.readerContainer}>
          <View style={styles.focusLine} />
          
          <Animated.View 
            style={[
              styles.wordContainer,
              {
                transform: [{ scale: scaleAnim }],
                opacity: fadeAnim,
              }
            ]}
          >
            <Text style={styles.word}>
              {currentWord.split('').map((letter, i) => (
                <Text
                  key={i}
                  style={[
                    styles.letter,
                    settings.highlightFocusLetter && i === focusLetterIndex && styles.focusLetter,
                  ]}
                >
                  {letter}
                </Text>
              ))}
            </Text>
          </Animated.View>

          <Text style={styles.wordCounter}>
            {currentIndex + 1} / {words.length}
          </Text>
        </View>

        <View style={styles.wpmContainer}>
          <TouchableOpacity onPress={() => adjustWpm(-50)} style={styles.wpmButton}>
            <Text style={styles.wpmButtonText}>-50</Text>
          </TouchableOpacity>
          <View style={styles.wpmDisplay}>
            <Text style={styles.wpmText}>{wpm}</Text>
            <Text style={styles.wpmLabel}>WPM</Text>
          </View>
          <TouchableOpacity onPress={() => adjustWpm(50)} style={styles.wpmButton}>
            <Text style={styles.wpmButtonText}>+50</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity onPress={handleStepBackward} style={styles.stepButton}>
            <ChevronLeft size={28} color="#000" />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleRestart} style={styles.controlButton}>
            <RotateCcw size={24} color="#000" />
          </TouchableOpacity>

          <TouchableOpacity onPress={handlePlayPause} style={styles.playButton}>
            {isPlaying ? (
              <Pause size={36} color="#fff" fill="#fff" />
            ) : (
              <Play size={36} color="#fff" fill="#fff" />
            )}
          </TouchableOpacity>

          <View style={styles.controlButton} />

          <TouchableOpacity onPress={handleStepForward} style={styles.stepButton}>
            <ChevronRight size={28} color="#000" />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomStats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{Math.round(progress)}%</Text>
            <Text style={styles.statLabel}>Progress</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{Math.round((words.length - currentIndex) / wpm)}</Text>
            <Text style={styles.statLabel}>Min Left</Text>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
    color: '#000',
    marginHorizontal: 12,
  },
  progressBarContainer: {
    height: 3,
    backgroundColor: '#E1E4E8',
    marginHorizontal: 20,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#007AFF',
  },
  readerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  focusLine: {
    position: 'absolute',
    width: 2,
    height: '100%',
    backgroundColor: '#007AFF20',
    left: '50%',
    marginLeft: -1,
  },
  wordContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
  },
  word: {
    fontSize: 52,
    fontWeight: '700',
    color: '#000',
    letterSpacing: 2,
  },
  letter: {
    color: '#000',
  },
  focusLetter: {
    color: '#007AFF',
  },
  wordCounter: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 24,
  },
  wpmContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    marginBottom: 24,
    gap: 20,
  },
  wpmButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  wpmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  wpmDisplay: {
    alignItems: 'center',
    minWidth: 100,
  },
  wpmText: {
    fontSize: 36,
    fontWeight: '700',
    color: '#000',
  },
  wpmLabel: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 4,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    marginBottom: 32,
    gap: 16,
  },
  stepButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  controlButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  bottomStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 40,
    paddingBottom: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
  },
  statLabel: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 4,
  },
  errorText: {
    fontSize: 18,
    color: '#8E8E93',
    textAlign: 'center',
  },
});
