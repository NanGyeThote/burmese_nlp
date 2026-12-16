import { collection, getDocs } from 'firebase/firestore';
import { z } from 'zod';
import { requireFirestore, firebaseConfigured } from './firebase';
import { sampleSentence } from '../mockPipeline';

const presetSchema = z.object({
  id: z.string(),
  title: z.string(),
  text: z.string().min(1),
  category: z.string(),
});

export type SentencePreset = z.infer<typeof presetSchema>;

const localPresets: SentencePreset[] = [
  { id: 'daily-sentence', title: 'Everyday sentence', text: sampleSentence, category: 'conversation' },
  { id: 'greeting', title: 'Simple greeting', text: 'မင်္ဂလာပါ။', category: 'conversation' },
  { id: 'reading', title: 'Reading practice', text: 'ကျောင်းသားများသည် စာအုပ်များကို ဖတ်ကြသည်။', category: 'education' },
];

export async function listPresets(): Promise<SentencePreset[]> {
  if (!firebaseConfigured) return localPresets.map((preset) => presetSchema.parse(preset));
  const snapshot = await getDocs(collection(requireFirestore(), 'presets'));
  return snapshot.docs.map((document) => presetSchema.parse({ ...document.data(), id: document.id }));
}

export function getLocalPresets() {
  return localPresets.map((preset) => presetSchema.parse(preset));
}
