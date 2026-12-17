import { Injectable } from '@angular/core';
import { Geolocation, Position } from '@capacitor/geolocation';
import { Motion } from '@capacitor/motion';
import { PluginListenerHandle } from '@capacitor/core';

export interface GeofenceZone {
  nombre: string;
  lat: number;
  lng: number;
  radius: number;
}

@Injectable({
  providedIn: 'root'
})
export class GeoSensoresService {
  private accelListener: PluginListenerHandle | null = null;

  async asegurarPermisos(): Promise<boolean> {
    const status = await Geolocation.checkPermissions();
    if (status.location === 'granted') return true;
    const req = await Geolocation.requestPermissions();
    return req.location === 'granted';
  }

  async obtenerUbicacionActual(): Promise<{ position?: Position; error?: string }> {
    try {
      const permitido = await this.asegurarPermisos();
      if (!permitido) {
        return { error: 'Permiso de ubicación denegado. Actívalo en Ajustes.' };
      }
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000
      });
      return { position };
    } catch (err: any) {
      const msg = (err?.message || '').toLowerCase();
      if (msg.includes('denied') || msg.includes('permission')) {
        return { error: 'Permiso denegado: habilita ubicación en los ajustes del dispositivo.' };
      }
      if (msg.includes('disabled') || msg.includes('location')) {
        return { error: 'GPS desactivado: activa la ubicación en el teléfono.' };
      }
      if (msg.includes('timeout')) {
        return { error: 'Tiempo agotado (timeout) sin señal GPS. Sal a un área abierta.' };
      }
      return { error: `Sin señal GPS o posición no disponible (${err?.message || 'error'}).` };
    }
  }

  calcularDistanciaMetros(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371000;
    const rad = (deg: number) => deg * (Math.PI / 180);
    const dLat = rad(lat2 - lat1);
    const dLng = rad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(rad(lat1)) * Math.cos(rad(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  evaluarGeofence(userLat: number, userLng: number, zone: GeofenceZone) {
    const distancia = this.calcularDistanciaMetros(userLat, userLng, zone.lat, zone.lng);
    return {
      dentro: distancia <= zone.radius,
      distanciaMetros: Math.round(distancia)
    };
  }

  async iniciarAcelerometro(
    onData: (d: { x: number; y: number; z: number; magnitud: number; shake: boolean }) => void,
    umbralShake = 25
  ) {
    await this.detenerAcelerometro();
    this.accelListener = await Motion.addListener('accel', (event) => {
      const x = event.acceleration?.x ?? 0;
      const y = event.acceleration?.y ?? 0;
      const z = event.acceleration?.z ?? 0;
      const magnitud = Math.sqrt(x * x + y * y + z * z);
      onData({ x, y, z, magnitud, shake: magnitud > umbralShake });
    });
  }

  async detenerAcelerometro() {
    if (this.accelListener) {
      await this.accelListener.remove();
      this.accelListener = null;
    }
  }
}