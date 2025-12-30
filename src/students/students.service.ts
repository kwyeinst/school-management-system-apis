import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { Role } from '../common/enums/role.enum';
import * as bcrypt from 'bcryptjs';
import {
  APP_CONSTANTS,
  ERROR_MESSAGES,
} from '../common/constants/app.constants';
import { LoggerService } from '../common/logger/logger.service';

@Injectable()
export class StudentsService {
  constructor(
    private prisma: PrismaService,
    private logger: LoggerService,
  ) {
    this.logger.setContext('StudentsService');
  }

  async create(createStudentDto: CreateStudentDto) {
    const { name, age, classId } = createStudentDto;

    if (classId) {
      const classExists = await this.prisma.class.findUnique({
        where: { id: classId },
      });

      if (!classExists) {
        throw new NotFoundException(ERROR_MESSAGES.CLASS_NOT_FOUND);
      }
    }

    const email = this.generateStudentEmail(name, age);
    const passwordHash = await bcrypt.hash(
      APP_CONSTANTS.DEFAULT_STUDENT_PASSWORD,
      APP_CONSTANTS.BCRYPT_ROUNDS,
    );

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException(ERROR_MESSAGES.STUDENT_ALREADY_EXISTS);
    }

    const result = await this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: Role.STUDENT,
        },
      });

      const student = await prisma.student.create({
        data: {
          name,
          age,
          classId,
          userId: user.id,
        },
        include: {
          class: true,
        },
      });

      return student;
    });

    this.logger.log(`Student created: ${name} (${email})`);

    return {
      id: result.id,
      name: result.name,
      age: result.age,
      class: result.class,
      tempPassword: APP_CONSTANTS.DEFAULT_STUDENT_PASSWORD,
      studentMail: email,
    };
  }

  async findAll(page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.student.findMany({
        skip,
        take: limit,
        include: {
          class: {
            select: {
              id: true,
              name: true,
              section: true,
            },
          },
        },
        orderBy: {
          name: 'asc',
        },
      }),
      this.prisma.student.count(),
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
    const student = await this.prisma.student.findUnique({
      where: { id },
      include: {
        class: {
          select: {
            id: true,
            name: true,
            section: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!student) {
      throw new NotFoundException(ERROR_MESSAGES.STUDENT_NOT_FOUND);
    }

    return student;
  }

  async update(id: string, updateStudentDto: UpdateStudentDto) {
    const student = await this.prisma.student.findUnique({
      where: { id },
    });

    if (!student) {
      throw new NotFoundException(ERROR_MESSAGES.STUDENT_NOT_FOUND);
    }

    if (updateStudentDto.classId) {
      const classExists = await this.prisma.class.findUnique({
        where: { id: updateStudentDto.classId },
      });

      if (!classExists) {
        throw new NotFoundException(ERROR_MESSAGES.CLASS_NOT_FOUND);
      }
    }

    const updatedStudent = await this.prisma.student.update({
      where: { id },
      data: updateStudentDto,
      include: {
        class: true,
      },
    });

    this.logger.log(`Student updated: ${id}`);

    return updatedStudent;
  }

  async remove(id: string) {
    const student = await this.prisma.student.findUnique({
      where: { id },
    });

    if (!student) {
      throw new NotFoundException(ERROR_MESSAGES.STUDENT_NOT_FOUND);
    }

    await this.prisma.$transaction([
      this.prisma.student.delete({ where: { id } }),
      this.prisma.user.delete({ where: { id: student.userId } }),
    ]);

    this.logger.log(`Student deleted: ${id}`);

    return { message: 'Student deleted successfully' };
  }

  private generateStudentEmail(name: string, age: number): string {
    const timestamp = Date.now();
    const sanitizedName = name.toLowerCase().replace(/\s+/g, '.');
    return `${sanitizedName}.${age}.${timestamp}@${APP_CONSTANTS.STUDENT_EMAIL_DOMAIN}`;
  }
}
