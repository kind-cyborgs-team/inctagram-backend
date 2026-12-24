export type SessionRecord = {
  id: string; // = deviceId
  userId: string;
  ip: string;
  browserName: string;
  browserVersion: string;
  deviceName: string;
  osName: string;
  osVersion: string;
  deviceType: string;
  refreshTokenHash: string;
  lastActive: Date;
  expiresAt: Date;
  createdAt: Date;
};

export type NewSessionData = Omit<SessionRecord, 'createdAt'>;

// Что меняется при обновлении токенов (устройство фиксируется при входе)
export type SessionRotation = Pick<
  SessionRecord,
  'refreshTokenHash' | 'ip' | 'lastActive' | 'expiresAt'
>;
