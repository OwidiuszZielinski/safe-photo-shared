import { Column } from 'typeorm'

export class LocationPartial {
  @Column({ nullable: true, type: 'double precision' })
  lat: number

  @Column({ nullable: true, type: 'double precision' })
  lng: number

  constructor(lat: number, lng: number) {
    this.lat = lat
    this.lng = lng
  }
}
