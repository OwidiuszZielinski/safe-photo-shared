import { TimestampsData } from '@common/persistance/domain/Timestamps'
import { ApiProperty } from '@nestjs/swagger'

export class TimestampsResponseDto {
  @ApiProperty({ description: 'Created at' })
  createdAt: Date

  @ApiProperty({ description: 'Updated at' })
  updatedAt: Date

  @ApiProperty({ description: 'Deleted at' })
  deletedAt: Date | null

  constructor(data: TimestampsData) {
    this.createdAt = data.createdAt
    this.updatedAt = data.updatedAt
    this.deletedAt = data.deletedAt
  }
}
