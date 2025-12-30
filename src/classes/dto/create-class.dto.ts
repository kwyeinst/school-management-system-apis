import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateClassDto {
  @ApiProperty({
    description: 'Name of the class (e.g., Grade 5, Mathematics, Science)',
    example: 'Grade 10',
    type: String,
    minLength: 2,
    maxLength: 255,
  })
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty({
    description: 'Section or division of the class (e.g., A, B, Science, Arts)',
    example: 'A',
    type: String,
    minLength: 1,
    maxLength: 50,
  })
  @IsString()
  @MinLength(1)
  section: string;
}
