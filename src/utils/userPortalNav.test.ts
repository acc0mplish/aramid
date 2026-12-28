import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PORTAL_NAV_TREE,
  findGroupIdForSubId,
  getFirstVisibleSubId,
  getVisibleGroupsForMajor,
  getVisibleMajorsForRole,
  resolveNavBreadcrumb,
} from './userPortalNav';

test('PORTAL_NAV_TREE covers all 6 major categories and all 17 requested 신청 items plus new lifecycle items', () => {
  assert.deepEqual(
    PORTAL_NAV_TREE.map((m) => m.id),
    ['home', 'requests', 'resources', 'analytics', 'operations', 'admin']
  );

  const requestsMajor = PORTAL_NAV_TREE.find((m) => m.id === 'requests');
  assert.ok(requestsMajor);
  const allRequestLeaves = requestsMajor.groups.flatMap((g) => g.items.map((i) => i.ko));

  const required17 = [
    '임시 저장',
    '요청 제출',
    '가상 서버',
    '수동 작업',
    '자원 변경',
    '자원 삭제',
    '접속 권한 요청',
    '서비스 등록',
    '자원 배정',
    '서비스 중단·정리',
    '네트워크 접근 요청',
    '계정 접근 요청',
    '데이터 복원 요청',
    '장애 대응 요청',
    '일반 운영 요청',
    '카탈로그',
    '신청 안내',
  ];

  for (const label of required17) {
    assert.ok(allRequestLeaves.includes(label), `Missing required 신청 item: ${label}`);
  }
  assert.ok(allRequestLeaves.includes('부서 승인함'));
});

test('Role-based visibility filters 대분류 and 소분류 cleanly for user, approver, operator, and admin', () => {
  assert.deepEqual(
    getVisibleMajorsForRole('user').map((m) => m.id),
    ['home', 'requests', 'resources', 'analytics']
  );
  assert.deepEqual(
    getVisibleMajorsForRole('viewer').map((m) => m.id),
    ['home', 'requests', 'resources', 'analytics']
  );
  assert.deepEqual(
    getVisibleMajorsForRole('approver').map((m) => m.id),
    ['home', 'requests', 'resources', 'analytics', 'operations']
  );
  assert.deepEqual(
    getVisibleMajorsForRole('admin').map((m) => m.id),
    ['home', 'requests', 'resources', 'analytics', 'operations', 'admin']
  );

  const userReqLeaves = getVisibleGroupsForMajor('requests', {}, 'user').flatMap((g) =>
    g.items.map((i) => i.id)
  );
  assert.equal(userReqLeaves.includes('approvals'), false);

  const approverReqLeaves = getVisibleGroupsForMajor('requests', {}, 'approver').flatMap((g) =>
    g.items.map((i) => i.id)
  );
  assert.equal(approverReqLeaves.includes('approvals'), true);
});

test('findGroupIdForSubId, resolveNavBreadcrumb, and hidden menu filtering work deterministically', () => {
  assert.equal(findGroupIdForSubId('requests', 'req-vm_create', {}), 'req-infra');
  assert.equal(findGroupIdForSubId('requests', 'req-incident_response', {}), 'req-access');
  assert.equal(findGroupIdForSubId('resources', 'backups', {}), 'res-compute');
  assert.equal(findGroupIdForSubId('admin', 'mail-outbox', {}), 'adm-sys');

  const crumb = resolveNavBreadcrumb('requests', 'req-data_restore', 'ko');
  assert.deepEqual(crumb, {
    majorLabel: '신청',
    midLabel: '접근 · 보안 · 복원',
    leafLabel: '데이터 복원 요청',
  });

  const filtered = getVisibleGroupsForMajor('requests', { catalog: true });
  const guideGroup = filtered.find((g) => g.id === 'req-guide');
  assert.ok(guideGroup);
  assert.deepEqual(
    guideGroup.items.map((i) => i.id),
    ['guidance']
  );

  assert.equal(getFirstVisibleSubId('home', {}), 'overview');
  assert.equal(getFirstVisibleSubId('requests', {}), 'all');
});
