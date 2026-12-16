import { collection, doc, getDocs, setDoc } from 'firebase/firestore';
import { savedAnalysisSchema, type PipelineResponse, type SavedAnalysis } from '../../schemas/pipeline';
import { requireFirestore } from './firebase';

function analysesCollection(uid: string) {
  if (!uid) throw new Error('A signed-in user is required to access saved analyses.');
  return collection(requireFirestore(), 'users', uid, 'analyses');
}

export async function listSavedAnalyses(uid: string): Promise<SavedAnalysis[]> {
  const snapshot = await getDocs(analysesCollection(uid));
  return snapshot.docs.map((document) => savedAnalysisSchema.parse({ id: document.id, ...document.data() }));
}

export async function saveAnalysis(uid: string, text: string, response?: PipelineResponse): Promise<SavedAnalysis> {
  const now = new Date().toISOString();
  const analysis = savedAnalysisSchema.parse({
    id: crypto.randomUUID(),
    text,
    createdAt: now,
    updatedAt: now,
    ...(response ? { response } : {}),
  });
  await setDoc(doc(analysesCollection(uid), analysis.id), analysis);
  return analysis;
}
