import { IsNumber, IsOptional } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class LocationDto {
  @IsOptional()
  @IsNumber()
  @ApiProperty({ example: 48.8566 })
  lat: number

  @IsOptional()
  @IsNumber()
  @ApiProperty({ example: 2.3522 })
  lng: number
}
