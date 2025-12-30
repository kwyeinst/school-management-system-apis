import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  HttpStatus,
  Query,
  ParseIntPipe,
  Put,
  Delete,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { StudentsService } from './students.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Students')
@Controller('students')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
@ApiUnauthorizedResponse({
  description: 'Unauthorized - Invalid or missing JWT token',
})
@ApiForbiddenResponse({
  description: 'Forbidden - Insufficient permissions for this role',
})
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Create a new student',
    description:
      'Creates a new student with auto-generated email and temporary password. Only accessible by admins.',
  })
  @ApiBody({
    type: CreateStudentDto,
    description: 'Student creation data',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Student created successfully',
  })
  @ApiConflictResponse({
    description: 'Student with similar name already exists',
  })
  @ApiNotFoundResponse({
    description: 'Class not found (when classId is provided)',
  })
  create(@Body() createStudentDto: CreateStudentDto) {
    return this.studentsService.create(createStudentDto);
  }

  @Get()
  @Roles(Role.ADMIN, Role.TEACHER)
  @ApiOperation({
    summary: 'Get all students (with pagination)',
    description:
      'Retrieves a paginated list of all students with their class information. Accessible by admins and teachers.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Paginated list of students retrieved successfully',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  findAll(
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    return this.studentsService.findAll(page, limit);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.TEACHER, Role.STUDENT)
  @ApiOperation({
    summary: 'Get student by ID',
    description:
      'Retrieves detailed information about a specific student including class and user data. Accessible by admins, teachers, and students.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    description: 'Student ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Student details retrieved successfully',
  })
  @ApiNotFoundResponse({
    description: 'Student not found',
  })
  findOne(@Param('id') id: string) {
    return this.studentsService.findOne(id);
  }

  @Put(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Update a student',
    description: 'Updates student information. Only accessible by admins.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    description: 'Student ID (UUID)',
  })
  @ApiBody({
    type: UpdateStudentDto,
    description: 'Student update data',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Student updated successfully',
  })
  @ApiNotFoundResponse({
    description: 'Student not found',
  })
  update(@Param('id') id: string, @Body() updateStudentDto: UpdateStudentDto) {
    return this.studentsService.update(id, updateStudentDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Delete a student',
    description:
      'Deletes a student and their associated user account. Only accessible by admins.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    description: 'Student ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Student deleted successfully',
  })
  @ApiNotFoundResponse({
    description: 'Student not found',
  })
  remove(@Param('id') id: string) {
    return this.studentsService.remove(id);
  }
}
