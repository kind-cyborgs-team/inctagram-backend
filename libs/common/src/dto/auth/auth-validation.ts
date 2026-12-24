import { Transform } from 'class-transformer';

export const USER_NAME_REGEX = /^[0-9A-Za-z_-]+$/;
export const PASSWORD_REGEX =
  /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])[0-9A-Za-z!"#$%&'()*+,\-./:;<=>?@[\\\]^_{|}~]+$/;

export const AUTH_MESSAGES = {
  userNameMin: 'Минимум 6 символов',
  userNameMax: 'Максимум 30 символов',
  userNameChars:
    'Имя пользователя может содержать только символы: 0-9, A-Z, a-z, _, -',
  passwordMin: 'Минимум 6 символов',
  passwordMax: 'Максимум 20 символов',
  passwordFormat:
    'Пароль должен содержать символы: 0-9, a-z, A-Z, ! " # $ % & \' ( ) * + , - . / : ; < = > ? @ [ \\ ] ^ _ { | } ~',
  email: 'Email должен быть формата example@example.com',
} as const;

export const TrimLowerCase = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  );
