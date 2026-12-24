import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiParam,
  ApiResponse as SwaggerResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { StatusCodes } from 'http-status-codes';
import { ZodValidationPipe } from '@packages/pipes';
import { CurrentUser, Roles } from '@packages/decorators';
import { RolesGuard } from '@packages/guards';
import {
  createExerciseSchema,
  getExerciseQuerySchema,
  gradeExerciseSchema,
  requestResubmitExerciseSchema,
  submitExerciseSchema,
  type CreateExerciseDto,
  type getExerciseDto,
  type GradeExerciseDto,
  type RequestResubmitExerciseDto,
  type SubmitExerciseDto,
} from '@packages/entities/exercise';
import type { JwtGuardUser } from '@packages/guards/jwt-auth.guard';
import { ERROR_MESSAGES } from 'src/data/constants';
import { RmqProducer } from '../rabbitmq/rmq.producer';

/**
 * Pins the caller's own side of a new exercise: a STUDENT creates only for themselves and never sets
 * the status (no self-marked GRADED); a TUTOR is always the tutor. The tutor and the student must
 * differ, otherwise a student could name themselves tutor and grade their own work.
 * Whether the tutor teaches that student is checked by tutor-service.
 */
export function scopeExerciseCreate(
  dto: CreateExerciseDto,
  user: Pick<JwtGuardUser, 'id' | 'role'>,
): CreateExerciseDto {
  let data: CreateExerciseDto = dto;
  if (user.role === 'STUDENT') {
    const { status: _status, ...rest } = dto;
    data = { ...rest, studentId: user.id };
  } else if (user.role === 'TUTOR') {
    data = { ...dto, tutorId: user.id };
  }
  if (data.tutorId === data.studentId) {
    throw new BadRequestException(ERROR_MESSAGES.EXERCISE_TUTOR_STUDENT_SAME);
  }
  return data;
}

/**
 * Gateway is a thin HTTP edge for `exercises`: validation/guards/Swagger stay, every handler
 * forwards to the `tutor-service` over RabbitMQ via `RmqProducer.send()`.
 */
@ApiTags('Exercises')
@ApiBearerAuth('access-token')
@Controller('exercises')
export class ExerciseController {
  constructor(private readonly rmqProducer: RmqProducer) {}

  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'TUTOR', 'STUDENT')
  @Post()
  @HttpCode(StatusCodes.CREATED)
  @ApiOperation({
    summary: 'Create exercise',
    description: 'Submit an exercise for a session/lesson',
  })
  @SwaggerResponse({ status: 201, description: 'Exercise submitted' })
  create(
    @Body(new ZodValidationPipe<CreateExerciseDto>(createExerciseSchema))
    _dto: CreateExerciseDto,
    @CurrentUser() _user: JwtGuardUser,
  ) {
    return this.rmqProducer.send('exercise.create', {
      userId: _user.id,
      role: _user.role,
      data: scopeExerciseCreate(_dto, _user),
    });
  }

  @Get()
  @HttpCode(StatusCodes.OK)
  @ApiOperation({
    summary: 'Get exercises',
    description: 'List exercises the current user owns (tutor) or submitted (student)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sessionId', required: false, type: String, format: 'uuid' })
  @ApiQuery({ name: 'studentId', required: false, type: String, format: 'uuid' })
  @ApiQuery({ name: 'classId', required: false, type: String, format: 'uuid' })
  @ApiQuery({ name: 'tutorId', required: false, type: String, format: 'uuid' })
  @SwaggerResponse({ status: StatusCodes.OK, description: 'Exercises fetched' })
  getAll(
    @Query(new ZodValidationPipe<getExerciseDto>(getExerciseQuerySchema))
    _query: getExerciseDto,
    @CurrentUser() _user: JwtGuardUser,
  ) {
    return this.rmqProducer.send('exercise.getAll', {
      userId: _user.id,
      role: _user.role,
      query: _query,
    });
  }

  @Get(':id')
  @HttpCode(StatusCodes.OK)
  @ApiOperation({ summary: 'Get exercise detail' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @SwaggerResponse({ status: StatusCodes.OK, description: 'Exercise fetched' })
  getById(@Param('id', ParseUUIDPipe) _id: string, @CurrentUser() _user: JwtGuardUser) {
    return this.rmqProducer.send('exercise.getById', {
      userId: _user.id,
      role: _user.role,
      id: _id,
    });
  }

  @Patch(':id/submit')
  @HttpCode(StatusCodes.OK)
  @ApiOperation({
    summary: 'Submit exercise',
    description: 'Re-submit the files of an existing (ungraded) exercise',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @SwaggerResponse({ status: StatusCodes.OK, description: 'Exercise re-submitted' })
  submit(
    @Param('id', ParseUUIDPipe) _id: string,
    @Body(new ZodValidationPipe<SubmitExerciseDto>(submitExerciseSchema))
    _dto: SubmitExerciseDto,
    @CurrentUser() _user: JwtGuardUser,
  ) {
    return this.rmqProducer.send('exercise.submit', {
      userId: _user.id,
      role: _user.role,
      id: _id,
      data: _dto,
    });
  }

  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'TUTOR')
  @Patch(':id/grade')
  @HttpCode(StatusCodes.OK)
  @ApiOperation({
    summary: 'Grade exercise',
    description: 'Grade an exercise submission (score 0-10 + comment)',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @SwaggerResponse({ status: StatusCodes.OK, description: 'Exercise graded' })
  grade(
    @Param('id', ParseUUIDPipe) _id: string,
    @Body(new ZodValidationPipe<GradeExerciseDto>(gradeExerciseSchema))
    _dto: GradeExerciseDto,
    @CurrentUser() _user: JwtGuardUser,
  ) {
    return this.rmqProducer.send('exercise.grade', {
      userId: _user.id,
      role: _user.role,
      id: _id,
      data: _dto,
    });
  }

  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'TUTOR')
  @Patch(':id/start-grading')
  @HttpCode(StatusCodes.OK)
  @ApiOperation({
    summary: 'Start grading a submission',
    description: 'SUBMITTED -> GRADING; the student may then delete their submitted files',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @SwaggerResponse({ status: StatusCodes.OK, description: 'Grading started' })
  startGrading(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: JwtGuardUser) {
    return this.rmqProducer.send('exercise.startGrading', {
      userId: user.id,
      role: user.role,
      id,
    });
  }

  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'TUTOR')
  @Patch(':id/request-resubmit')
  @HttpCode(StatusCodes.OK)
  @ApiOperation({
    summary: 'Request exercise re-submission',
    description: 'Set a submitted exercise to RESUBMIT (optional comment for the student)',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @SwaggerResponse({ status: StatusCodes.OK, description: 'Re-submission requested' })
  requestResubmit(
    @Param('id', ParseUUIDPipe) _id: string,
    @Body(new ZodValidationPipe<RequestResubmitExerciseDto>(requestResubmitExerciseSchema))
    _dto: RequestResubmitExerciseDto,
    @CurrentUser() _user: JwtGuardUser,
  ) {
    return this.rmqProducer.send('exercise.requestResubmit', {
      userId: _user.id,
      role: _user.role,
      id: _id,
      data: _dto,
    });
  }
}
