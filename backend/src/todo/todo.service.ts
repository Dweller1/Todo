import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Todo } from '../todo.entity';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';

@Injectable()
export class TodoService {
  constructor(
    @InjectRepository(Todo)
    private todoRepository: Repository<Todo>,
  ) {}

  async create(createTodoDto: CreateTodoDto): Promise<Todo> {
    try {
      const todo = this.todoRepository.create(createTodoDto);
      return await this.todoRepository.save(todo);
    } catch (error) {
      throw new Error(`Failed to create todo: ${error.message}`);
    }
  }

  async findAll(): Promise<Todo[]> {
    try {
      return await this.todoRepository.find({
        order: { createdAt: 'DESC' },
      });
    } catch (error) {
      throw new Error(`Failed to fetch todos: ${error.message}`);
    }
  }

  async findOne(id: number): Promise<Todo> {
    try {
      const todo = await this.todoRepository.findOne({ where: { id } });
      if (!todo) {
        throw new NotFoundException(`Todo with ID ${id} not found`);
      }
      return todo;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to fetch todo: ${error.message}`);
    }
  }

  async update(id: number, updateTodoDto: UpdateTodoDto): Promise<Todo> {
    try {
      const todo = await this.findOne(id);
      Object.assign(todo, updateTodoDto);
      return await this.todoRepository.save(todo);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to update todo: ${error.message}`);
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const todo = await this.findOne(id);
      await this.todoRepository.remove(todo);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to delete todo: ${error.message}`);
    }
  }
}

