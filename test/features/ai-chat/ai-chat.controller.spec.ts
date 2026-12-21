import { ServiceUnavailableException } from '@nestjs/common';
import { AiChatController } from 'src/features/ai-chat/ai-chat.controller';

describe('AiChatController (B2)', () => {
  const user = { id: '11111111-1111-4111-8111-111111111111', role: 'STUDENT' } as never;
  let rmq: { send: jest.Mock };
  let controller: AiChatController;

  beforeEach(() => {
    rmq = { send: jest.fn() };
    controller = new AiChatController(rmq as never);
  });

  it('answers 503 at once for chat, history and clear, without calling tutor-service', () => {
    expect(() => controller.chat({ message: 'hi' } as never, user)).toThrow(
      ServiceUnavailableException,
    );
    expect(() => controller.getHistory({ limit: 10 } as never, user)).toThrow(
      ServiceUnavailableException,
    );
    expect(() => controller.clearHistory(user)).toThrow(ServiceUnavailableException);
    expect(rmq.send).not.toHaveBeenCalled();
  });
});
