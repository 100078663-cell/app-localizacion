import { Component, OnDestroy } from '@angular/core';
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
  ToastController
} from '@ionic/angular/standalone';
import { Geolocation } from '@capacitor/geolocation';
import { GeoSensoresService, GeofenceZone } from '../services/geo-sensores.service';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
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
    IonCardContent
  ]
})
export class Tab2Page implements OnDestroy {
  watchId = '';
  rastreoActivo = false;
  errorRastreo = '';
  lat = 0;
  lng = 0;
  speed = 0;
  distancia = 0;
  enZona = false;

  zona: GeofenceZone = { nombre: 'Zona Control', lat: 19.4517, lng: -70.6970, radius: 250 };

  constructor(private geoService: GeoSensoresService, private toastCtrl: ToastController) {}

  async iniciarRastreo() {
    this.errorRastreo = '';
    const ok = await this.geoService.asegurarPermisos();
    if (!ok) {
      this.errorRastreo = 'Permiso de ubicación denegado.';
      return;
    }

    this.rastreoActivo = true;
    this.watchId = await Geolocation.watchPosition(
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 },
      async (position, err) => {
        if (err) {
          this.errorRastreo = `Error de rastreo / sin señal GPS: ${err.message}`;
          return;
        }
        if (!position) return;

        this.lat = position.coords.latitude;
        this.lng = position.coords.longitude;
        this.speed = position.coords.speed ?? 0;

        const geo = this.geoService.evaluarGeofence(this.lat, this.lng, this.zona);
        this.distancia = geo.distanciaMetros;

        if (geo.dentro && !this.enZona) {
          this.enZona = true;
          await this.toast('Has entrado a la zona de geofencing');
        } else if (!geo.dentro && this.enZona) {
          this.enZona = false;
          await this.toast('Has salido de la zona de geofencing');
        }
      }
    );
  }

  async detenerRastreo() {
    if (this.watchId) {
      await Geolocation.clearWatch({ id: this.watchId });
      this.watchId = '';
    }
    this.rastreoActivo = false;
  }

  async toast(message: string) {
    const t = await this.toastCtrl.create({ message, duration: 3000, position: 'bottom' });
    await t.present();
  }

  ngOnDestroy() {
    this.detenerRastreo();
  }
}