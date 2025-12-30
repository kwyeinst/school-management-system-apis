import { IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateStudentDto {
  @ApiProperty({
    description: 'Student name',
    example: 'John Doe Updated',
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'Student age',
    example: 17,
    minimum: 5,
    maximum: 100,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(5)
  @Max(100)
  age?: number;

  @ApiProperty({
    description: 'Class ID to enroll the student in',
    example: 'class-uuid-here',
    required: false,
  })
  @IsOptional()
  @IsString()
  classId?: string;
}
