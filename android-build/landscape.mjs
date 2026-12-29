// Locks the generated Android activity to landscape (either way round). Run after `cap add android`.
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'android/app/src/main/AndroidManifest.xml';
const xml = readFileSync(file, 'utf8');
if (!xml.includes('android:screenOrientation=')) {
  const out = xml.replace('<activity', '<activity\n            android:screenOrientation="sensorLandscape"');
  if (out === xml) throw new Error('No <activity> in AndroidManifest.xml');
  writeFileSync(file, out);
}
console.log('landscape locked');
