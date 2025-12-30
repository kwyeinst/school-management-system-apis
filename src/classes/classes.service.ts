import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { EnrollStudentDto } from './dto/enroll-student.dto';
import {
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
} from '../common/constants/app.constants';
import { LoggerService } from '../common/logger/logger.service';

@Injectable()
export class ClassesService {
  constructor(
    private prisma: PrismaService,
    private logger: LoggerService,
  ) {
    this.logger.setContext('ClassesService');
  }

  async create(createClassDto: CreateClassDto) {
    const { name, section } = createClassDto;

    const existingClass = await this.prisma.class.findUnique({
      where: {
        name_section: {
          name,
          section,
        },
      },
    });

    if (existingClass) {
      throw new ConflictException(ERROR_MESSAGES.CLASS_ALREADY_EXISTS);
    }

    const newClass = await this.prisma.class.create({
      data: {
        name,
        section,
      },
    });

    this.logger.log(`Class created: ${name} - ${section}`);

    return newClass;
  }

  async enrollStudent(classId: string, enrollStudentDto: EnrollStudentDto) {
    const { studentId } = enrollStudentDto;

    const classExists = await this.prisma.class.findUnique({
      where: { id: classId },
    });

    if (!classExists) {
      throw new NotFoundException(ERROR_MESSAGES.CLASS_NOT_FOUND);
    }

    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      throw new NotFoundException(ERROR_MESSAGES.STUDENT_NOT_FOUND);
    }

    if (student.classId === classId) {
      throw new BadRequestException(ERROR_MESSAGES.STUDENT_ALREADY_ENROLLED);
    }

    const updatedStudent = await this.prisma.student.update({
      where: { id: studentId },
      data: { classId },
      include: {
        class: true,
      },
    });

    this.logger.log(`Student ${studentId} enrolled in class ${classId}`);

    return {
      message: SUCCESS_MESSAGES.STUDENT_ENROLLED,
      student: updatedStudent,
    };
  }

  async getClassStudents(classId: string) {
    const classWithStudents = await this.prisma.class.findUnique({
      where: { id: classId },
      include: {
        students: {
          orderBy: {
            name: 'asc',
          },
        },
      },
    });

    if (!classWithStudents) {
      throw new NotFoundException(ERROR_MESSAGES.CLASS_NOT_FOUND);
    }

    return {
      class: {
        id: classWithStudents.id,
        name: classWithStudents.name,
        section: classWithStudents.section,
      },
      students: classWithStudents.students,
      totalStudents: classWithStudents.students.length,
    };
  }

  async findAll(page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.class.findMany({
        skip,
        take: limit,
        include: {
          _count: {
            select: {
              students: true,
            },
          },
        },
        orderBy: [{ name: 'asc' }, { section: 'asc' }],
      }),
      this.prisma.class.count(),
    ]);

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const classData = await this.prisma.class.findUnique({
      where: { id },
      include: {
        students: {
          select: {
            id: true,
            name: true,
            age: true,
          },
        },
        _count: {
          select: {
            students: true,
          },
        },
      },
    });

    if (!classData) {
      throw new NotFoundException(ERROR_MESSAGES.CLASS_NOT_FOUND);
    }

    return classData;
  }

  async update(id: string, updateClassDto: UpdateClassDto) {
    const classExists = await this.prisma.class.findUnique({
      where: { id },
    });

    if (!classExists) {
      throw new NotFoundException(ERROR_MESSAGES.CLASS_NOT_FOUND);
    }

    // Check if the new name/section combination already exists
    if (updateClassDto.name || updateClassDto.section) {
      const name = updateClassDto.name || classExists.name;
      const section = updateClassDto.section || classExists.section;

      const duplicate = await this.prisma.class.findFirst({
        where: {
          name,
          section,
          NOT: { id },
        },
      });

      if (duplicate) {
        throw new ConflictException(ERROR_MESSAGES.CLASS_ALREADY_EXISTS);
      }
    }

    const updatedClass = await this.prisma.class.update({
      where: { id },
      data: updateClassDto,
    });

    this.logger.log(`Class updated: ${id}`);

    return updatedClass;
  }

  async remove(id: string) {
    const classData = await this.prisma.class.findUnique({
      where: { id },
      include: {
        _count: {
          select: { students: true },
        },
      },
    });

    if (!classData) {
      throw new NotFoundException(ERROR_MESSAGES.CLASS_NOT_FOUND);
    }

    if (classData._count.students > 0) {
      throw new BadRequestException(
        'Cannot delete class with enrolled students. Please remove all students first.',
      );
    }

    await this.prisma.class.delete({
      where: { id },
    });

    this.logger.log(`Class deleted: ${id}`);

    return { message: 'Class deleted successfully' };
  }
}
