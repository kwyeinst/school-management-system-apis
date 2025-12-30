import { Test, TestingModule } from '@nestjs/testing';
import { StudentsService } from './students.service';
import { PrismaService } from '../prisma/prisma.service';
import { LoggerService } from '../common/logger/logger.service';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('StudentsService', () => {
  let service: StudentsService;
  let prisma: PrismaService;

  const mockPrismaService = {
    student: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
    class: {
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const mockLoggerService = {
    setContext: jest.fn(),
    log: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StudentsService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: LoggerService, useValue: mockLoggerService },
      ],
    }).compile();

    service = module.get<StudentsService>(StudentsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new student', async () => {
      const createStudentDto = {
        name: 'John Doe',
        age: 16,
        classId: 'class-id',
      };

      const mockClass = { id: 'class-id', name: 'Grade 10', section: 'A' };
      const mockStudent = {
        id: 'student-id',
        name: createStudentDto.name,
        age: createStudentDto.age,
        classId: createStudentDto.classId,
        class: mockClass,
      };

      mockPrismaService.class.findUnique.mockResolvedValue(mockClass);
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback(mockPrismaService);
      });
      mockPrismaService.user.create.mockResolvedValue({ id: 'user-id' });
      mockPrismaService.student.create.mockResolvedValue(mockStudent);

      const result = await service.create(createStudentDto);

      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('tempPassword');
      expect(result).toHaveProperty('studentMail');
      expect(result.name).toBe(createStudentDto.name);
    });

    it('should throw NotFoundException if class does not exist', async () => {
      const createStudentDto = {
        name: 'John Doe',
        age: 16,
        classId: 'non-existent-class',
      };

      mockPrismaService.class.findUnique.mockResolvedValue(null);

      await expect(service.create(createStudentDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findAll', () => {
    it('should return paginated students', async () => {
      const mockStudents = [
        { id: '1', name: 'Student 1', age: 16, class: null },
        { id: '2', name: 'Student 2', age: 17, class: null },
      ];

      mockPrismaService.$transaction.mockResolvedValue([mockStudents, 2]);

      const result = await service.findAll(1, 10);

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('pagination');
      expect(result.data).toEqual(mockStudents);
      expect(result.pagination.total).toBe(2);
    });
  });

  describe('findOne', () => {
    it('should return a student by id', async () => {
      const mockStudent = {
        id: 'student-id',
        name: 'John Doe',
        age: 16,
        class: null,
        user: { id: 'user-id', name: 'John Doe', email: 'john@example.com' },
      };

      mockPrismaService.student.findUnique.mockResolvedValue(mockStudent);

      const result = await service.findOne('student-id');

      expect(result).toEqual(mockStudent);
    });

    it('should throw NotFoundException if student not found', async () => {
      mockPrismaService.student.findUnique.mockResolvedValue(null);

      await expect(service.findOne('non-existent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a student', async () => {
      const updateDto = { name: 'Updated Name', age: 17 };
      const mockStudent = { id: 'student-id', name: 'Old Name', age: 16 };
      const mockUpdated = { ...mockStudent, ...updateDto, class: null };

      mockPrismaService.student.findUnique.mockResolvedValue(mockStudent);
      mockPrismaService.student.update.mockResolvedValue(mockUpdated);

      const result = await service.update('student-id', updateDto);

      expect(result.name).toBe(updateDto.name);
      expect(result.age).toBe(updateDto.age);
    });
  });

  describe('remove', () => {
    it('should delete a student', async () => {
      const mockStudent = { id: 'student-id', userId: 'user-id' };

      mockPrismaService.student.findUnique.mockResolvedValue(mockStudent);
      mockPrismaService.$transaction.mockResolvedValue([{}, {}]);

      const result = await service.remove('student-id');

      expect(result).toHaveProperty('message');
    });

    it('should throw NotFoundException if student not found', async () => {
      mockPrismaService.student.findUnique.mockResolvedValue(null);

      await expect(service.remove('non-existent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
