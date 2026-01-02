import { useApp } from '@/contexts/AppContext';
import { Zap, Type, Eye, Info } from 'lucide-react-native';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

export default function SettingsScreen() {
  const { settings, updateSettings } = useApp();

  const wpmPresets = [200, 250, 300, 350, 400, 450, 500, 600, 700, 800];

  const handleWpmChange = (wpm: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateSettings({ wpm });
  };

  const handleToggleFocusMode = (value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateSettings({ focusMode: value });
  };

  const handleToggleHighlightFocus = (value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateSettings({ highlightFocusLetter: value });
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Zap size={20} color="#007AFF" />
              <Text style={styles.sectionTitle}>Reading Speed</Text>
            </View>
            
            <View style={styles.wpmGrid}>
              {wpmPresets.map(wpm => (
                <TouchableOpacity
                  key={wpm}
                  style={[
                    styles.wpmButton,
                    settings.wpm === wpm && styles.wpmButtonActive,
                  ]}
                  onPress={() => handleWpmChange(wpm)}
                >
                  <Text
                    style={[
                      styles.wpmButtonText,
                      settings.wpm === wpm && styles.wpmButtonTextActive,
                    ]}
                  >
                    {wpm}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.infoCard}>
              <Info size={16} color="#007AFF" />
              <View style={styles.infoContent}>
                <Text style={styles.infoText}>
                  Average reading speed is 200-300 WPM. With practice, you can reach 400-600 WPM.
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Eye size={20} color="#007AFF" />
              <Text style={styles.sectionTitle}>Display Options</Text>
            </View>

            <View style={styles.settingCard}>
              <View style={styles.settingRow}>
                <View style={styles.settingContent}>
                  <Text style={styles.settingTitle}>Focus Mode</Text>
                  <Text style={styles.settingDescription}>
                    Show vertical guide line in center
                  </Text>
                </View>
                <Switch
                  value={settings.focusMode}
                  onValueChange={handleToggleFocusMode}
                  trackColor={{ false: '#E5E5EA', true: '#007AFF' }}
                  thumbColor="#fff"
                />
              </View>
            </View>

            <View style={styles.settingCard}>
              <View style={styles.settingRow}>
                <View style={styles.settingContent}>
                  <Text style={styles.settingTitle}>Highlight Focus Letter</Text>
                  <Text style={styles.settingDescription}>
                    Highlight the center letter in blue
                  </Text>
                </View>
                <Switch
                  value={settings.highlightFocusLetter}
                  onValueChange={handleToggleHighlightFocus}
                  trackColor={{ false: '#E5E5EA', true: '#007AFF' }}
                  thumbColor="#fff"
                />
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Type size={20} color="#007AFF" />
              <Text style={styles.sectionTitle}>About Speed Reading</Text>
            </View>

            <View style={styles.infoCardLarge}>
              <Text style={styles.infoTitle}>What is RSVP?</Text>
              <Text style={styles.infoTextLarge}>
                RSVP (Rapid Serial Visual Presentation) is a technique that displays words one at a time at a fixed location. This eliminates eye movement, allowing you to read faster and improve comprehension.
              </Text>

              <Text style={styles.infoTitle}>Tips for Success</Text>
              <Text style={styles.infoTextLarge}>
                • Start with a comfortable speed (250-300 WPM){'\n'}
                • Focus on the center of the screen{'\n'}
                • Gradually increase speed as you improve{'\n'}
                • Take breaks every 20-30 minutes{'\n'}
                • Practice regularly for best results
              </Text>
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Outread Clone v1.0</Text>
            <Text style={styles.footerSubtext}>All premium features unlocked</Text>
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
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
  },
  wpmGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  wpmButton: {
    minWidth: '18%',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  wpmButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  wpmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  wpmButtonTextActive: {
    color: '#fff',
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#007AFF15',
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  infoContent: {
    flex: 1,
  },
  infoText: {
    fontSize: 14,
    color: '#007AFF',
    lineHeight: 20,
  },
  settingCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingContent: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#8E8E93',
  },
  infoCardLarge: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  infoTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
    marginTop: 12,
  },
  infoTextLarge: {
    fontSize: 15,
    color: '#3C3C43',
    lineHeight: 22,
  },
  footer: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 10,
  },
  footerText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#8E8E93',
  },
  footerSubtext: {
    fontSize: 13,
    color: '#C7C7CC',
    marginTop: 4,
  },
});
