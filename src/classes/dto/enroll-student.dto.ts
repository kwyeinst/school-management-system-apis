import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class EnrollStudentDto {
  @ApiProperty({
    description: 'Unique identifier of the student to be enrolled in the class',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    type: String,
    format: 'uuid',
  })
  @IsString()
  studentId: string;
}
