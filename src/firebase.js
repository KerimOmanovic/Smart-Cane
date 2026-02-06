import { initializeApp } from 'firebase/app';
import { getDatabase, onValue, query, ref } from 'firebase/database';

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export const THRESHOLD_CM = 50;
export const HISTORY_LIMIT = 30;

export function subscribeToLatest(deviceId, onData, onError) {
    const latestRef = ref(db, `devices/${deviceId}/latest`);

    return onValue(
        latestRef,
        (snapshot) => {
            if (!snapshot.exists()) {
                onData(null);
                return;
            }

            const data = snapshot.val();
            onData({
                distanceCm: Number(data.distanceCm ?? 0),
                timestamp: Number(data.timestamp ?? Date.now())
            });
        },
        onError
    );
}

export function subscribeToHistory(deviceId, onData, onError) {
    const historyRef = query(ref(db, `devices/${deviceId}/history`));

    return onValue(
        historyRef,
        (snapshot) => {
            if (!snapshot.exists()) {
                onData([]);
                return;
            }

            const values = Object.values(snapshot.val())
                .map((entry) => ({
                    distanceCm: Number(entry.distanceCm ?? 0),
                    timestamp: Number(entry.timestamp ?? 0)
                }))
                .sort((a, b) => a.timestamp - b.timestamp)
                .slice(-HISTORY_LIMIT);

            onData(values);
        },
        onError
    );
}

export function statusFromDistance(distanceCm) {
    return distanceCm < THRESHOLD_CM ? 'WARNING' : 'SAFE';
}