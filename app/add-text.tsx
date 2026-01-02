import { useApp } from '@/contexts/AppContext';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { FileText, Upload } from 'lucide-react-native';
import { extractTextFromPDF, extractTextFromEPUB, getFileExtension } from '@/utils/documentParsers';

export default function AddTextScreen() {
  const router = useRouter();
  const { addText } = useApp();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handlePasteFromClipboard = async () => {
    try {
      const text = await Clipboard.getStringAsync();
      setContent(text);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      Alert.alert('Error', 'Failed to paste from clipboard');
    }
  };

  const handlePickDocument = async () => {
    try {
      setIsLoading(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/plain', 'text/*', 'application/pdf', 'application/epub+zip', 'application/x-epub+zip'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        setIsLoading(false);
        return;
      }

      const file = result.assets[0];
      console.log('Selected file:', file);

      if (!file.uri) {
        Alert.alert('Error', 'Could not access the selected file');
        setIsLoading(false);
        return;
      }

      const fileName = file.name || 'Untitled';
      const fileExt = getFileExtension(fileName);

      let fileContent = '';
      
      try {
        if (fileExt === 'pdf') {
          console.log('Extracting text from PDF...');
          fileContent = await extractTextFromPDF(file.uri);
        } else if (fileExt === 'epub') {
          console.log('Extracting text from EPUB...');
          fileContent = await extractTextFromEPUB(file.uri);
        } else {
          const fileInstance = new File(file.uri);
          fileContent = await fileInstance.text();
        }
      } catch (error) {
        console.error('Error reading file:', error);
        Alert.alert(
          'Import Failed',
          `Failed to extract text from ${fileExt.toUpperCase()} file. The file may be corrupted or protected.`,
          [{ text: 'OK' }]
        );
        setIsLoading(false);
        return;
      }

      if (!fileContent.trim()) {
        Alert.alert('Empty File', 'The selected file appears to be empty');
        setIsLoading(false);
        return;
      }

      setTitle(fileName.replace(/\.[^/.]+$/, ''));
      setContent(fileContent);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Document picker error:', error);
      Alert.alert('Error', 'Failed to import document');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Missing Title', 'Please enter a title for your text');
      return;
    }
    if (!content.trim()) {
      Alert.alert('Missing Content', 'Please enter some content to read');
      return;
    }

    addText(title.trim(), content.trim());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const wordCount = content.trim().split(/\s+/).filter(w => w.length > 0).length;
  const estimatedTime = Math.ceil(wordCount / 300);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.scrollView} keyboardDismissMode="interactive">
        <View style={styles.content}>
          <View style={styles.importButtons}>
            <TouchableOpacity
              style={styles.importButton}
              onPress={handlePickDocument}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#007AFF" />
              ) : (
                <Upload size={20} color="#007AFF" />
              )}
              <Text style={styles.importButtonText}>Import PDF/EPUB/TXT</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.importButton}
              onPress={handlePasteFromClipboard}
              disabled={isLoading}
            >
              <FileText size={20} color="#007AFF" />
              <Text style={styles.importButtonText}>Paste Text</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.label}>Title</Text>
          <TextInput
            style={styles.titleInput}
            placeholder="Enter a title..."
            placeholderTextColor="#C7C7CC"
            value={title}
            onChangeText={setTitle}
            autoFocus
          />

          <Text style={styles.label}>Content</Text>
          <TextInput
            style={styles.contentInput}
            placeholder="Paste or type your text here..."
            placeholderTextColor="#C7C7CC"
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />

          {wordCount > 0 && (
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Word Count:</Text>
                <Text style={styles.infoValue}>{wordCount.toLocaleString()}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Estimated Time:</Text>
                <Text style={styles.infoValue}>~{estimatedTime} min at 300 WPM</Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, (!title.trim() || !content.trim()) && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={!title.trim() || !content.trim()}
        >
          <Text style={styles.saveButtonText}>Save Text</Text>
        </TouchableOpacity>
      </View>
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
  },
  label: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
  },
  importButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  importButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  importButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#007AFF',
  },
  titleInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 17,
    color: '#000',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  contentInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#000',
    minHeight: 300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  infoCard: {
    backgroundColor: '#007AFF15',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 15,
    color: '#007AFF',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#007AFF',
  },
  footer: {
    padding: 20,
    paddingTop: 12,
    backgroundColor: '#F8F9FA',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#C7C7CC',
  },
  saveButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
});
