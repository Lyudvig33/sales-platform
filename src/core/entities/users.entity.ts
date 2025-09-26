import { Column, Entity } from 'typeorm';
import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { BaseEntity } from './base';
import { Exclude } from 'class-transformer';

@Entity('users')
export class User extends BaseEntity {
  @Column({ name: 'name' })
  @ApiProperty()
  name: string;

  @Column({ name: 'email', unique: true, nullable: false })
  @ApiProperty()
  email: string;

  @Column({ name: 'password', nullable: true })
  @ApiHideProperty()
  @Exclude()
  password: string;

  @Column({ name: 'profile_picture', nullable: true })
  @ApiProperty({ description: 'URL to user profile picture' })
  profilePictureUrl: string;

  @Column({ name: 'google_id', nullable: true, unique: true })
  @ApiProperty({ description: 'Google OAuth ID' })
  googleId: string;

  @Column({ name: 'facebook_id', nullable: true, unique: true })
  @ApiProperty({ description: 'Facebook OAuth ID' })
  facebookId: string;
}
