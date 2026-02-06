import './styles.css';
import {
    THRESHOLD_CM,
    statusFromDistance,
    subscribeToHistory,
    subscribeToLatest
} from './firebase.js';
import { renderHistoryChart, renderHistoryList } from './chart.js';

const ui = {
    deviceSelect: document.querySelector('#device-select'),
    statusText: document.querySelector('#status-text'),
    distanceValue: document.querySelector('#distance-value'),
    lastUpdate: document.querySelector('#last-update'),
    connectionState: document.querySelector('#connection-state'),
    chart: document.querySelector('#history-chart'),
    historyList: document.querySelector('#history-list')
};

let unsubLatest = null;
let unsubHistory = null;

function init() {
    setLoadingState();
    connectToDevice(ui.deviceSelect.value);

    window.addEventListener('online', () => {
        ui.connectionState.textContent = 'Connected. Listening for updates…';
        ui.statusText.className = 'metric-value status-safe';
    });

    window.addEventListener('offline', () => {
        ui.connectionState.textContent = 'Offline mode: check internet connection.';
        ui.statusText.className = 'metric-value status-offline';
    });

    ui.deviceSelect.addEventListener('change', (event) => {
        connectToDevice(event.target.value);
    });
}

function connectToDevice(deviceId) {
    cleanupSubscriptions();
    setLoadingState();

    unsubLatest = subscribeToLatest(
        deviceId,
        (latest) => {
            if (!latest) {
                ui.statusText.textContent = 'LOADING';
                ui.statusText.className = 'metric-value status-loading';
                ui.distanceValue.textContent = '--';
                ui.lastUpdate.textContent = '--';
                ui.connectionState.textContent = `Waiting for device data… (${deviceId})`;
                return;
            }

            const status = statusFromDistance(latest.distanceCm);
            ui.statusText.textContent = status;
            ui.statusText.className =
                status === 'WARNING' ? 'metric-value status-warning' : 'metric-value status-safe';
            ui.distanceValue.textContent = latest.distanceCm.toFixed(1);
            ui.lastUpdate.textContent = formatDate(latest.timestamp);
            ui.connectionState.textContent = `${deviceId} live • Threshold: ${THRESHOLD_CM} cm`;
        },
        () => setErrorState('Failed to read latest value from Firebase.')
    );

    unsubHistory = subscribeToHistory(
        deviceId,
        (history) => {
            renderHistoryChart(ui.chart, history);
            renderHistoryList(ui.historyList, history);
        },
        () => setErrorState('Failed to read history from Firebase.')
    );
}

function setLoadingState() {
    ui.statusText.textContent = 'LOADING';
    ui.statusText.className = 'metric-value status-loading';
    ui.distanceValue.textContent = '--';
    ui.lastUpdate.textContent = '--';
    ui.connectionState.textContent = 'Waiting for device data…';
    renderHistoryChart(ui.chart, []);
    renderHistoryList(ui.historyList, []);
}

function setErrorState(message) {
    ui.statusText.textContent = 'ERROR';
    ui.statusText.className = 'metric-value status-error';
    ui.connectionState.textContent = message;
}

function cleanupSubscriptions() {
    if (unsubLatest) {
        unsubLatest();
    }
    if (unsubHistory) {
        unsubHistory();
    }
}

function formatDate(timestamp) {
    return new Date(timestamp).toLocaleString();
}

init();