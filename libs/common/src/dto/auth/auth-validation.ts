import { Transform } from 'class-transformer';

export const USER_NAME_REGEX = /^[0-9A-Za-z_-]+$/;
export const PASSWORD_REGEX =
  /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])[0-9A-Za-z!"#$%&'()*+,\-./:;<=>?@[\\\]^_{|}~]+$/;

export const AUTH_MESSAGES = {
  userNameMin: 'Minimum number of characters 6',
  userNameMax: 'Maximum number of characters 30',
  userNameChars: 'Username may contain 0-9, A-Z, a-z, _, -',
  passwordMin: 'Minimum number of characters 6',
  passwordMax: 'Maximum number of characters 20',
  passwordFormat:
    'Password must contain 0-9, a-z, A-Z, ! " # $ % & \' ( ) * + , - . / : ; < = > ? @ [ \\ ] ^ _ { | } ~',
  email: 'The email must match the format example@example.com',
  agreeToTerms: 'You must agree to the Terms of Service and Privacy Policy',
} as const;

export const TrimLowerCase = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  );
