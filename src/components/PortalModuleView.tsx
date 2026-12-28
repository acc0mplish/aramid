import React, { useState } from 'react';
import {
  MonitorPlay,
  HardDrive,
  ArchiveRestore,
  Copy,
  Activity,
  CheckCircle2,
  FileBarChart2,
  FileText,
  Boxes,
  ShieldCheck,
  ArrowLeftRight,
  Cloud,
  Settings,
  Home,
  Play,
  ArrowRight,
  Check,
  AlertTriangle,
  Search,
  RefreshCw,
  Route,
  Network,
  BellRing,
} from 'lucide-react';
import type { PortalNavId, PortalTask } from '../utils/portalState';
import type { PortalPeerState } from '../utils/userPortalState';
import {
  AdminAlertsSilencePanel,
  AdminNetworkIpamPanel,
  AdminPortalControlPanel,
  AdminSecurityCredentialsPanel,
  AdminSettingsGovernancePanel,
} from './AdminOpsSubModules';

interface PortalModuleViewProps {
  activeNav: Exclude<PortalNavId, 'inventory' | 'vmrc' | 'providers' | 'tasks'>;
  onSelectNav: (nav: PortalNavId) => void;
  onOpenVmrc: (vmId?: string) => void;
  onRecordTask: (entry: Omit<PortalTask, 'id'>) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  peerState?: PortalPeerState;
  onIssuePairingCode?: () => void;
  onUpdatePeerState?: React.Dispatch<React.SetStateAction<PortalPeerState>>;
}

interface ModuleMeta {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  primaryActionLabel: string;
  primaryTaskDesc: string;
  kpis: { label: string; value: string; note: string; tone?: 'ok' | 'warn' }[];
  rows: { col1: string; col2: string; col3: string; col4: string; status: string; vmId?: string }[];
  headers: [string, string, string, string, string];
}

const MODULE_SPECS: Record<
  Exclude<PortalNavId, 'inventory' | 'vmrc' | 'providers' | 'tasks'>,
  ModuleMeta
