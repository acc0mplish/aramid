import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterInventoryNodes,
  prependPortalTask,
  sortPortalTasks,
  resolveVmrcTargetId,
  approveOrRejectDurableTask,
  enqueueDurableTask,
  type DurableTaskItem,
  type InventoryNode,
  type PortalTask,
} from './portalState';

const SAMPLE_NODES: InventoryNode[] = [
  { id: 'proxmox', name: 'PROXMOX', type: 'root', parentId: null, status: 'running', providerFamily: 'proxmox' },
  { id: 'klic-dj-lta3', name: 'klic-dj-lta3', type: 'datacenter', parentId: 'proxmox', status: 'running', providerFamily: 'proxmox' },
  {
    id: 'gpu-a4000',
    name: 'gpu-a4000',
    type: 'vm',
    parentId: 'klic-dj-lta3',
    status: 'running',
    providerFamily: 'proxmox',
    tags: ['gpu'],
    linkedVmrcId: 'win10-x64',
  },
  {
    id: 'vcenter-root',
    name: 'vCenter 7.0.3',
    type: 'root',
    parentId: null,
    status: 'running',
    providerFamily: 'vcenter',
  },
];

test('filterInventoryNodes preserves ancestor chain and supports provider family filter', () => {
  const byTag = filterInventoryNodes(SAMPLE_NODES, '', 'gpu', 'all');
  assert.deepEqual(
    byTag.map((n) => n.id),
    ['proxmox', 'klic-dj-lta3', 'gpu-a4000']
  );

  const byProvider = filterInventoryNodes(SAMPLE_NODES, '', null, 'all', 'vcenter');
  assert.deepEqual(
    byProvider.map((n) => n.id),
    ['vcenter-root']
  );
});

test('prependPortalTask and sortPortalTasks maintain task ordering', () => {
  const base: PortalTask[] = [
    {
      id: 't1',
      startTime: '2026. 11. 19. 08:20:00',
      endTime: '2026. 11. 19. 08:20:02',
      host: 'devel-pve01',
      user: 'root@pam',
      description: '게스트 OS 종료',
      status: 'OK',
      cluster: 'dev-test',
    },
  ];
  const updated = prependPortalTask(base, {
    startTime: '2026. 11. 19. 08:30:00',
    endTime: '2026. 11. 19. 08:30:01',
    host: 'pve01',
    user: 'admin',
    description: '전원 켜기',
    status: 'OK',
    cluster: 'dev-klic-cloud',
  });
  assert.equal(updated.length, 2);
  assert.equal(sortPortalTasks(updated, 'asc')[0].id, 't1');
  assert.equal(sortPortalTasks(updated, 'desc')[0].host, 'pve01');
});

test('resolveVmrcTargetId maps portal VM nodes to linked VMRC target or safe default', () => {
  assert.equal(
    resolveVmrcTargetId(SAMPLE_NODES[2], ['win10-x64', 'ubuntu-2404']),
    'win10-x64'
  );
  assert.equal(
    resolveVmrcTargetId(SAMPLE_NODES[0], ['win10-x64', 'ubuntu-2404']),
    'win10-x64'
  );
});

test('durable task engine enforces idempotency, resource_busy, and approval transitions', () => {
  const initial: DurableTaskItem[] = [];
  const first = enqueueDurableTask(initial, {
    operation: 'pve.vm.snapshot.create',
    operationLabel: '스냅샷 생성',
    resourceName: 'gpu-a4000',
    resourceUrn: 'urn:pve:klic-dj-lta3:qemu:104',
    providerType: 'proxmox',
    riskLevel: 'high',
    approvalStatus: 'pending',
    status: 'awaiting_approval',
    idempotencyKey: 'idem-001',
    providerHandle: 'UPID:pve01:0001A2',
    requester: 'admin',
    createdAt: '2026. 11. 22. 13:16:00',
    initialEventMessage: '승인 대기 등록',
  });
  assert.equal(first.outcome, 'created');
  assert.equal(first.tasks.length, 1);

  // Duplicate idempotency key replays existing task
  const replay = enqueueDurableTask(first.tasks, {
    operation: 'pve.vm.snapshot.create',
    operationLabel: '스냅샷 생성',
    resourceName: 'gpu-a4000',
    resourceUrn: 'urn:pve:klic-dj-lta3:qemu:104',
    providerType: 'proxmox',
    riskLevel: 'high',
    approvalStatus: 'pending',
    status: 'awaiting_approval',
    idempotencyKey: 'idem-001',
    providerHandle: 'UPID:pve01:0001A2',
    requester: 'admin',
    createdAt: '2026. 11. 22. 13:16:05',
    initialEventMessage: '중복 호출',
  });
  assert.equal(replay.outcome, 'idempotency_replayed');
  assert.equal(replay.tasks.length, 1);

  // Different key on same active resource returns resource_busy
  const conflict = enqueueDurableTask(first.tasks, {
    operation: 'pve.vm.migrate',
    operationLabel: '라이브 마이그레이션',
    resourceName: 'gpu-a4000',
    resourceUrn: 'urn:pve:klic-dj-lta3:qemu:104',
    providerType: 'proxmox',
    riskLevel: 'high',
    approvalStatus: 'pending',
    status: 'awaiting_approval',
    idempotencyKey: 'idem-002',
    providerHandle: 'UPID:pve01:0001A3',
    requester: 'admin',
    createdAt: '2026. 11. 22. 13:16:10',
    initialEventMessage: '충돌 호출',
  });
  assert.equal(conflict.outcome, 'resource_busy');

  // Approving transitions awaiting_approval -> succeeded and appends event
  const approved = approveOrRejectDurableTask(
    first.tasks,
    first.task.uid,
    'approved',
    'ops-lead@pam',
    '2026. 11. 22. 13:17:00'
  );
  assert.equal(approved[0].status, 'succeeded');
  assert.equal(approved[0].approvalStatus, 'approved');
  assert.equal(approved[0].events.length, 2);
});
