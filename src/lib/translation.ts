import { TranslationRequest, TranslationResponse, GrammarCorrection } from '@/types';

// Mock translation service - replace with actual API calls
export class TranslationService {
  private static instance: TranslationService;
  
  private mockTranslations: Record<string, Record<string, string>> = {
    'en-es': {
      'hello': 'hola',
      'how are you': 'cómo estás',
      'good morning': 'buenos días',
      'thank you': 'gracias',
      'please': 'por favor',
      'excuse me': 'disculpe',
      'i love you': 'te amo',
      'where is the bathroom': 'dónde está el baño',
      'how much does it cost': 'cuánto cuesta',
      'i don\'t understand': 'no entiendo',
    },
    'es-en': {
      'hola': 'hello',
      'cómo estás': 'how are you',
      'buenos días': 'good morning',
      'gracias': 'thank you',
      'por favor': 'please',
      'disculpe': 'excuse me',
      'te amo': 'i love you',
      'dónde está el baño': 'where is the bathroom',
      'cuánto cuesta': 'how much does it cost',
      'no entiendo': 'i don\'t understand',
    },
    'en-fr': {
      'hello': 'bonjour',
      'how are you': 'comment allez-vous',
      'good morning': 'bonjour',
      'thank you': 'merci',
      'please': 's\'il vous plaît',
      'excuse me': 'excusez-moi',
    },
    'fr-en': {
      'bonjour': 'hello',
      'comment allez-vous': 'how are you',
      'merci': 'thank you',
      's\'il vous plaît': 'please',
      'excusez-moi': 'excuse me',
    }
  };

  private grammarRules: Record<string, Array<{ pattern: RegExp, correction: string, explanation: string }>> = {
    'en': [
      {
        pattern: /\bi is\b/g,
        correction: 'I am',
        explanation: 'Use "I am" instead of "i is"'
      },
      {
        pattern: /\bhim are\b/g,
        correction: 'he is',
        explanation: 'Use "he is" instead of "him are"'
      },
      {
        pattern: /\bgoed\b/g,
        correction: 'went',
        explanation: 'Past tense of "go" is "went"'
      }
    ],
    'es': [
      {
        pattern: /\byo soy\b/g,
        correction: 'yo estoy',
        explanation: 'Use "estar" for temporary states'
      }
    ]
  };

  public static getInstance(): TranslationService {
    if (!TranslationService.instance) {
      TranslationService.instance = new TranslationService();
    }
    return TranslationService.instance;
  }

  async translate(request: TranslationRequest): Promise<TranslationResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const key = `${request.from}-${request.to}`;
    const translations = this.mockTranslations[key] || {};
    
    // Simple translation lookup
    const normalizedText = request.text.toLowerCase().trim();
    const translatedText = translations[normalizedText] || 
                          `[Auto-translated: ${request.text}]`;

    return {
      originalText: request.text,
      translatedText,
      confidence: translations[normalizedText] ? 0.95 : 0.7,
      fromLanguage: request.from,
      toLanguage: request.to,
    };
  }

  async translateMultiple(texts: string[], from: string, to: string): Promise<TranslationResponse[]> {
    const promises = texts.map(text => 
      this.translate({ text, from, to })
    );
    return Promise.all(promises);
  }

  async detectLanguage(text: string): Promise<string> {
    // Simple language detection based on common words
    const spanishWords = ['hola', 'gracias', 'por favor', 'cómo', 'qué', 'dónde'];
    const frenchWords = ['bonjour', 'merci', 'comment', 'où', 'que', 'pourquoi'];
    const germanWords = ['hallo', 'danke', 'bitte', 'wie', 'was', 'wo'];

    const normalizedText = text.toLowerCase();

    if (spanishWords.some(word => normalizedText.includes(word))) {
      return 'es';
    }
    if (frenchWords.some(word => normalizedText.includes(word))) {
      return 'fr';
    }
    if (germanWords.some(word => normalizedText.includes(word))) {
      return 'de';
    }

    return 'en'; // Default to English
  }

  async checkGrammar(text: string, language: string): Promise<GrammarCorrection[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));

    const rules = this.grammarRules[language] || [];
    const corrections: GrammarCorrection[] = [];

    rules.forEach((rule, index) => {
      const matches = text.match(rule.pattern);
      if (matches) {
        matches.forEach(match => {
          corrections.push({
            id: `correction-${index}-${Date.now()}`,
            original: match,
            corrected: rule.correction,
            explanation: rule.explanation,
            type: 'grammar',
            confidence: 0.9
          });
        });
      }
    });

    return corrections;
  }

  async getSuggestions(text: string, language: string): Promise<string[]> {
    // Mock vocabulary suggestions
    const suggestions: Record<string, string[]> = {
      'en': ['Hello there!', 'How are you doing?', 'Nice to meet you!'],
      'es': ['¡Hola!', '¿Cómo estás?', '¡Mucho gusto!'],
      'fr': ['Bonjour!', 'Comment ça va?', 'Enchanté!'],
      'de': ['Hallo!', 'Wie geht es dir?', 'Freut mich!']
    };

    await new Promise(resolve => setTimeout(resolve, 200));
    return suggestions[language] || suggestions['en'];
  }

  // Real-time translation for typing
  async translateLive(text: string, from: string, to: string, callback: (translation: string) => void): Promise<void> {
    // Simulate real-time translation with debouncing
    const words = text.split(' ');
    const translatedWords: string[] = [];

    for (let i = 0; i < words.length; i++) {
      const word = words[i].toLowerCase();
      const key = `${from}-${to}`;
      const translations = this.mockTranslations[key] || {};
      
      translatedWords.push(translations[word] || word);
      
      // Call callback with partial translation
      callback(translatedWords.join(' '));
      
      // Small delay to simulate real-time effect
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  // Get translation confidence score
  getConfidenceScore(originalText: string, translatedText: string): number {
    // Simple confidence calculation based on translation availability
    if (translatedText.startsWith('[Auto-translated:')) {
      return 0.7;
    }
    if (translatedText.startsWith('[Translated:')) {
      return 0.8;
    }
    return 0.95;
  }

  // Language utilities
  getSupportedLanguages(): Array<{ code: string; name: string; flag: string }> {
    return [
      { code: 'en', name: 'English', flag: '🇺🇸' },
      { code: 'es', name: 'Spanish', flag: '🇪🇸' },
      { code: 'fr', name: 'French', flag: '🇫🇷' },
      { code: 'de', name: 'German', flag: '🇩🇪' },
      { code: 'it', name: 'Italian', flag: '🇮🇹' },
      { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
      { code: 'ru', name: 'Russian', flag: '🇷🇺' },
      { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
      { code: 'ko', name: 'Korean', flag: '🇰🇷' },
      { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
    ];
  }
}

// Export singleton instance
export const translationService = TranslationService.getInstance();

// React hook for using translation service
export function useTranslation() {
  const translate = async (text: string, from: string, to: string) => {
    return translationService.translate({ text, from, to });
  };

  const checkGrammar = async (text: string, language: string) => {
    return translationService.checkGrammar(text, language);
  };

  const detectLanguage = async (text: string) => {
    return translationService.detectLanguage(text);
  };

  const getSuggestions = async (text: string, language: string) => {
    return translationService.getSuggestions(text, language);
  };

  return {
    translate,
    checkGrammar,
    detectLanguage,
    getSuggestions,
    getSupportedLanguages: translationService.getSupportedLanguages(),
  };
}
