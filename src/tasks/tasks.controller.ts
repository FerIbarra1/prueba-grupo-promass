import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { ValidRoles } from 'src/auth/interfaces';
import { User, Task } from 'generated/prisma/client';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery, ApiBody, ApiParam } from '@nestjs/swagger';
import { CreateTaskDto, UpdateTaskDto } from './dto';

@ApiTags('tasks')
@ApiBearerAuth()
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) { }

  @Post()
  @Auth(ValidRoles.user, ValidRoles.admin)
  @ApiOperation({ summary: 'Create a new task' })
  @ApiBody({ type: CreateTaskDto })
  @ApiResponse({ status: 201, description: 'Task created successfully' })
  create(@GetUser() user: User, @Body() createTaskDto: CreateTaskDto) {
    return this.tasksService.create(user, createTaskDto);
  }

  @Get()
  @Auth(ValidRoles.user, ValidRoles.admin)
  @ApiOperation({ summary: 'Get all tasks of the authenticated user' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'title', required: false, type: String })
  @ApiQuery({ name: 'isCompleted', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Tasks fetched successfully' })
  findAll(
    @GetUser() user: User,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('title') title?: string,
    @Query('isCompleted') isCompleted?: string,
  ) {
    return this.tasksService.findAll(
      user,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 10,
      title,
      isCompleted !== undefined ? isCompleted === 'true' : undefined,
    );
  }

  @Get(':id')
  @Auth(ValidRoles.user, ValidRoles.admin)
  @ApiOperation({ summary: 'Get a task by ID' })
  @ApiParam({ name: 'id', type: String })
  @ApiResponse({ status: 200, description: 'Task found' })
  findOne(@GetUser() user: User, @Param('id') id: string) {
    return this.tasksService.findOne(user, id);
  }

  @Patch(':id')
  @Auth(ValidRoles.user, ValidRoles.admin)
  @ApiOperation({ summary: 'Update a task by ID' })
  @ApiParam({ name: 'id', type: String })
  @ApiBody({ type: UpdateTaskDto })
  @ApiResponse({ status: 200, description: 'Task updated successfully' })
  update(
    @GetUser() user: User,
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ) {
    return this.tasksService.update(user, id, updateTaskDto);
  }

  @Delete(':id')
  @Auth(ValidRoles.user, ValidRoles.admin)
  @ApiOperation({ summary: 'Delete a task by ID' })
  @ApiParam({ name: 'id', type: String })
  @ApiResponse({ status: 200, description: 'Task deleted successfully' })
  remove(@GetUser() user: User, @Param('id') id: string) {
    return this.tasksService.remove(user, id);
  }
}
