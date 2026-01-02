import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';

export async function extractTextFromPDF(uri: string): Promise<string> {
  try {
    const pdfjsLib = await import('pdfjs-dist');
    
    if (Platform.OS === 'web') {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;
    }

    let data: Uint8Array;
    
    if (Platform.OS === 'web') {
      const response = await fetch(uri);
      const arrayBuffer = await response.arrayBuffer();
      data = new Uint8Array(arrayBuffer);
    } else {
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: 'base64' as any,
      });
      const binaryString = atob(base64);
      data = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        data[i] = binaryString.charCodeAt(i);
      }
    }

    const loadingTask = pdfjsLib.getDocument({ data });
    const pdf = await loadingTask.promise;
    
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      fullText += pageText + '\n\n';
    }

    return fullText.trim();
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF file');
  }
}

export async function extractTextFromEPUB(uri: string): Promise<string> {
  try {
    const ePub = await import('epubjs');

    let arrayBuffer: ArrayBuffer;
    
    if (Platform.OS === 'web') {
      const response = await fetch(uri);
      arrayBuffer = await response.arrayBuffer();
    } else {
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: 'base64' as any,
      });
      const binaryString = atob(base64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      arrayBuffer = bytes.buffer;
    }

    const book = ePub.default(arrayBuffer);
    await book.ready;
    
    const spine = await book.loaded.spine;
    const textChunks: string[] = [];

    for (const item of (spine as any).items) {
      try {
        const doc = await book.load((item as any).href);
        const parser = new DOMParser();
        const docStr = typeof doc === 'string' ? doc : new XMLSerializer().serializeToString(doc as any);
        const xmlDoc = parser.parseFromString(docStr, 'text/html');
        const textContent = xmlDoc.body?.textContent || '';
        textChunks.push(textContent);
      } catch (err) {
        console.warn('Failed to load chapter:', (item as any).href, err);
      }
    }

    return textChunks.join('\n\n').trim();
  } catch (error) {
    console.error('EPUB parsing error:', error);
    throw new Error('Failed to parse EPUB file');
  }
}

export function getFileExtension(fileName: string): string {
  return fileName.split('.').pop()?.toLowerCase() || '';
}

export function isDocumentSupported(fileName: string): boolean {
  const ext = getFileExtension(fileName);
  return ['txt', 'pdf', 'epub'].includes(ext);
}
