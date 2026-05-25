import { Model } from '@nozbe/watermelondb'
import { field, date } from '@nozbe/watermelondb/decorators'

export default class Task extends Model {
  static table = 'tasks'

  @field('remote_id') remoteId!: number
  @field('title') title!: string
  @field('completed') completed!: boolean
  @field('user_id') userId!: number
  @field('is_dirty') isDirty!: boolean
  @date('synced_at') syncedAt!: number
  @field('photo_uri') photoUri?: string
}
