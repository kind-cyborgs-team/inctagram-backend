import { INestApplication } from '@nestjs/common';

import request from 'supertest';
import { App } from 'supertest/types';

import {
  getAccessToken,
  getCookieExpirationHeader,
  getRefreshCookie,
  getRefreshCookieHeader,
} from './helpers/auth-test.helper';
import {
  API_PREFIX,
  E2eTestContext,
  TestUser,
  createE2eTestContext,
  createTestUser,
  deleteTestUser,
  registerAndConfirmUser,
} from './helpers/e2e-test.helper';

describe('Auth flow (e2e)', () => {
  let context: E2eTestContext;
  let user: TestUser;

  let app: INestApplication<App>;

  beforeAll(async () => {
    const testContext = await createE2eTestContext();
    context = testContext;
    app = context.app;
  });

  beforeEach(() => {
    user = createTestUser();
  });

  afterAll(async () => {
    await context?.close();
  });

  it('should reject registration with invalid data', async () => {
    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/registration`)
      .send({
        userName: 'x',
        email: 'invalid-email',
        password: '123',
      })
      .expect(400);
  });

  it('should register a user and require email confirmation before login', async () => {
    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/registration`)
      .send({
        userName: user.userName,
        email: user.email,
        password: user.password,
        agreeToTerms: true,
      })
      .expect(204);

    expect(context.mailServiceMock.sendEmailConfirmation).toHaveBeenCalledTimes(
      1,
    );

    // До подтверждения email авторизация запрещена.
    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/login`)
      .send({
        email: user.email,
        password: user.password,
      })
      .expect(400);

    const confirmationCode = context.mailStore.confirmationCodes.get(
      user.email,
    );

    expect(confirmationCode).toEqual(expect.any(String));

    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/registration-confirmation`)
      .send({ confirmationCode })
      .expect(204);

    // Повторное использование кода подтверждения запрещено.
    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/registration-confirmation`)
      .send({ confirmationCode })
      .expect(400);

    await deleteTestUser(context, user);
  });

  it('should reject registration with an already registered email', async () => {
    await registerAndConfirmUser(context, user);

    const duplicateUser = createTestUser();

    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/registration`)
      .send({
        userName: duplicateUser.userName,
        email: user.email,
        password: duplicateUser.password,
        agreeToTerms: true,
      })
      .expect(400);

    await deleteTestUser(context, user);
  });

  it('should reject login with an invalid password', async () => {
    await registerAndConfirmUser(context, user);

    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/login`)
      .send({
        email: user.email,
        password: 'WrongPassword123!',
      })
      .expect(400);

    await deleteTestUser(context, user);
  });

  it('should reject login for a user that does not exist', async () => {
    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/login`)
      .send({
        email: `missing-${user.email}`,
        password: user.password,
      })
      .expect(400);
  });

  it('should authenticate a confirmed user and return an access token', async () => {
    await registerAndConfirmUser(context, user);

    const login = await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/login`)
      .send({
        email: user.email,
        password: user.password,
      })
      .expect(200);

    const accessToken = getAccessToken(login);
    const refreshCookieHeader = getRefreshCookieHeader(login);

    expect(accessToken).toEqual(expect.any(String));
    expect(refreshCookieHeader).toMatch(/HttpOnly/i);
    expect(refreshCookieHeader).toMatch(/SameSite=Strict/i);

    await request(app.getHttpServer())
      .get(`${API_PREFIX}/auth/me`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    await request(app.getHttpServer()).get(`${API_PREFIX}/auth/me`).expect(401);

    await deleteTestUser(context, user);
  });

  it('should reject refresh when the cookie is missing', async () => {
    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/refresh-tokens`)
      .expect(401);
  });

  it('should rotate refresh token and reject reuse of the previous token', async () => {
    await registerAndConfirmUser(context, user);

    const login = await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/login`)
      .send({
        email: user.email,
        password: user.password,
      })
      .expect(200);

    const initialRefreshCookie = getRefreshCookie(login);

    const refresh = await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/refresh-tokens`)
      .set('Cookie', initialRefreshCookie)
      .expect(200);

    const rotatedRefreshCookie = getRefreshCookie(refresh);

    expect(getAccessToken(refresh)).toEqual(expect.any(String));
    expect(rotatedRefreshCookie).not.toBe(initialRefreshCookie);

    // Повторное использование старого refresh token должно отозвать сессию.
    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/refresh-tokens`)
      .set('Cookie', initialRefreshCookie)
      .expect(401);

    // После обнаружения повторного использования отзывается и актуальный токен.
    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/refresh-tokens`)
      .set('Cookie', rotatedRefreshCookie)
      .expect(401);

    await deleteTestUser(context, user);
  });

  it('should logout and invalidate the refresh token', async () => {
    await registerAndConfirmUser(context, user);

    const login = await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/login`)
      .send({
        email: user.email,
        password: user.password,
      })
      .expect(200);

    const refreshCookie = getRefreshCookie(login);

    const logout = await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/logout`)
      .set('Cookie', refreshCookie)
      .expect(204);

    expect(getCookieExpirationHeader(logout)).toMatch(/Expires=/i);

    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/refresh-tokens`)
      .set('Cookie', refreshCookie)
      .expect(401);

    await deleteTestUser(context, user);
  });

  it('should reject logout without a refresh cookie', async () => {
    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/logout`)
      .expect(401);
  });

  it('should send password recovery email for an existing user', async () => {
    await registerAndConfirmUser(context, user);

    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/password-recovery`)
      .send({ email: user.email })
      .expect(204);

    expect(context.mailServiceMock.sendPasswordRecovery).toHaveBeenCalled();

    expect(context.mailStore.recoveryCodes.get(user.email)).toEqual(
      expect.any(String),
    );

    await deleteTestUser(context, user);
  });

  it('should reject password recovery with an invalid email', async () => {
    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/password-recovery`)
      .send({ email: 'invalid-email' })
      .expect(400);
  });

  it('should change password using a valid recovery code', async () => {
    await registerAndConfirmUser(context, user);

    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/password-recovery`)
      .send({ email: user.email })
      .expect(204);

    const recoveryCode = context.mailStore.recoveryCodes.get(user.email);

    expect(recoveryCode).toEqual(expect.any(String));

    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/check-recovery-code`)
      .send({ recoveryCode })
      .expect(200);

    const newPassword = 'NewTestPassword123!';

    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/new-password`)
      .send({
        newPassword,
        recoveryCode,
      })
      .expect(204);

    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/login`)
      .send({
        email: user.email,
        password: user.password,
      })
      .expect(400);

    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/login`)
      .send({
        email: user.email,
        password: newPassword,
      })
      .expect(200);

    // После смены пароля старый recovery code больше не должен работать.
    await request(app.getHttpServer())
      .post(`${API_PREFIX}/auth/new-password`)
      .send({
        newPassword: user.password,
        recoveryCode,
      })
      .expect(400);

    await deleteTestUser(context, user);
  });
});
