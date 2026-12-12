import { askCoords } from './modal';

function getBrowserPosition() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) return reject(new Error('No geolocation'));
        navigator.geolocation.getCurrentPosition(
            (p) => resolve({ latitude: p.coords.latitude, longitude: p.coords.longitude }),
            reject,
            { timeout: 10000 },
        );
    });
};

export async function getCoords() {
    try {
        return await getBrowserPosition();
    } catch {
        return askCoords();
    }
}