import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Task } from '../task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import {
  PaginatedTasksDto,
  PaginatedTasksResponseDto,
} from './dto/paginated-tasks.dto';

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
  ) {}

  async create(createTaskDto: CreateTaskDto): Promise<Task> {
    try {
      const task = this.taskRepository.create(createTaskDto);
      return await this.taskRepository.save(task);
    } catch (error) {
      throw new Error(`Failed to create task: ${error.message}`);
    }
  }

  async findAllPaginated(
    paginationDto: PaginatedTasksDto,
  ): Promise<PaginatedTasksResponseDto> {
    try {
      const { page = 1, limit = 5, search } = paginationDto;
      const skip = (page - 1) * limit;

      // Build query conditions
      const whereConditions: any = {};

      if (search && search.trim()) {
        whereConditions.title = Like(`%${search.trim()}%`);
      }

      const [data, total] = await this.taskRepository.findAndCount({
        where: whereConditions,
        skip,
        take: limit,
        order: { createdAt: 'DESC' },
      });

      const totalPages = Math.ceil(total / limit);

      return {
        data,
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error) {
      throw new Error(`Failed to fetch tasks: ${error.message}`);
    }
  }

  async findOne(id: number): Promise<Task> {
    try {
      const task = await this.taskRepository.findOne({ where: { id } });
      if (!task) {
        throw new NotFoundException(`Task with ID ${id} not found`);
      }
      return task;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to fetch task: ${error.message}`);
    }
  }

  async update(id: number, updateTaskDto: UpdateTaskDto): Promise<Task> {
    try {
      const task = await this.findOne(id);
      Object.assign(task, updateTaskDto);
      return await this.taskRepository.save(task);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to update task: ${error.message}`);
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const task = await this.findOne(id);
      await this.taskRepository.remove(task);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to delete task: ${error.message}`);
    }
  }
}
