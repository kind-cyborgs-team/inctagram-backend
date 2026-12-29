import request from 'supertest';

import { parseSessionsView } from './helpers/auth-test.helper';
import {
  API_PREFIX,
  E2eTestContext,
  TestUser,
  createE2eTestContext,
  createTestUser,
  deleteTestUser,
  loginUser,
  registerAndConfirmUser,
} from './helpers/e2e-test.helper';

describe('Sessions flow (e2e)', () => {
  let context: E2eTestContext;
  let user: TestUser;

  let currentRefreshCookie: string;
  let otherRefreshCookie: string;

  beforeAll(async () => {
    context = await createE2eTestContext();
  });

  beforeEach(async () => {
    user = createTestUser();

    await registerAndConfirmUser(context, user);

    const currentSession = await loginUser(context, user, 'E2E Current Device');

    const otherSession = await loginUser(context, user, 'E2E Other Device');

    currentRefreshCookie = currentSession.refreshCookie;
    otherRefreshCookie = otherSession.refreshCookie;
  });

  afterEach(async () => {
    if (user) {
      await deleteTestUser(context, user);
    }
  });

  afterAll(async () => {
    await context?.close();
  });

  it('should return current and other active sessions', async () => {
    const response = await request(context.app.getHttpServer())
      .get(`${API_PREFIX}/sessions`)
      .set('Cookie', currentRefreshCookie)
      .expect(200);

    const sessions = parseSessionsView(response.body);

    expect(sessions.others).toHaveLength(1);

    expect(sessions.current.deviceId).not.toBe(sessions.others[0].deviceId);

    expect(sessions.current.deviceId).toEqual(expect.any(String));
    expect(sessions.current.ip).toEqual(expect.any(String));
    expect(sessions.current.lastActive).toEqual(expect.any(String));
  });

  it('should reject getting sessions without a refresh cookie', async () => {
    await request(context.app.getHttpServer())
      .get(`${API_PREFIX}/sessions`)
      .expect(401);
  });

  it('should reject getting sessions with an invalid refresh token', async () => {
    await request(context.app.getHttpServer())
      .get(`${API_PREFIX}/sessions`)
      .set('Cookie', 'refreshToken=invalid-token')
      .expect(401);
  });

  it('should terminate all other sessions and keep the current one', async () => {
    const beforeResponse = await request(context.app.getHttpServer())
      .get(`${API_PREFIX}/sessions`)
      .set('Cookie', currentRefreshCookie)
      .expect(200);

    const before = parseSessionsView(beforeResponse.body);

    expect(before.others).toHaveLength(1);

    await request(context.app.getHttpServer())
      .delete(`${API_PREFIX}/sessions/terminate-all`)
      .set('Cookie', currentRefreshCookie)
      .expect(204);

    const afterResponse = await request(context.app.getHttpServer())
      .get(`${API_PREFIX}/sessions`)
      .set('Cookie', currentRefreshCookie)
      .expect(200);

    const after = parseSessionsView(afterResponse.body);

    expect(after.others).toHaveLength(0);

    await request(context.app.getHttpServer())
      .post(`${API_PREFIX}/auth/refresh-tokens`)
      .set('Cookie', otherRefreshCookie)
      .expect(401);

    await request(context.app.getHttpServer())
      .post(`${API_PREFIX}/auth/refresh-tokens`)
      .set('Cookie', currentRefreshCookie)
      .expect(200);
  });

  it('should terminate a selected session', async () => {
    const sessionsResponse = await request(context.app.getHttpServer())
      .get(`${API_PREFIX}/sessions`)
      .set('Cookie', currentRefreshCookie)
      .expect(200);

    const sessions = parseSessionsView(sessionsResponse.body);
    const otherDevice = sessions.others[0];

    expect(otherDevice).toBeDefined();

    await request(context.app.getHttpServer())
      .delete(`${API_PREFIX}/sessions/${otherDevice.deviceId}`)
      .set('Cookie', currentRefreshCookie)
      .expect(204);

    const afterResponse = await request(context.app.getHttpServer())
      .get(`${API_PREFIX}/sessions`)
      .set('Cookie', currentRefreshCookie)
      .expect(200);

    const after = parseSessionsView(afterResponse.body);

    expect(after.others).toHaveLength(0);

    await request(context.app.getHttpServer())
      .post(`${API_PREFIX}/auth/refresh-tokens`)
      .set('Cookie', otherRefreshCookie)
      .expect(401);
  });

  it('should reject termination of a non-existent session', async () => {
    const nonExistentDeviceId = '00000000-0000-4000-8000-000000000000';

    await request(context.app.getHttpServer())
      .delete(`${API_PREFIX}/sessions/${nonExistentDeviceId}`)
      .set('Cookie', currentRefreshCookie)
      .expect(404);
  });

  it('should reject termination without a refresh cookie', async () => {
    const sessionsResponse = await request(context.app.getHttpServer())
      .get(`${API_PREFIX}/sessions`)
      .set('Cookie', currentRefreshCookie)
      .expect(200);

    const sessions = parseSessionsView(sessionsResponse.body);
    const otherDevice = sessions.others[0];

    expect(otherDevice).toBeDefined();

    await request(context.app.getHttpServer())
      .delete(`${API_PREFIX}/sessions/${otherDevice.deviceId}`)
      .expect(401);
  });

  it('should reject a malformed device id', async () => {
    await request(context.app.getHttpServer())
      .delete(`${API_PREFIX}/sessions/not-a-uuid`)
      .set('Cookie', currentRefreshCookie)
      .expect(400);
  });
});