> = {
  home: {
    title: '멀티 인프라 제어 플레인 홈',
    subtitle: 'Proxmox · vCenter · CloudStack · Kubernetes/K3s · Aliyun · Tencent 통합 운영 현황 (V2 r2.8)',
    icon: Home,
    primaryActionLabel: '전체 프로바이더 헬스 체크',
    primaryTaskDesc: '멀티 인프라 7개 프로바이더 연결 및 관측 세대 헬스 체크 실행',
    kpis: [
      { label: '연동 프로바이더', value: '7 / 8 활성', note: 'PVE·vCenter·CS·K8s·K3s·Aliyun·Tencent (OpenStack M3)', tone: 'ok' },
      { label: '정규화 관리 리소스', value: '305건', note: 'Canonical URN 기반 세대 동기화 완료', tone: 'ok' },
      { label: '승인 대기 태스크', value: '2건', note: 'Durable Task Engine · OpsJob 승인 큐', tone: 'warn' },
      { label: '보안 컴플라이언스', value: '100%', note: 'v2 SecretRef 14/14 · 433개 민감 라우트 가드', tone: 'ok' },
    ],
    headers: ['프로바이더 / 리소스', '플랫폼 버전', '경로 (RouteUID)', '구현 범위', '상태'],
    rows: [
      { col1: 'PROXMOX · klic-dj-lta3', col2: 'Proxmox VE 9.2.27', col3: 'route-corp-dmz-01', col4: 'UPID · storage.backup · noVNC', status: '정상', vmId: 'win10-x64' },
      { col1: 'VMware vCenter · 192.168.1.5', col2: 'vSphere 7.0.3', col3: 'route-corp-mgmt-02', col4: '스냅샷·클론·마이그레이션 · VMRC', status: '정상', vmId: 'vc-dev-win10' },
      { col1: 'Apache CloudStack · kr-zone-01', col2: 'CloudStack 4.22.1.0', col3: 'route-corp-cloud-03', col4: '보안그룹 · createConsoleEndpoint', status: '정상', vmId: 'ubuntu-2404' },
      { col1: 'Kubernetes & K3s Edge', col2: 'v1.31.2 / k3s1', col3: 'route-direct-api', col4: 'Slice A 워크로드 재시작 · 터미널', status: '정상', vmId: 'vc-gh-workers' },
      { col1: 'Aliyun & Tencent Cloud', col2: 'ECS / CVM OpenAPI', col3: 'route-direct-egress', col4: 'Slice B 읽기 전용 · FinOps 통합 SecretRef', status: '정상', vmId: 'vc-website' },
    ],
  },
  ceph: {
    title: 'Ceph 분산 스토리지',
    subtitle: 'klic-dj-lta3 클러스터 OSD, 풀(Pool) 복제본 및 IOPS 상태 모니터링',
    icon: HardDrive,
    primaryActionLabel: 'Ceph 스크럽(Scrub) 실행',
    primaryTaskDesc: 'Ceph 풀 데이터 무결성 스크럽 실행',
    kpis: [
      { label: '클러스터 상태', value: 'HEALTH_OK', note: 'MON 3 · MGR 2 정상', tone: 'ok' },
      { label: '가용 용량', value: '5.71 TB', note: '총 6.11 TB 중 93.66% 가용', tone: 'ok' },
      { label: 'OSD 온라인', value: '24 / 24', note: 'NVMe 전수 활성', tone: 'ok' },
      { label: '평균 읽기/쓰기 지연', value: '0.42 ms', note: '복제 계수 3x', tone: 'ok' },
    ],
    headers: ['풀 이름', '복제 정책', '사용량', 'PG 상태', '상태'],
    rows: [
      { col1: 'ceph-vm-nvme', col2: '3x Replicated', col3: '284.4 GB / 4.2 TB', col4: '128 active+clean', status: '정상' },
      { col1: 'ceph-k8s-rbd', col2: '3x Replicated', col3: '91.2 GB / 1.5 TB', col4: '64 active+clean', status: '정상' },
      { col1: 'cephfs-shared', col2: '2x Replicated', col3: '21.3 GB / 410 GB', col4: '32 active+clean', status: '정상' },
    ],
  },
  backup: {
    title: '백업 (storage.backup · vzdump)',
    subtitle: 'Proxmox Backup(vzdump) 및 멀티 플랫폼 스냅샷 복구 지점 관리',
    icon: ArchiveRestore,
    primaryActionLabel: 'vzdump 증분 백업 실행',
    primaryTaskDesc: 'storage.backup (pbs-vzdump-lta3) 전체 VM 증분 백업 실행',
    kpis: [
      { label: '최근 24시간 성공률', value: '100%', note: '23 / 23 UPID 완료', tone: 'ok' },
      { label: '중복 제거율', value: '6.8x', note: 'storage.backup · pbs-vzdump-lta3', tone: 'ok' },
      { label: '다음 정기 백업', value: '02:00 KST', note: '매일 야간 자동 실행', tone: 'ok' },
      { label: '보존 스냅샷 수', value: '184개', note: '최근 30일 정책 적용', tone: 'ok' },
    ],
    headers: ['백업 정책', '대상 리소스/저장소', '방식', '최근 실행', '상태'],
    rows: [
      { col1: 'daily-prod-vzdump', col2: 'pbs-vzdump-lta3 (PVE)', col3: 'vzdump snapshot', col4: '2026. 11. 22. 02:14', status: '성공' },
      { col1: 'gpu-workstation-snap', col2: 'gpu-a4000 (qemu:104)', col3: 'Live Snapshot', col4: '2026. 11. 21. 03:00', status: '성공', vmId: 'win10-x64' },
      { col1: 'vc-prod-snapshot', col2: 'Development Win10 (vCenter)', col3: 'vSphere Snapshot', col4: '2026. 11. 22. 04:00', status: '성공', vmId: 'vc-dev-win10' },
      { col1: 'cs-zone1-vol-snap', col2: 'cs-web-prod-01 (CloudStack)', col3: 'CloudStack Async', col4: '2026. 11. 22. 05:00', status: '성공', vmId: 'ubuntu-2404' },
    ],
  },
  templates: {
    title: '가상머신 템플릿',
    subtitle: 'Cloud-Init 및 멀티 프로바이더 골든 이미지 카탈로그',
    icon: Copy,
    primaryActionLabel: '템플릿에서 VM 배포',
    primaryTaskDesc: '골든 템플릿 기반 새 가상머신 복제 배포',
    kpis: [
      { label: '등록 템플릿', value: '6종', note: 'PVE 3 · vCenter 2 · CloudStack 1', tone: 'ok' },
      { label: 'Cloud-Init 지원', value: '100%', note: 'SSH 키·네트워크 자동 주입', tone: 'ok' },
      { label: '이번 주 배포 건수', value: '12건', note: '평균 배포 시간 19초', tone: 'ok' },
      { label: '이미지 무결성', value: '검증 완료', note: 'SHA-256 체크섬 일치', tone: 'ok' },
    ],
    headers: ['템플릿 이름', '대상 프로바이더', '기본 스펙', '저장소', '상태'],
    rows: [
      { col1: 'tpl-ubuntu-24.04-lts', col2: 'Proxmox VE 9.2', col3: '4 vCPU · 8 GB · 40 GB', col4: 'ceph-vm-nvme', status: '배포 가능', vmId: 'ubuntu-2404' },
      { col1: 'tpl-win10-x64-vmrc', col2: 'VMware vCenter 7.0', col3: '8 vCPU · 12 GB · 256 GB', col4: 'vsan-prod-01', status: '배포 가능', vmId: 'vc-dev-win10' },
      { col1: 'tpl-rocky9-cs422', col2: 'Apache CloudStack 4.22', col3: '4 vCPU · 16 GB · 120 GB', col4: 'cs-primary-01', status: '배포 가능', vmId: 'ubuntu-2404' },
      { col1: 'tpl-k8s-node-1.31', col2: 'Proxmox / K8s', col3: '8 vCPU · 32 GB · 120 GB', col4: 'ceph-k8s-rbd', status: '배포 가능', vmId: 'vc-gh-workers' },
    ],
  },
  routes: {
    title: 'AccessRoute 네트워크 경로',
    subtitle: 'ProviderConnection.RouteUID → access_route 단일 경로 해석 (r2.8 step0026 레거시 GatewayID 제거 완료)',
    icon: Route,
    primaryActionLabel: '전체 RouteUID 도달성 점검',
    primaryTaskDesc: 'AccessRoute 5개 네트워크 존 도달성 및 TLS 검증 실행',
    kpis: [
      { label: '활성 AccessRoute', value: '5개', note: 'Direct · Bastion · Proxy · SSH Hop', tone: 'ok' },
      { label: '레거시 GatewayID FK', value: '0건 (폐기됨)', note: 'step0026 마이그레이션 완료', tone: 'ok' },
      { label: '평균 경로 지연', value: '4.8 ms', note: '내부망 존 P95 기준', tone: 'ok' },
      { label: 'TLS 검증 정책', value: 'Strict (mTLS)', note: '허용 목록 외 사설 대역 차단', tone: 'ok' },
    ],
    headers: ['RouteUID', '네트워크 존 (network_zone)', '전송 방식', '연결 프로바이더', '상태'],
    rows: [
      { col1: 'route-corp-dmz-01', col2: 'zone-internal-lta3', col3: 'Direct HTTPS (mTLS)', col4: 'PROXMOX · klic-dj-lta3', status: '정상' },
      { col1: 'route-corp-mgmt-02', col2: 'zone-vmware-mgmt', col3: 'HTTP Connect Proxy', col4: 'VMware vCenter · 192.168.1.5', status: '정상' },
      { col1: 'route-corp-cloud-03', col2: 'zone-cloudstack-kr', col3: 'Bastion Gateway', col4: 'Apache CloudStack · kr-zone-01', status: '정상' },
      { col1: 'route-ssh-hop-edge', col2: 'zone-edge-branch', col3: 'SSH Jump Tunnel', col4: 'K3s Edge · branch-edge-01', status: '정상' },
      { col1: 'route-direct-egress', col2: 'zone-public-egress', col3: 'NAT Egress Allowlist', col4: 'Aliyun · Tencent Cloud', status: '정상' },
    ],
  },
  network: {
    title: '네트워크 · IPAM & 방화벽 규칙',
    subtitle: 'VLAN · 서브넷 IP 할당 현황, IP 충돌 점검 및 만료 임박 임시 방화벽·보안그룹 규칙 회수',
    icon: Network,
    primaryActionLabel: 'IPAM · 보안그룹 동기화',
    primaryTaskDesc: '멀티 프로바이더 VLAN/IPAM 및 network.security_group 동기화',
    kpis: [
      { label: '관리 VLAN / 서브넷', value: '8개', note: 'DMZ · Internal · VMware · CloudStack', tone: 'ok' },
      { label: 'IPv4 풀 사용률', value: '64.2%', note: '할당 329 / 가용 512 IP', tone: 'ok' },
      { label: '만료 임박 임시 규칙', value: '2건', note: '7일 내 자동 회수 대상', tone: 'warn' },
      { label: 'IP 충돌 감지', value: '0건', note: 'ARP/DHCP 스캔 정상', tone: 'ok' },
    ],
    headers: ['VLAN / 서브넷', '네트워크 존', 'IP 사용률', '연결 워크로드', '상태'],
    rows: [
      { col1: 'VLAN-102 · 10.10.20.0/24', col2: 'zone-internal-lta3', col3: '148 / 254 (58%)', col4: 'Proxmox 내부 앱 VM', status: '정상' },
      { col1: 'VLAN-205 · 192.168.1.0/24', col2: 'zone-vmware-mgmt', col3: '92 / 254 (36%)', col4: 'vCenter 관리 · ESXi', status: '정상' },
      { col1: 'VLAN-310 · 10.30.10.0/24', col2: 'zone-cloudstack-kr', col3: '204 / 254 (80%)', col4: 'CloudStack 서비스 존', status: '주의' },
      { col1: 'VLAN-400 · 10.40.0.0/22', col2: 'zone-k8s-core', col3: '412 / 1022 (40%)', col4: 'K8s Pod / Service CIDR', status: '정상' },
    ],
  },
  observability: {
    title: 'Observability & V2 메트릭',
    subtitle: 'infra_inventory_sync_total · infra_task_queue_depth · infra_console_sessions_active (§18.2 Prometheus)',
    icon: Activity,
    primaryActionLabel: 'Prometheus 메트릭 스냅샷',
    primaryTaskDesc: 'Observability V2 메트릭 및 관측 세대 리포트 수집',
    kpis: [
      { label: 'infra_inventory_sync', value: '99.94%', note: '최근 24시간 무오류 동기화', tone: 'ok' },
      { label: 'infra_task_queue_depth', value: '2', note: '승인 대기 2 · 실행 중 0', tone: 'ok' },
      { label: 'infra_console_sessions', value: '3 활성', note: 'noVNC 1 · VMRC 1 · CloudStack 1', tone: 'ok' },
      { label: '경고 알림', value: '2건', note: 'devel-private-pve02/03 메모리', tone: 'warn' },
    ],
    headers: ['메트릭 / 대상 노드', '관측 지표', '최근 값', '레이블 / 세대', '상태'],
    rows: [
      { col1: 'infra_inventory_sync_duration_seconds', col2: 'P95 동기화 소요', col3: '1.84s', col4: 'provider=proxmox,vcenter,cloudstack', status: '정상' },
      { col1: 'infra_task_worker_lease_renew_total', col2: '워커 리스 갱신', col3: '1,248회', col4: 'stale_reaped=0', status: '정상' },
      { col1: 'gpu-a4000 (klic-dj-lta3)', col2: 'CPU / VRAM 점유', col3: '11.0% / 54.1%', col4: 'gen=1042 · RTX A4000', status: '정상', vmId: 'win10-x64' },
      { col1: 'devel-private-pve02', col2: '메모리 점유 경고', col3: '11.0% / 82.8%', col4: 'gen=1042 · dev-private', status: '주의', vmId: 'vmw-dev-l2' },
    ],
  },
  alerts: {
    title: '알림 규칙 · 침묵(Silence) & Notify 채널',
    subtitle: 'MonitorAlertRule · NotifyRule(scope=infra) 에스컬레이션 정책 및 점검 침묵 윈도우 관리',
    icon: BellRing,
    primaryActionLabel: '알림 채널 테스트 발송',
    primaryTaskDesc: 'Slack · Email · Webhook 알림 채널 헬스 테스트 발송',
    kpis: [
      { label: '활성 AlertRule', value: '18개', note: 'P1 긴급 4 · P2 경고 14', tone: 'ok' },
      { label: '발화 중 경보', value: '2건', note: '메모리 80% 초과 (주의)', tone: 'warn' },
      { label: '활성 침묵(Silence)', value: '1건', note: '정기 백업 윈도우 자동 침묵', tone: 'ok' },
      { label: '채널 발송 성공률', value: '99.8%', note: '최근 7일 · 실패 재시도 0건', tone: 'ok' },
    ],
    headers: ['알림 규칙 / 채널', '심각도 · 범위', '조건 / 엔드포인트', '에스컬레이션 대상', '상태'],
    rows: [
      { col1: 'ProviderSyncFailed', col2: 'P1 긴급 · scope=infra', col3: '2회 연속 Sync 실패', col4: 'Slack #ops-critical + SMS', status: '정상' },
      { col1: 'HostMemoryHigh', col2: 'P2 경고 · scope=infra', col3: '메모리 사용률 > 80% (10m)', col4: 'Slack #ops-alerts', status: '주의' },
      { col1: 'SecretExpiryWarning', col2: 'P2 경고 · security', col3: 'SecretRef 만료 D-14 이내', col4: 'Email 보안·플랫폼팀', status: '주의' },
      { col1: 'Slack · #ops-critical', col2: 'NotifyChannel', col3: 'Webhook (v2 암호화 토큰)', col4: '전 운영자', status: '정상' },
    ],
  },
  slo: {
    title: 'SLO (서비스 수준 목표)',
    subtitle: '핵심 가상화·쿠버네티스 워크로드 가용성 및 오류 예산 추적',
    icon: CheckCircle2,
    primaryActionLabel: 'SLO 준수 리포트 갱신',
    primaryTaskDesc: '월간 SLO 오류 예산 재계산',
    kpis: [
      { label: '인프라 가용성 SLO', value: '99.98%', note: '목표 99.95% 초과 달성', tone: 'ok' },
      { label: '남은 오류 예산', value: '86.4%', note: '최근 30일 기준', tone: 'ok' },
      { label: 'VMRC 응답 지연 P95', value: '28 ms', note: '목표 < 80 ms', tone: 'ok' },
      { label: 'HA 페일오버 시간', value: '14초', note: '목표 < 30초', tone: 'ok' },
    ],
    headers: ['서비스명', '목표 SLO', '현재 달성률', '남은 예산', '상태'],
    rows: [
      { col1: 'Proxmox 제어 플레인', col2: '99.95%', col3: '99.99%', col4: '92.0%', status: '충족' },
      { col1: 'VMRC 원격 콘솔 게이트웨이', col2: '99.90%', col3: '99.97%', col4: '84.5%', status: '충족', vmId: 'win10-x64' },
      { col1: 'dev-klic-cloud Kubernetes API', col2: '99.90%', col3: '99.96%', col4: '80.1%', status: '충족', vmId: 'vc-gh-workers' },
    ],
  },
  reports: {
    title: '운영 보고서',
    subtitle: '월간 용량 계획, 자원 과금(Showback) 및 보안 감사 보고서',
    icon: FileBarChart2,
    primaryActionLabel: '월간 용량 보고서 생성',
    primaryTaskDesc: '2026년 11월 인프라 용량 보고서 생성',
    kpis: [
      { label: '생성된 보고서', value: '18건', note: '최근 6개월 보관', tone: 'ok' },
      { label: '예상 메모리 고갈 시점', value: '14개월 후', note: '현재 증가율 기준', tone: 'ok' },
      { label: '유휴 VM 탐지', value: '5대', note: 'gitlab-runner01~05 유휴', tone: 'warn' },
      { label: '정기 발송 구독자', value: '6명', note: '매주 월요일 09:00', tone: 'ok' },
    ],
    headers: ['보고서 제목', '범위', '생성 일시', '형식', '상태'],
    rows: [
      { col1: '2026-11 클러스터 용량 및 사용량 분석', col2: 'klic-dj-lta3', col3: '2026. 11. 19. 08:00', col4: 'PDF / CSV', status: '완료' },
      { col1: 'GPU 노드(gpu-a4000) 가동률 리포트', col2: 'dev-klic-cloud', col3: '2026. 11. 18. 18:00', col4: 'PDF', status: '완료', vmId: 'win10-x64' },
      { col1: 'Proxmox VE 보안 패치 준수 현황', col2: '전체 호스트 10대', col3: '2026. 11. 17. 09:00', col4: 'HTML / CSV', status: '검토 필요' },
    ],
  },
  logs: {
    title: '통합 OperationLog 감사 로그',
    subtitle: 'V2 확장 감사 컬럼 (provider_type · resource_uid · task_uid · approval_status · idempotency_key)',
    icon: FileText,
    primaryActionLabel: '감사 로그 아카이브',
    primaryTaskDesc: 'OperationLog V2 감사 레코드 무결성 아카이브 생성',
    kpis: [
      { label: '분당 수집 로그', value: '1,420/m', note: 'OperationLog + Loki 연동', tone: 'ok' },
      { label: '오류 이벤트 (24h)', value: '0건', note: '치명적 오류 없음', tone: 'ok' },
      { label: '콘솔 원타임 티켓 감사', value: '9건', note: 'TTL ≤ 30s · 재사용 401 차단', tone: 'ok' },
      { label: '민감값 레닥션 검증', value: '100%', note: '토큰·쿠키·시크릿 출력 0건', tone: 'ok' },
    ],
    headers: ['시각', '프로바이더 / 태스크', '수행자', '작업 내용 (redacted)', '수준'],
    rows: [
      { col1: '13:14:02', col2: 'proxmox · tsk-9a41f2', col3: 'admin (root@pam)', col4: 'pve.vm.snapshot.create 승인 대기열 진입 (gpu-a4000)', status: 'INFO', vmId: 'win10-x64' },
      { col1: '12:41:21', col2: 'cloudstack · tsk-7f12b9', col3: 'sec-admin@pam', col4: 'cs.sg.rule.authorize 승인 및 Async Job 완료', status: 'INFO' },
      { col1: '11:55:24', col2: 'vcenter · tsk-6d09a4', col3: 'root@pam', col4: 'vc.vm.snapshot.revert 완료 (Development Win10)', status: 'INFO', vmId: 'vc-dev-win10' },
      { col1: '08:18:22', col2: 'proxmox · console', col3: 'admin (root@pam)', col4: 'noVNC 단일 세션 리스 획득 (heartbeat 60s)', status: 'INFO', vmId: 'win10-x64' },
    ],
  },
  kubernetes: {
    title: 'Kubernetes & K3s 통합 클러스터',
    subtitle: 'Slice A 공유 어댑터 · dev-klic-cloud(v1.31.2) 및 branch-edge-01(distribution=k3s)',
    icon: Boxes,
    primaryActionLabel: '노드·워크로드 동기화',
    primaryTaskDesc: 'Kubernetes / K3s 클러스터 관측 세대 동기화',
    kpis: [
      { label: '운영 클러스터', value: '2개', note: 'K8s v1.31.2 + K3s Edge v1.30.4', tone: 'ok' },
      { label: 'Ready 노드', value: '8 / 8', note: 'Control Plane 3 · Worker 4 · Edge 1', tone: 'ok' },
      { label: '실행 중 파드', value: '170개', note: '네임스페이스 14개', tone: 'ok' },
      { label: 'Slice A 실행 경로', value: '활성', note: 'plan → approval → workload restart', tone: 'ok' },
    ],
    headers: ['노드 / 워크로드', '배포판 / 역할', '호스트', '상태 요약', '상태'],
    rows: [
      { col1: 'devops-c01', col2: 'Kubernetes · control-plane', col3: 'pve01', col4: '14 / 110 파드', status: 'Ready', vmId: 'ubuntu-2404' },
      { col1: 'devops-w01', col2: 'Kubernetes · worker', col3: 'pve01', col4: '36 / 110 파드', status: 'Ready', vmId: 'vc-gh-workers' },
      { col1: 'deployment/aramid-api', col2: 'orchestration.workload', col3: 'dev-klic-cloud', col4: 'Replicas 3/3 · 재시작 승인 대기', status: '주의', vmId: 'vc-gh-workers' },
      { col1: 'k3s-branch-edge-01', col2: 'distribution=k3s', col3: 'route-ssh-hop-edge', col4: '28 리소스 동기화 완료', status: 'Ready' },
    ],
  },
  security: {
    title: 'Security & SecretRef 컴플라이언스',
    subtitle: '§4.1 v2:<key_id> 시크릿 봉투 암호화 · 433개 민감 라우트 RequirePermission · 원타임 콘솔 티켓',
    icon: ShieldCheck,
    primaryActionLabel: '시크릿·RBAC 무결성 감사',
    primaryTaskDesc: 'v2 Secret Envelope(14/14) 및 433개 라우트 권한 가드 감사 실행',
    kpis: [
      { label: 'SecretRef v2 암호화', value: '14 / 14', note: 'v2:k2026-prod · 평문 폴백 차단', tone: 'ok' },
      { label: 'RBAC 라우트 보호', value: '433 / 433', note: '민감 라우트 100% RequirePermission', tone: 'ok' },
      { label: '콘솔 원타임 티켓', value: 'TTL ≤ 30s', note: '재사용 즉시 401 거부 · 레닥션 100%', tone: 'ok' },
      { label: '패치 대기 호스트', value: '10대', note: 'Proxmox VE 마이너 커널 패치', tone: 'warn' },
    ],
    headers: ['보안 통제 항목', '검증 범위', '정책 수준', '최근 감사', '결과'],
    rows: [
      { col1: 'v2:<key_id> 시크릿 봉투 전환', col2: '전체 시크릿 14행 (E 4 · P 10)', col3: '필수 (Zero Plaintext)', col4: '2026. 11. 22. 13:00', status: '통과' },
      { col1: '원타임 콘솔 티켓 + noVNC 리스 409', col2: 'PVE · vCenter · CloudStack', col3: '높음 (30s TTL)', col4: '2026. 11. 22. 13:00', status: '통과' },
      { col1: '민감 API RequirePermission 전수 검사', col2: 'HTTP 라우트 433개', col3: '높음 (CI 게이트)', col4: '2026. 11. 22. 13:00', status: '통과' },
      { col1: 'Proxmox VE 커널 보안 패치', col2: '호스트 10대', col3: '중간', col4: '2026. 11. 22. 12:30', status: '업데이트 필요' },
    ],
  },
  migration: {
    title: '라이브 Migration & Shadow Compare',
    subtitle: '§15 레거시→V2 인벤토리 섀도우 비교(compare-inventory) 및 무중단 VM 라이브 마이그레이션',
    icon: ArrowLeftRight,
    primaryActionLabel: 'compare-inventory 섀도우 비교',
    primaryTaskDesc: '레거시 테이블 vs V2 정규화 리소스 섀도우 정합성 비교(compare-inventory) 실행',
    kpis: [
      { label: 'Shadow Compare 일치율', value: '100.0%', note: 'PVE · vCenter · CloudStack 드리프트 0', tone: 'ok' },
      { label: '완료된 라이브 마이그레이션', value: '11건', note: '다운타임 0ms 유지', tone: 'ok' },
      { label: 'AccessRoute 컷오버', value: '완료', note: 'step0026 레거시 GatewayID 제거', tone: 'ok' },
      { label: 'V2 Cutover 상태', value: 'Production', note: 'Phase 0~5 전 구간 전환 완료', tone: 'ok' },
    ],
    headers: ['마이그레이션 / 섀도우 항목', '원본', '대상', '결과 / 소요', '상태'],
    rows: [
      { col1: 'compare-inventory (Proxmox)', col2: 'legacy pve_vm', col3: 'V2 infra_resource (34)', col4: '드리프트 0건', status: '완료' },
      { col1: 'compare-inventory (CloudStack)', col2: 'legacy cs_vm', col3: 'V2 infra_resource (15)', col4: '드리프트 0건', status: '완료' },
      { col1: 'step0026 AccessRoute 승격', col2: 'GatewayID FK', col3: 'RouteUID → access_route', col4: '무중단 전환', status: '완료' },
      { col1: 'devops-w02 라이브 마이그레이션', col2: 'pve01', col3: 'pve02', col4: '6.4초 (0ms)', status: '완료', vmId: 'vc-gh-workers' },
    ],
  },
  portal: {
    title: 'Portal 모듈 · 연결 사이트 & 서비스 요청',
    subtitle: 'Aramid 포털 사이트(aramid-portal) Peer 연결 코드 발급, 고객사 설정·실행 위임자 및 VMRC 세션 관리',
    icon: Cloud,
    primaryActionLabel: 'VMRC 워크스테이션 열기',
    primaryTaskDesc: 'VMRC 원격 콘솔 게이트웨이 세션 초기화',
    kpis: [
      { label: '연결 포털 사이트', value: '1개', note: 'Ed25519 AramidPeer v=1 서명', tone: 'ok' },
      { label: '실행 위임자', value: 'platform_admin', note: 'portal:manage + inventory.vms', tone: 'ok' },
      { label: '서비스 요청 (PSR)', value: '26건 완료', note: 'portal_service_requests 동기화', tone: 'ok' },
      { label: 'VMRC 콘솔 세션', value: '14대', note: '4종 화면 모드 지원', tone: 'ok' },
    ],
    headers: ['사이트 / 콘솔 대상', '연결 그룹 · 호스트', '프로토콜 / 실행 위임자', '권한 범위 (Scope)', '상태'],
    rows: [
      { col1: 'Aramid Portal (고객사 사이트)', col2: 'portal.customer.internal', col3: 'AramidPeer v=1 · Ed25519', col4: 'request / resource / security / backup', status: '연결됨 (Gen #4)' },
      { col1: 'Windows 10 x64', col2: '내 컴퓨터 / devel-pve01', col3: 'VMRC + SPICE', col4: 'portal.resource:power', status: '접속 가능', vmId: 'win10-x64' },
      { col1: 'Windows 11', col2: '내 컴퓨터 / devel-pve02', col3: 'VMRC + SPICE', col4: 'portal.resource:power', status: '접속 가능', vmId: 'win11' },
      { col1: 'Ubuntu 24.04', col2: '내 컴퓨터 / devops-b01', col3: 'VMRC + SSH', col4: 'portal.resource:read', status: '접속 가능', vmId: 'ubuntu-2404' },
    ],
  },
  settings: {
    title: '포탈 설정',
    subtitle: 'KLIC Aramid 테마, VMRC 기본 콘솔 옵션, 알림 임계치 및 버전 정보',
    icon: Settings,
    primaryActionLabel: '설정 변경 사항 저장',
    primaryTaskDesc: 'KLIC Aramid 포탈 환경 설정 저장',
    kpis: [
      { label: '포탈 빌드 버전', value: '10037', note: '커밋 2026. 11. 19. 08:26:28', tone: 'ok' },
      { label: '현재 표시 테마', value: '자동 동기화', note: '라이트/다크 즉시 전환', tone: 'ok' },
      { label: '기본 VMRC 모드', value: '분할 대시보드', note: '4가지 화면 모드 지원', tone: 'ok' },
      { label: '인증 공급자', value: 'PAM + LDAP', note: 'klic-dj-lta3 통합 SSO', tone: 'ok' },
    ],
    headers: ['설정 항목', '범주', '현재 값', '적용 범위', '상태'],
    rows: [
      { col1: '전역 UI 테마 (라이트/다크)', col2: '외관', col3: '상단 바에서 즉시 전환', col4: '포탈 + VMRC 콘솔', status: '적용됨' },
      { col1: '스크롤바 자동 숨김', col2: '레이아웃', col3: '활성 (no-scrollbar)', col4: '전역', status: '적용됨' },
      { col1: 'VMRC 작업 태스크 자동 기록', col2: '감사', col3: '활성 (최근 태스크 연동)', col4: '인벤토리 태스크 바', status: '적용됨' },
    ],
  },
};

