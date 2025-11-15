import { Column } from 'typeorm'

export class TimespanPartial {
  @Column({ name: 'start_at', type: 'timestamp', nullable: true })
  start: Date | null

  @Column({ name: 'end_at', type: 'timestamp', nullable: true })
  end: Date | null
}
