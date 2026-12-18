// Адрес прослушивания: процесс принимает соединения на всех интерфейсах.
// Для клиента это не адрес сервиса: соединение уходит на его собственную машину.
export const TCP_LISTEN_HOST = '0.0.0.0';

const LISTEN_ONLY_HOSTS = new Set(['0.0.0.0', '::', '::0', '[::]', '[::0]']);

export function isListenOnlyHost(host: string): boolean {
  return LISTEN_ONLY_HOSTS.has(host.trim().toLowerCase());
}

export function resolveTcpClientHost(
  host: string | undefined,
  variableName: string,
): string {
  const normalized = host?.trim();

  if (!normalized) {
    return '127.0.0.1';
  }

  if (isListenOnlyHost(normalized)) {
    throw new Error(
      `${variableName}="${normalized}" tells a server to listen on all interfaces. A client that uses it connects to its own machine, not to another service. Use 127.0.0.1 when the microservice runs on this machine, or the service hostname or IP otherwise.`,
    );
  }

  return normalized;
}
