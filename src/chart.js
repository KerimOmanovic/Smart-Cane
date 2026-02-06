const PADDING = 30;

export function renderHistoryChart(canvas, samples) {
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#091831';
    ctx.fillRect(0, 0, width, height);

    drawGrid(ctx, width, height);

    if (!samples.length) {
        ctx.fillStyle = '#b5bfd4';
        ctx.font = '16px Inter';
        ctx.fillText('No history yet.', width / 2 - 45, height / 2);
        return;
    }

    const distances = samples.map((item) => item.distanceCm);
    const min = Math.min(...distances, 0);
    const max = Math.max(...distances, 100);
    const range = Math.max(max - min, 10);

    ctx.beginPath();
    samples.forEach((sample, index) => {
        const x = PADDING + (index / Math.max(samples.length - 1, 1)) * (width - PADDING * 2);
        const normalized = (sample.distanceCm - min) / range;
        const y = height - PADDING - normalized * (height - PADDING * 2);

        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });

    ctx.strokeStyle = '#1fc8c2';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#f8fbff';
    ctx.font = '12px Inter';
    ctx.fillText(`Max: ${max.toFixed(1)} cm`, PADDING, 16);
    ctx.fillText(`Min: ${min.toFixed(1)} cm`, PADDING + 110, 16);
}

function drawGrid(ctx, width, height) {
    ctx.strokeStyle = '#304d7d';
    ctx.lineWidth = 1;

    for (let i = 0; i < 4; i += 1) {
        const y = PADDING + ((height - PADDING * 2) / 3) * i;
        ctx.beginPath();
        ctx.moveTo(PADDING, y);
        ctx.lineTo(width - PADDING, y);
        ctx.stroke();
    }
}

export function renderHistoryList(listEl, samples) {
    if (!samples.length) {
        listEl.innerHTML = '<li>Waiting for history data…</li>';
        return;
    }

    const rows = [...samples]
        .reverse()
        .slice(0, 10)
        .map((sample) => {
            const time = new Date(sample.timestamp).toLocaleTimeString();
            return `<li><strong>${sample.distanceCm.toFixed(1)} cm</strong><br>${time}</li>`;
        });

    listEl.innerHTML = rows.join('');
}