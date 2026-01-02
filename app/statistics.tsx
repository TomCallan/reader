import { useApp } from '@/contexts/AppContext';
import { TrendingUp, Book, Zap, Target, Calendar } from 'lucide-react-native';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function StatisticsScreen() {
  const { stats, sessions, texts } = useApp();

  const recentSessions = sessions.slice(0, 10);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatDuration = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Overview</Text>
            
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: '#007AFF15' }]}>
                  <Book size={24} color="#007AFF" />
                </View>
                <Text style={styles.statValue}>{stats.totalWords.toLocaleString()}</Text>
                <Text style={styles.statLabel}>Total Words</Text>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: '#34C75915' }]}>
                  <Zap size={24} color="#34C759" />
                </View>
                <Text style={styles.statValue}>{stats.avgWpm}</Text>
                <Text style={styles.statLabel}>Avg WPM</Text>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: '#FF9F0A15' }]}>
                  <Target size={24} color="#FF9F0A" />
                </View>
                <Text style={styles.statValue}>{stats.completedTexts}</Text>
                <Text style={styles.statLabel}>Completed</Text>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: '#FF375F15' }]}>
                  <Calendar size={24} color="#FF375F" />
                </View>
                <Text style={styles.statValue}>{stats.sessionsCount}</Text>
                <Text style={styles.statLabel}>Sessions</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Activity</Text>
            </View>

            {recentSessions.length === 0 ? (
              <View style={styles.emptyState}>
                <TrendingUp size={48} color="#C7C7CC" strokeWidth={1.5} />
                <Text style={styles.emptyText}>No reading sessions yet</Text>
                <Text style={styles.emptySubtext}>Start reading to see your progress</Text>
              </View>
            ) : (
              <View style={styles.sessionsList}>
                {recentSessions.map((session, index) => {
                  const text = texts.find(t => t.id === session.textId);
                  return (
                    <View key={session.id} style={styles.sessionCard}>
                      <View style={styles.sessionHeader}>
                        <View style={styles.sessionIcon}>
                          <Book size={18} color="#007AFF" />
                        </View>
                        <View style={styles.sessionContent}>
                          <Text style={styles.sessionTitle} numberOfLines={1}>
                            {text?.title || 'Unknown Text'}
                          </Text>
                          <Text style={styles.sessionDate}>{formatDate(session.startTime)}</Text>
                        </View>
                      </View>
                      <View style={styles.sessionStats}>
                        <View style={styles.sessionStat}>
                          <Text style={styles.sessionStatValue}>{session.wordsRead}</Text>
                          <Text style={styles.sessionStatLabel}>words</Text>
                        </View>
                        <View style={styles.sessionStat}>
                          <Text style={styles.sessionStatValue}>{session.averageWpm}</Text>
                          <Text style={styles.sessionStatLabel}>WPM</Text>
                        </View>
                        <View style={styles.sessionStat}>
                          <Text style={styles.sessionStatValue}>
                            {formatDuration(session.endTime - session.startTime)}
                          </Text>
                          <Text style={styles.sessionStatLabel}>duration</Text>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Reading Goals</Text>
            
            <View style={styles.goalCard}>
              <View style={styles.goalHeader}>
                <Text style={styles.goalTitle}>Daily Goal</Text>
                <Text style={styles.goalValue}>10,000 words</Text>
              </View>
              <View style={styles.goalProgressBar}>
                <View 
                  style={[
                    styles.goalProgressFill, 
                    { width: `${Math.min((stats.totalWords / 10000) * 100, 100)}%` }
                  ]} 
                />
              </View>
              <Text style={styles.goalSubtext}>
                {Math.max(0, 10000 - stats.totalWords).toLocaleString()} words to go
              </Text>
            </View>

            <View style={styles.goalCard}>
              <View style={styles.goalHeader}>
                <Text style={styles.goalTitle}>Speed Target</Text>
                <Text style={styles.goalValue}>400 WPM</Text>
              </View>
              <View style={styles.goalProgressBar}>
                <View 
                  style={[
                    styles.goalProgressFill, 
                    { 
                      width: `${Math.min((stats.avgWpm / 400) * 100, 100)}%`,
                      backgroundColor: '#34C759',
                    }
                  ]} 
                />
              </View>
              <Text style={styles.goalSubtext}>
                Current: {stats.avgWpm} WPM
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#000',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 15,
    color: '#8E8E93',
    marginTop: 4,
  },
  sessionsList: {
    gap: 12,
  },
  sessionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sessionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#007AFF15',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  sessionContent: {
    flex: 1,
  },
  sessionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 2,
  },
  sessionDate: {
    fontSize: 14,
    color: '#8E8E93',
  },
  sessionStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F2F2F7',
  },
  sessionStat: {
    alignItems: 'center',
  },
  sessionStatValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#007AFF',
  },
  sessionStatLabel: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 2,
  },
  goalCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000',
  },
  goalValue: {
    fontSize: 17,
    fontWeight: '700',
    color: '#007AFF',
  },
  goalProgressBar: {
    height: 8,
    backgroundColor: '#F2F2F7',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  goalProgressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
  goalSubtext: {
    fontSize: 14,
    color: '#8E8E93',
  },
});
