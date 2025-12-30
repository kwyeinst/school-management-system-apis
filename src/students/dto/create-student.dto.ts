import { IsString, IsInt, Min, Max, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateStudentDto {
  @ApiProperty({
    description: 'Full name of the student',
    example: 'John Doe',
    type: String,
    minLength: 1,
    maxLength: 255,
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Age of the student in years',
    example: 16,
    type: Number,
    minimum: 5,
    maximum: 25,
  })
  @IsInt()
  @Min(5)
  @Max(25)
  age: number;

  @ApiPropertyOptional({
    description: 'ID of the class the student belongs to (optional)',
    example: 'b7d4c8e2-f1a3-4567-8901-234567890abc',
    type: String,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  classId?: string;
}
