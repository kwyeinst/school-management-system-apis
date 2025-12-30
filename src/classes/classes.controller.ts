import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  HttpStatus,
  Put,
  Delete,
  Query,
  ParseIntPipe,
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
  ApiBadRequestResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { ClassesService } from './classes.service';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { EnrollStudentDto } from './dto/enroll-student.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Classes')
@Controller('classes')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
@ApiUnauthorizedResponse({
  description: 'Unauthorized - Invalid or missing JWT token',
})
@ApiForbiddenResponse({
  description: 'Forbidden - Insufficient permissions for this role',
})
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Create a new class',
    description:
      'Creates a new class with name and section. Only accessible by admins.',
  })
  @ApiBody({ type: CreateClassDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Class created successfully',
  })
  @ApiConflictResponse({
    description: 'Class with this name and section already exists',
  })
  create(@Body() createClassDto: CreateClassDto) {
    return this.classesService.create(createClassDto);
  }

  @Get()
  @Roles(Role.ADMIN, Role.TEACHER)
  @ApiOperation({
    summary: 'Get all classes (with pagination)',
    description:
      'Retrieves a paginated list of all classes with student count. Accessible by admins and teachers.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of classes retrieved successfully',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  findAll(
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    return this.classesService.findAll(page, limit);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.TEACHER)
  @ApiOperation({
    summary: 'Get class by ID',
    description: 'Retrieves detailed information about a specific class',
  })
  @ApiParam({ name: 'id', type: 'string', description: 'Class ID (UUID)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Class details retrieved successfully',
  })
  @ApiNotFoundResponse({
    description: 'Class not found',
  })
  findOne(@Param('id') id: string) {
    return this.classesService.findOne(id);
  }

  @Put(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Update a class',
    description: 'Updates class information. Only accessible by admins.',
  })
  @ApiParam({ name: 'id', type: 'string', description: 'Class ID (UUID)' })
  @ApiBody({ type: UpdateClassDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Class updated successfully',
  })
  @ApiNotFoundResponse({
    description: 'Class not found',
  })
  @ApiConflictResponse({
    description: 'Class with this name and section already exists',
  })
  update(@Param('id') id: string, @Body() updateClassDto: UpdateClassDto) {
    return this.classesService.update(id, updateClassDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Delete a class',
    description:
      'Deletes a class. Only accessible by admins. Cannot delete classes with enrolled students.',
  })
  @ApiParam({ name: 'id', type: 'string', description: 'Class ID (UUID)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Class deleted successfully',
  })
  @ApiNotFoundResponse({
    description: 'Class not found',
  })
  @ApiBadRequestResponse({
    description: 'Cannot delete class with enrolled students',
  })
  remove(@Param('id') id: string) {
    return this.classesService.remove(id);
  }

  @Post(':id/enroll')
  @Roles(Role.ADMIN, Role.TEACHER)
  @ApiOperation({
    summary: 'Enroll a student in a class',
    description:
      'Enrolls an existing student in the specified class. Accessible by admins and teachers.',
  })
  @ApiParam({ name: 'id', type: 'string', description: 'Class ID (UUID)' })
  @ApiBody({ type: EnrollStudentDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Student enrolled successfully',
  })
  @ApiNotFoundResponse({
    description: 'Class not found or Student not found',
  })
  @ApiBadRequestResponse({
    description: 'Student is already enrolled in this class',
  })
  enrollStudent(
    @Param('id') id: string,
    @Body() enrollStudentDto: EnrollStudentDto,
  ) {
    return this.classesService.enrollStudent(id, enrollStudentDto);
  }

  @Get(':id/students')
  @Roles(Role.ADMIN, Role.TEACHER)
  @ApiOperation({
    summary: 'Get all students in a class',
    description:
      'Retrieves all students enrolled in the specified class. Accessible by admins and teachers.',
  })
  @ApiParam({ name: 'id', type: 'string', description: 'Class ID (UUID)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Class students retrieved successfully',
  })
  @ApiNotFoundResponse({
    description: 'Class not found',
  })
  getClassStudents(@Param('id') id: string) {
    return this.classesService.getClassStudents(id);
  }
}
