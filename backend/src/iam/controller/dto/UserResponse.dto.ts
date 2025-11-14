import { User } from '@iam/domain/User';
import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({
    description: 'Unique identifier of the user',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public readonly id: string;

  @ApiProperty({
    description: 'Email address of the user',
    example: 'john.doe@example.com',
  })
  public readonly email: string;

  @ApiProperty({
    description: 'Username of the user',
    example: 'johndoe',
  })
  public readonly username: string;

  @ApiProperty({
    description: 'First name of the user',
    example: 'John',
  })
  public readonly firstName: string;

  @ApiProperty({
    description: 'Last name of the user',
    example: 'Doe',
  })
  public readonly lastName: string;

  @ApiProperty({
    description: 'Roles assigned to the user',
    example: ['user', 'admin'],
    type: [String],
  })
  public readonly roles: string[];

  constructor(user: User) {
    this.id = user.id;
    this.email = user.email;
    this.username = user.username;
    this.firstName = user.firstName;
    this.lastName = user.lastName;
    this.roles = user.roles;
  }
}