function getTimestampNow(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}. ${pad(now.getMonth() + 1)}. ${pad(
    now.getDate()
  )}. ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

export function PortalModuleView({
  activeNav,
  onSelectNav,
  onOpenVmrc,
  onRecordTask,
  theme,
  onToggleTheme,
  peerState,
  onIssuePairingCode,
  onUpdatePeerState,
}: PortalModuleViewProps) {
  const spec = MODULE_SPECS[activeNav];
  const Icon = spec.icon;
  const [filterQuery, setFilterQuery] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const visibleRows = spec.rows.filter((r) => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return true;
    return [r.col1, r.col2, r.col3, r.col4, r.status].some((v) =>
      v.toLowerCase().includes(q)
    );
  });

  function handlePrimaryAction() {
    const ts = getTimestampNow();
    onRecordTask({
      startTime: ts,
      endTime: ts,
      host: 'klic-dj-lta3',
      user: 'admin (root@pam)',
      description: spec.primaryTaskDesc,
      status: 'OK',
      cluster: 'dev-klic-cloud',
    });
    if (activeNav === 'portal') {
      onOpenVmrc('win10-x64');
      return;
    }
    setFeedback(`${spec.primaryTaskDesc} 완료 — 인벤토리 '최근 태스크'에 기록되었습니다.`);
    setTimeout(() => setFeedback(null), 3000);
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar bg-[#f1f5f9] dark:bg-[#0c0e12] p-4 lg:p-5 space-y-4">
      {/* Module Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-white border border-slate-200 text-sky-600 dark:bg-[#161a21] dark:border-white/[0.08] dark:text-sky-400 shrink-0">
            <Icon className="w-4.5 h-4.5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-white">
              {spec.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {spec.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {activeNav === 'settings' && (
            <button
              type="button"
              onClick={onToggleTheme}
              className="px-3 py-1.5 rounded-lg text-xs font-medium border bg-white border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#161a21] dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.08]"
            >
              현재 테마: {theme === 'dark' ? '다크 모드' : '라이트 모드'} 전환
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectNav('inventory')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border bg-white border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#161a21] dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.08]"
          >
            <span>인벤토리로 이동</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors"
          >
            {activeNav === 'portal' ? (
              <MonitorPlay className="w-3.5 h-3.5" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>{spec.primaryActionLabel}</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className="px-3.5 py-2 rounded-lg text-xs font-medium bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20"
        >
          {feedback}
        </div>
      )}

      {activeNav === 'portal' && peerState && onIssuePairingCode && (
        <AdminPortalControlPanel
          peerState={peerState}
          onIssuePairingCode={onIssuePairingCode}
          onUpdatePeerState={onUpdatePeerState}
          onFeedback={(msg) => {
            setFeedback(msg);
            setTimeout(() => setFeedback(null), 4000);
          }}
        />
      )}

      {activeNav === 'security' && (
        <AdminSecurityCredentialsPanel
          onFeedback={(msg) => {
            setFeedback(msg);
            setTimeout(() => setFeedback(null), 4000);
          }}
        />
      )}

      {activeNav === 'settings' && (
        <AdminSettingsGovernancePanel
          onFeedback={(msg) => {
            setFeedback(msg);
            setTimeout(() => setFeedback(null), 4000);
          }}
        />
      )}

      {activeNav === 'network' && (
        <AdminNetworkIpamPanel
          onFeedback={(msg) => {
            setFeedback(msg);
            setTimeout(() => setFeedback(null), 4000);
          }}
        />
      )}

      {activeNav === 'alerts' && (
        <AdminAlertsSilencePanel
          onFeedback={(msg) => {
            setFeedback(msg);
            setTimeout(() => setFeedback(null), 4000);
          }}
        />
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {spec.kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-lg border p-3.5 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07]"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{kpi.label}</span>
              {kpi.tone === 'warn' ? (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              ) : (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              )}
            </div>
            <div className="text-xl font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
              {kpi.value}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {kpi.note}
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Table */}
      <div className="rounded-lg border bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07] overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200/80 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[13px] font-semibold text-slate-900 dark:text-white">
            상세 항목 ({visibleRows.length})
          </h2>
          <div className="relative w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="목록 필터링..."
              aria-label="상세 항목 검색"
              className="w-full h-7 pl-8 pr-2.5 rounded-md text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-500/60 dark:bg-[#1b1f27] dark:border-white/[0.08] dark:text-slate-200"
            />
          </div>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-xs text-left tabular-nums">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200/80 dark:bg-[#1a1e25] dark:text-slate-400 dark:border-white/[0.06]">
              <tr>
                {spec.headers.map((h) => (
                  <th key={h} className="py-2 px-4 font-medium whitespace-nowrap">
                    {h}
                  </th>
                ))}
                <th className="py-2 px-4 font-medium text-right whitespace-nowrap">
                  작업
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
              {visibleRows.map((row, idx) => (
                <tr
                  key={`${row.col1}-${idx}`}
                  className="hover:bg-slate-50 dark:hover:bg-white/[0.02]"
                >
                  <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                    {row.col1}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                    {row.col2}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                    {row.col3}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                    {row.col4}
                  </td>
                  <td className="py-2.5 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[10.5px] font-semibold ${
                        row.status.includes('주의') ||
                        row.status.includes('필요') ||
                        row.status === 'WARN'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    {row.vmId ? (
                      <button
                        type="button"
                        onClick={() => onOpenVmrc(row.vmId)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium bg-sky-500/12 text-sky-700 hover:bg-sky-500/20 dark:bg-sky-500/20 dark:text-sky-300"
                      >
                        <Play className="w-3 h-3" />
                        <span>VMRC 열기</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectNav('inventory')}
                        className="text-[11px] text-slate-500 hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                      >
                        인벤토리 확인
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
