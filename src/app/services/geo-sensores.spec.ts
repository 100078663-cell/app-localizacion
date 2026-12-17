import { TestBed } from '@angular/core/testing';
import { GeoSensores } from './geo-sensores';

describe('GeoSensores', () => {
  let service: GeoSensores;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GeoSensores);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
