import * as ImageManipulator from 'expo-image-manipulator';
import { supabase } from './supabase';

async function fileToArrayBuffer(uri: string): Promise<ArrayBuffer> {
  const res = await fetch(uri);
  return await res.arrayBuffer();
}

export async function compressAndUpload(params: {
  uri: string;
  familyId: string;
  childId: string;
  memoryId: string;
}): Promise<{ storage_path: string; thumb_path: string; width: number; height: number }> {
  const [full, thumb] = await Promise.all([
    ImageManipulator.manipulateAsync(
      params.uri,
      [{ resize: { width: 2560 } }],
      { compress: 0.92, format: ImageManipulator.SaveFormat.JPEG }
    ),
    ImageManipulator.manipulateAsync(
      params.uri,
      [{ resize: { width: 800 } }],
      { compress: 0.75, format: ImageManipulator.SaveFormat.JPEG }
    ),
  ]);

  const ts = Date.now() + Math.floor(Math.random() * 1000);
  const fullPath = `${params.familyId}/${params.childId}/${params.memoryId}/${ts}.jpg`;
  const thumbPath = `${params.familyId}/${params.childId}/${params.memoryId}/${ts}-t.jpg`;

  const [fullBuf, thumbBuf] = await Promise.all([
    fileToArrayBuffer(full.uri),
    fileToArrayBuffer(thumb.uri),
  ]);

  const [fullRes, thumbRes] = await Promise.all([
    supabase.storage.from('memories').upload(fullPath, fullBuf, { contentType: 'image/jpeg', upsert: false }),
    supabase.storage.from('memories').upload(thumbPath, thumbBuf, { contentType: 'image/jpeg', upsert: false }),
  ]);

  if (fullRes.error) throw fullRes.error;
  if (thumbRes.error) throw thumbRes.error;

  return {
    storage_path: fullPath,
    thumb_path: thumbPath,
    width: full.width,
    height: full.height,
  };
}
