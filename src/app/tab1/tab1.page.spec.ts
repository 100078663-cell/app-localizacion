import { Component, OnInit } from '@angular/core';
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
} from '@ionic/angular/standalone';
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
export class Tab1Page implements OnInit {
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

  ngOnInit() {
    this.map = L.map('map').setView([this.zona.lat, this.zona.lng], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(this.map);

    L.circle([this.zona.lat, this.zona.lng], {
      radius: this.zona.radius,
      color: '#1A365D',
      fillOpacity: 0.15
    }).addTo(this.map);

    setTimeout(() => this.map?.invalidateSize(), 200);
    this.cargarUbicacion();
  }

  async cargarUbicacion() {
    this.errorMsg = '';
    const res = await this.geoService.obtenerUbicacionActual();
    if (res.error || !res.position) {
      this.errorMsg = res.error || 'No se pudo obtener ubicación.';
      return;
    }

    this.lat = res.position.coords.latitude;
    this.lng = res.position.coords.longitude;
    this.accuracy = Math.round(res.position.coords.accuracy);

    const geo = this.geoService.evaluarGeofence(this.lat, this.lng, this.zona);
    this.dentroZona = geo.dentro;
    this.distanciaZona = geo.distanciaMetros;

    this.map?.setView([this.lat, this.lng], 16);
    if (this.marker) {
      this.marker.setLatLng([this.lat, this.lng]);
    } else if (this.map) {
      this.marker = L.marker([this.lat, this.lng]).addTo(this.map).bindPopup('Mi ubicación').openPopup();
    }
    setTimeout(() => this.map?.invalidateSize(), 200);
  }
}