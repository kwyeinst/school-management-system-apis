import { IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ForgotPasswordDto {
  @ApiProperty({
    description: 'Email address to send password reset link',
    example: 'user@example.com',
  })
  @IsEmail()
  email: string;
}

export class ResetPasswordDto {
  @ApiProperty({
    description: 'Password reset token',
    example: 'abc123token',
  })
  token: string;

  @ApiProperty({
    description: 'New password',
    example: 'NewSecure@Pass123',
    minLength: 8,
  })
  newPassword: string;
}
