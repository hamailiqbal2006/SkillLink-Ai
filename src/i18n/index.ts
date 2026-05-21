import { useSettingsStore } from '../store/settingsStore';
import { en } from './en';
import { ur } from './ur';

const dictionaries: Record<string, any> = { en, ur };

export function useTranslation() {
  const { language } = useSettingsStore();
  const dict = dictionaries[language] || en;

  // Simple nested key resolver: t('auth.loginTitle')
  const t = (path: string): string => {
    const keys = path.split('.');
    let result = dict;
    
    for (const k of keys) {
      if (result[k] === undefined) {
        // Fallback to English
        let enResult = en;
        for (const ek of keys) {
          if ((enResult as any)[ek] === undefined) return path;
          enResult = (enResult as any)[ek];
        }
        return enResult as any;
      }
      result = result[k];
    }
    
    return result as any;
  };

  return { t, language };
}
