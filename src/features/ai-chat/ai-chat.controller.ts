import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Post,
  Query,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiQuery,
  ApiResponse as SwaggerResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { StatusCodes } from 'http-status-codes';
import { ZodValidationPipe } from '@packages/pipes';
import { CurrentUser } from '@packages/decorators';
import { Throttle } from '@nestjs/throttler';
import {
  chatSchema,
  getHistoryQuerySchema,
  type ChatDto,
  type GetHistoryQueryDto,
} from '@packages/entities/ai-chat';
import type { JwtGuardUser } from '@packages/guards/jwt-auth.guard';
import { RmqProducer } from '../rabbitmq/rmq.producer';

/**
 * B2: the tutor-service AI handlers (`ai.chat`, `ai.history`, `ai.clearHistory`) are commented out
 * there (paid Claude Agent SDK calls, pending a rate limit and a role check). Until they are back,
 * the routes answer 503 at once instead of waiting for an RPC timeout. Restore the forwarding calls
 * below when the handlers are re-enabled.
 */
const AI_CHAT_DISABLED = 'AI assistant is temporarily unavailable';
const aiChatDisabled = (): never => {
  throw new ServiceUnavailableException(AI_CHAT_DISABLED);
};

/**
 * Gateway is a thin HTTP edge for the AI assistant (`ai-chat`): validation/guards/Swagger stay,
 * every handler forwards to the owning service over RabbitMQ via `RmqProducer.send()`.
 */
@ApiTags('AI Chat')
@ApiBearerAuth('access-token')
@Controller('ai-chat')
export class AiChatController {
  constructor(private readonly rmqProducer: RmqProducer) {}

  @Throttle({ medium: { limit: 10, ttl: 60000 } }) // every call is a paid LLM session: cap per client
  @Post('chat')
  @HttpCode(StatusCodes.OK)
  @ApiOperation({
    summary: 'Chat with AI assistant',
    description: 'Send a message and get a reply (history is kept in memory per user)',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['message'],
      properties: { message: { type: 'string', minLength: 1, maxLength: 4000 } },
    },
  })
  @SwaggerResponse({ status: 200, description: 'AI reply fetched' })
  chat(
    @Body(new ZodValidationPipe<ChatDto>(chatSchema)) dto: ChatDto,
    @CurrentUser() user: JwtGuardUser,
  ) {
    void dto;
    void user;
    return aiChatDisabled();
    // return this.rmqProducer.send('ai.chat', { userId: user.id, role: user.role, data: dto });
  }

  @Get('history')
  @HttpCode(StatusCodes.OK)
  @ApiOperation({ summary: 'Get AI chat history' })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 50 })
  @SwaggerResponse({ status: 200, description: 'Chat history fetched' })
  getHistory(
    @Query(new ZodValidationPipe<GetHistoryQueryDto>(getHistoryQuerySchema))
    query: GetHistoryQueryDto,
    @CurrentUser() user: JwtGuardUser,
  ) {
    void query;
    void user;
    return aiChatDisabled();
    // return this.rmqProducer.send('ai.history', { userId: user.id, role: user.role, query });
  }

  @Delete('history')
  @HttpCode(StatusCodes.OK)
  @ApiOperation({ summary: 'Clear AI chat history' })
  @SwaggerResponse({ status: 200, description: 'Chat history cleared' })
  clearHistory(@CurrentUser() user: JwtGuardUser) {
    void user;
    return aiChatDisabled();
    // return this.rmqProducer.send('ai.clearHistory', { userId: user.id, role: user.role });
  }
}
