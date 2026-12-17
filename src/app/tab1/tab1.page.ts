import { Component, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonText,
  IonCard,
  IonCardContent,
  IonBadge
} from '@ionic/angular';
import * as L from 'leaflet';
import { GeoSensoresService, GeofenceZone } from '../services/geo-sensores.service';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonText,
    IonCard,
    IonCardContent,
    IonBadge
  ]
})
export class Tab1Page implements AfterViewInit {
  lat: number | null = null;
  lng: number | null = null;
  accuracy: number | null = null;
  errorMsg = '';

  zona: GeofenceZone = { nombre: 'Zona Control', lat: 19.4517, lng: -70.6970, radius: 300 };
  dentroZona = false;
  distanciaZona = 0;

  private map: L.Map | null = null;
  private marker: L.Marker | null = null;

  constructor(private geoService: GeoSensoresService) {}

  ngAfterViewInit() {
    this.initMap();
    this.cargarUbicacion();
  }

  private initMap() {
    const mapEl = document.getElementById('map');
    if (!mapEl || this.map) {
      return;
    }

    this.map = L.map(mapEl).setView([this.zona.lat, this.zona.lng], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(this.map);

    L.circle([this.zona.lat, this.zona.lng], {
      radius: this.zona.radius,
      color: '#1A365D',
      fillOpacity: 0.15
    }).addTo(this.map);

    setTimeout(() => this.map?.invalidateSize(), 300);
  }

  async cargarUbicacion() {
    this.errorMsg = '';
    try {
      const res = await this.geoService.obtenerUbicacionActual();
      if (res.error || !res.position) {
        this.errorMsg = res.error || 'No se pudo obtener ubicación.';
        return;
      }

      const latNum = res.position.coords.latitude;
      const lngNum = res.position.coords.longitude;
      this.lat = latNum;
      this.lng = lngNum;
      this.accuracy = Math.round(res.position.coords.accuracy);

      const geo = this.geoService.evaluarGeofence(latNum, lngNum, this.zona);
      this.dentroZona = geo.dentro;
      this.distanciaZona = geo.distanciaMetros;

      this.map?.setView([latNum, lngNum], 16);
      if (this.marker) {
        this.marker.setLatLng([latNum, lngNum]);
      } else if (this.map) {
        this.marker = L.marker([latNum, lngNum]).addTo(this.map).bindPopup('Mi ubicación').openPopup();
      }
      setTimeout(() => this.map?.invalidateSize(), 300);
    } catch (err: any) {
      this.errorMsg = err?.message || 'Error inesperado al obtener ubicación.';
    }
  }
}