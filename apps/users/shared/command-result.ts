/**
 * TCP-команды без полезного результата должны возвращать непустой ответ.
 *
 * Gateway использует firstValueFrom(), который выбрасывает EmptyError,
 * если микросервис завершает Observable без значения.
 */
export type CommandResult = {
  success: true;
};

export const COMMAND_SUCCESS: CommandResult = {
  success: true,
};
