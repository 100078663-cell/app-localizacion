import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonCard,
  IonCardContent,
  IonBadge
} from '@ionic/angular/standalone';
import { GeoSensoresService } from '../services/geo-sensores.service';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonCard,
    IonCardContent,
    IonBadge
  ]
})
export class Tab3Page implements OnDestroy {
  activo = false;
  x = 0;
  y = 0;
  z = 0;
  magnitud = 0;
  shake = false;

  constructor(private geoService: GeoSensoresService) {}

  async activar() {
    this.activo = true;
    await this.geoService.iniciarAcelerometro((d) => {
      this.x = d.x;
      this.y = d.y;
      this.z = d.z;
      this.magnitud = d.magnitud;
      if (d.shake) {
        this.shake = true;
        setTimeout(() => (this.shake = false), 1500);
      }
    });
  }

  async desactivar() {
    await this.geoService.detenerAcelerometro();
    this.activo = false;
  }

  ngOnDestroy() {
    this.desactivar();
  }
}