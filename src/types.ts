/** Configuration for the Orch8Client. */
export interface Orch8ClientConfig {
  baseUrl: string;
  tenantId?: string;
  namespace?: string;
  headers?: Record<string, string>;
  getHeaders?: () => Record<string, string> | Promise<Record<string, string>>;
  retry?: RetryConfig | false;
  timeoutMs?: number;
  onRequest?: (event: RequestEvent) => void;
  onResponse?: (event: ResponseEvent) => void;
}

export interface RetryConfig {
  /** Total attempts, including the first request. Defaults to 3. */
  maxAttempts?: number;
  /** Initial exponential-backoff delay. Defaults to 250 milliseconds. */
  baseDelayMs?: number;
  /** Called before retrying; attempt is the one-based next attempt. */
  onRetry?: (error: unknown, attempt: number) => void;
}

export interface RequestEvent {
  method: string;
  path: string;
  attempt: number;
  maxAttempts: number;
}

export interface ResponseEvent extends RequestEvent {
  durationMs: number;
  status?: number;
  error?: unknown;
}

export interface Page<T> {
  items: T[];
  next_cursor: string | null;
  has_more?: boolean;
  total?: number;
}

export interface InstanceStreamOptions {
  pollMs?: number;
  lastEventId?: string;
  signal?: AbortSignal;
}

export interface ResumableInstanceSSEEvent {
  id?: string;
  event?: string;
  data: InstanceSSEEvent;
}

export interface SequenceDefinition {
  id: string;
  tenant_id: string;
  namespace: string;
  name: string;
  version: number;
  deprecated: boolean;
  blocks: Block[];
  interceptors?: unknown;
  input_schema?: unknown;
  sla?: { max_runtime?: number; max_step_runtime?: number };
  on_failure?: Block[];
  on_cancel?: Block[];
  status?: "draft" | "staging" | "production" | "unpublished";
  created_at: string;
}

export interface CreateSequenceResponse {
  id: string;
  warnings?: string[];
}

export interface Block {
  type: string;
  id: string;
  handler?: string;
  params?: Record<string, unknown>;
  cancellable?: boolean;
  wait_for_input?: WaitForInput;
  fallback_handler?: string;
  cache_key?: string;
  output_schema?: unknown;
  when?: string;
  compensation?: StepCompensation;
  retry?: RetryPolicy;
  delay?: DelaySpec;
  blocks?: Block[];
  body?: Block[];
  branches?: Block[][];
  steps?: SagaStep[];
  condition?: string;
  collection?: string;
  break_on?: string;
  continue_on_error?: boolean;
  poll_interval?: number;
  retain_iterations?: number;
}

export interface RetryPolicy {
  max_attempts?: number;
  initial_backoff?: number;
  max_backoff?: number;
  backoff_multiplier?: number;
  retry_if?: string;
  non_retryable_codes?: string[];
}

export interface DelaySpec {
  duration: number;
  business_days_only?: boolean;
  jitter?: number;
  holidays?: string[];
  fire_at_local?: string;
  timezone?: string;
}

export interface StepCompensation {
  handler: string;
  params?: unknown;
  depends_on?: string[];
  verification?: "handler_result" | "provider_receipt" | "manual";
}

export interface SagaStep {
  id: string;
  action: Block;
  compensation?: Block;
}

export interface WaitForInput {
  prompt?: string;
  choices?: Array<{ label: string; value: string }>;
}

export type TaskInstanceState =
  | "scheduled"
  | "running"
  | "waiting"
  | "paused"
  | "completed"
  | "failed"
  | "cancelled";

export type ExecutionNodeState =
  | "pending"
  | "running"
  | "completed"
  | "failed"
  | "skipped";

export type SessionState = "active" | "closed" | "expired";

export type CircuitBreakerState = "closed" | "open" | "half_open";

export type ClusterNodeState = "active" | "draining" | "inactive";

export type PoolResourceState = "available" | "locked" | "disabled";

export type Priority = "Low" | "Normal" | "High" | "Critical" | (string & {});

export interface CreateInstanceResponse {
  id: string;
  deduplicated?: boolean;
}

export interface TaskInstance {
  id: string;
  sequence_id: string;
  tenant_id: string;
  namespace: string;
  state: TaskInstanceState;
  next_fire_at: string | null;
  priority: Priority;
  timezone: string;
  metadata: Record<string, unknown>;
  context: ExecutionContext;
  concurrency_key: string | null;
  max_concurrency: number | null;
  idempotency_key: string | null;
  session_id: string | null;
  parent_instance_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExecutionContext {
  data: Record<string, unknown>;
  config: Record<string, unknown>;
  audit: AuditEntry[];
  runtime: Record<string, unknown>;
}

export interface AuditEntry {
  timestamp: string;
  event: string;
  details: unknown;
}

export interface ExecutionNode {
  id: string;
  instance_id: string;
  block_id: string;
  parent_id: string | null;
  block_type: string;
  branch_index: number | null;
  state: ExecutionNodeState;
  started_at: string | null;
  completed_at: string | null;
}

export interface StepOutput {
  id: string;
  instance_id: string;
  block_id: string;
  output: unknown;
  output_ref: string | null;
  output_size: number;
  attempt: number;
  created_at: string;
}

export interface Checkpoint {
  id: string;
  instance_id: string;
  checkpoint_data: unknown;
  created_at: string;
}

export interface CronSchedule {
  id: string;
  tenant_id: string;
  namespace: string;
  sequence_id: string;
  version: number | null;
  cron_expr: string;
  timezone: string;
  enabled: boolean;
  metadata: unknown;
  last_triggered_at: string | null;
  next_fire_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TriggerDef {
  slug: string;
  sequence_name: string;
  version: number | null;
  tenant_id: string;
  namespace: string;
  enabled: boolean;
  secret: string | null;
  trigger_type: string;
  config: unknown;
  created_at: string;
  updated_at: string;
}

export interface PluginDef {
  name: string;
  plugin_type: string;
  source: string;
  tenant_id: string;
  enabled: boolean;
  config: unknown;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Session {
  id: string;
  tenant_id: string;
  session_key: string;
  state: SessionState;
  data: unknown;
  created_at: string;
  updated_at: string;
}

export interface WorkerTask {
  claim_epoch: number;
  queue_name?: string | null;
  lease_secs?: number;
  id: string;
  instance_id: string;
  block_id: string;
  handler_name: string;
  params: unknown;
  context: unknown;
  attempt: number;
  timeout_ms: number | null;
  state: "pending" | "claimed" | "completed" | "failed";
  worker_id: string | null;
  claimed_at: string | null;
  heartbeat_at: string | null;
  completed_at: string | null;
  output: unknown;
  error_message: string | null;
  error_retryable: boolean | null;
  resume_checkpoint?: unknown;
  checkpoint_seq: number;
  created_at: string;
}

export interface NativeContinuityImportResult {
  capsuleId: string;
  continuityId: string;
  instanceId: string;
  sourceEpoch: number;
  state: string;
}

export interface ClusterNode {
  id: string;
  address: string;
  state: ClusterNodeState;
  last_heartbeat: string;
}

export interface WorkerTaskStats {
  by_state: Record<string, number>;
  by_handler: Record<string, Record<string, number>>;
  active_workers: string[];
}

export interface CircuitBreaker {
  handler: string;
  state: CircuitBreakerState;
  failure_count: number;
  last_failure: string | null;
}

export interface FireTriggerResponse {
  instance_id: string;
  trigger: string;
  sequence_name: string;
}

export interface BulkFilter {
  tenant_id?: string;
  namespace?: string;
  sequence_id?: string;
  states?: string[];
  metadata?: Record<string, string>;
}

export interface BulkUpdateStateBody {
  filter: BulkFilter;
  state: string;
}

export interface BulkRescheduleBody {
  filter: BulkFilter & { states?: ("scheduled" | "running" | "paused" | "waiting")[] };
  offset_secs: number;
}

export interface BulkResponse {
  updated: number;
}

export interface BatchCreateResponse {
  created: number;
}

export interface HealthResponse {
  status: string;
}

export interface ResourcePool {
  id: string;
  tenant_id: string;
  name: string;
  max_size: number;
  current_size: number;
  config: unknown;
  created_at: string;
  updated_at: string;
}

export interface PoolResource {
  id: string;
  pool_id: string;
  resource_key: string;
  state: PoolResourceState;
  data: unknown;
  locked_by: string | null;
  locked_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Credential {
  id: string;
  tenant_id: string;
  name: string;
  credential_type: string;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// Request body types
// ---------------------------------------------------------------------------

export type CreateInstanceBody = {
  sequence_id: string;
  namespace?: string;
  tenant_id?: string;
  context?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  priority?: Priority | number;
  timezone?: string;
  concurrency_key?: string;
  max_concurrency?: number;
  idempotency_key?: string;
  session_id?: string;
  parent_instance_id?: string;
  next_fire_at?: string;
  dry_run?: boolean;
  dry_run_auto_approve?: boolean;
};

export type CreateSequenceBody = {
  id?: string;
  name: string;
  tenant_id?: string;
  namespace?: string;
  version?: number;
  deprecated?: boolean;
  status?: "draft" | "staging" | "production" | "unpublished";
  blocks: Block[];
  interceptors?: unknown;
  input_schema?: unknown;
  sla?: { max_runtime?: number; max_step_runtime?: number };
  on_failure?: Block[];
  on_cancel?: Block[];
  created_at?: string;
};

export type MigrateInstanceBody = {
  instance_id: string;
  target_sequence_id: string;
};

export type UpdateInstanceStateBody = {
  state: string;
  reason?: string;
};

export type UpdateInstanceContextBody = {
  data?: Record<string, unknown>;
  config?: Record<string, unknown>;
};

export type SendSignalBody = {
  name: string;
  payload?: Record<string, unknown>;
};

export type InjectBlocksBody = {
  blocks: Block[];
};

export type SaveCheckpointBody = {
  checkpoint_data: unknown;
};

export type PruneCheckpointsBody = {
  keep_count?: number;
};

export type CreateCronBody = {
  sequence_id: string;
  cron_expr: string;
  tenant_id?: string;
  namespace?: string;
  timezone?: string;
  enabled?: boolean;
  metadata?: unknown;
};

export type UpdateCronBody = {
  cron_expr?: string;
  timezone?: string;
  enabled?: boolean;
  metadata?: unknown;
};

export type CreateTriggerBody = {
  slug: string;
  sequence_name: string;
  tenant_id?: string;
  namespace?: string;
  version?: number;
  enabled?: boolean;
  secret?: string;
  trigger_type: string;
  config?: unknown;
};

export type FireTriggerBody = {
  payload?: Record<string, unknown>;
};

export type CreatePluginBody = {
  name: string;
  plugin_type: string;
  source: string;
  tenant_id?: string;
  enabled?: boolean;
  config?: unknown;
  description?: string;
};

export type UpdatePluginBody = {
  source?: string;
  enabled?: boolean;
  config?: unknown;
  description?: string;
};

export type CreateSessionBody = {
  session_key: string;
  tenant_id?: string;
  data?: unknown;
};

export type UpdateSessionDataBody = {
  data: unknown;
};

export type UpdateSessionStateBody = {
  state: string;
};

export type PollTasksBody = {
  worker_id: string;
  handler_name: string;
  limit?: number;
  version?: string;
};

type WorkerClaim = {
  worker_id: string;
  claim_epoch: number;
};

export type CompleteTaskBody = WorkerClaim & {
  output: unknown;
};

export type FailTaskBody = WorkerClaim & {
  message: string;
  error_code?: string;
  retryable?: boolean;
};

export type HeartbeatTaskBody = WorkerClaim & {
  checkpoint?: unknown;
  checkpoint_seq?: number;
};

export interface HeartbeatResponse {
  checkpoint_seq: number;
}

export type CreatePoolBody = {
  name: string;
  tenant_id?: string;
  max_size: number;
  config?: unknown;
};

export type CreatePoolResourceBody = {
  resource_key: string;
  data?: unknown;
};

export type UpdatePoolResourceBody = {
  data?: unknown;
  state?: string;
};

export type CreateCredentialBody = {
  name: string;
  credential_type: string;
  tenant_id?: string;
  metadata?: Record<string, unknown>;
};

export type UpdateCredentialBody = {
  metadata?: Record<string, unknown>;
};

// ---------------------------------------------------------------------------
// SSE event types
// ---------------------------------------------------------------------------

export type InstanceSSEEvent =
  | { type: "step_started"; block_id: string; handler: string }
  | { type: "step_completed"; block_id: string; output: unknown }
  | { type: "step_failed"; block_id: string; error: string }
  | { type: "step_pending"; block_id: string; prompt?: string }
  | { type: "instance_completed"; output: unknown }
  | { type: "instance_failed"; error: string }
  | { type: "instance_cancelled" }
  | { type: "state_changed"; from: string; to: string };

// ---------------------------------------------------------------------------
// Native engine types (mirror orch8-mobile UniFFI records)
// ---------------------------------------------------------------------------

export type InstanceStateKind =
  | "scheduled"
  | "running"
  | "waiting"
  | "paused"
  | "completed"
  | "failed"
  | "cancelled";

export type PowerState = "charging" | "unplugged" | "lowBattery" | "criticalBattery";

export interface NativeEngineConfig {
  /** @deprecated Tenant identity is carried by loaded sequences in the current mobile engine. */
  tenantId?: string;
  /** @deprecated Namespace is carried by loaded sequences in the current mobile engine. */
  namespace?: string;
  tickIntervalMs?: number;
  maxConcurrentSteps?: number;
  maxConcurrentInstances?: number;
  maxStepsPerInstance?: number;
  handlerTimeoutMs?: number;
  maxTickDurationMs?: number;
  operationTimeoutMs?: number;
  maxStoredSequences?: number;
  maxSequenceSizeBytes?: number;
  maxInstanceLifetimeSecs?: number;
  memoryBudgetBytes?: number;
  telemetryEnabled?: boolean;
  telemetryUrl?: string;
  environment?: "production" | "staging";
  rootPublicKey?: string;
  sequencesUrl?: string;
  syncUrl?: string;
  deviceId?: string;
  /**
   * @deprecated Legacy static API key for node/sync calls — not for production
   * apps: anything shipped in the app binary can be extracted. Use
   * `NativeEngine.setTokenProvider` with short-lived device sessions minted by
   * your backend instead.
   */
  syncApiKey?: string;
}

export const NATIVE_ENGINE_DEFAULTS: Required<Omit<
  NativeEngineConfig,
  | "tenantId"
  | "namespace"
  | "rootPublicKey"
  | "sequencesUrl"
  | "telemetryUrl"
  | "environment"
  | "syncUrl"
  | "deviceId"
  | "syncApiKey"
>> = {
  tickIntervalMs: 100,
  maxConcurrentSteps: 4,
  maxConcurrentInstances: 10,
  maxStepsPerInstance: 1000,
  handlerTimeoutMs: 30_000,
  maxTickDurationMs: 5_000,
  operationTimeoutMs: 10_000,
  maxStoredSequences: 50,
  maxSequenceSizeBytes: 1_048_576,
  maxInstanceLifetimeSecs: 86_400,
  memoryBudgetBytes: 0,
  telemetryEnabled: true,
};

export interface NativeInstanceSummary {
  instanceId: string;
  sequenceName: string;
  state: InstanceStateKind;
  createdAt: string;
}

export interface NativeInstanceState {
  instanceId: string;
  sequenceName: string;
  state: InstanceStateKind;
  context: string;
  createdAt: string;
  updatedAt: string;
}

export interface NativeTickResult {
  instancesAdvanced: number;
  stepsExecuted: number;
  hasPendingWork: boolean;
}

/** Aggregate result from a bounded OS-granted background execution window. */
export interface NativeBackgroundRunResult extends NativeTickResult {
  ticksExecuted: number;
  /** Work remains after the window ended or a tick made no progress. */
  budgetExhausted: boolean;
}

export interface NativeSequenceInfo {
  name: string;
  version: number;
}

export interface NativeSyncResult {
  /** Sequences added or updated by this sync (`added + updated`). */
  sequencesUpdated: number;
  /** Sequences removed by this sync. */
  sequencesRemoved: number;
  added: number;
  updated: number;
  removed: number;
  /** Manifest entries left unchanged. */
  skipped: number;
  /** Manifest entries rejected because their signature did not verify. */
  signatureFailures: number;
}

// ---------------------------------------------------------------------------
// Runtime node / worker (native engine after 0.7.1; see
// `NativeEngine.runtimeNodeAvailable`)
// ---------------------------------------------------------------------------

export type NativeNodeConnectivity = "offline" | "metered" | "wifi" | "ethernet";

/** What this device offers the distributed-execution mesh. */
export interface NativeNodeCapabilities {
  /** Handlers served remotely. Empty = every handler registered on the engine. */
  handlers?: string[];
  regions?: string[];
  /** Free-form hardware facts (`camera`, `nfc`, …). `device:<deviceId>` is always added. */
  hardware?: string[];
  plugins?: string[];
  /** Credential binding *names* available on the device (never secrets). */
  credentials?: string[];
  offlineCapable?: boolean;
  connectivity?: NativeNodeConnectivity;
  /** 0–100. */
  batteryPercent?: number;
  /** `ios` / `android`; inferred natively when absent. */
  platform?: string;
  /** APNs/FCM token used for id-only wake-up hints. */
  pushToken?: string;
  appVersion?: string;
  /** Overrides the API base derived from `syncUrl`. */
  apiBaseUrl?: string;
  capsuleSigningPublicKey?: string;
}

export interface NativeNodeRegistration {
  runtimeId: string;
  deviceId: string;
  handlers: string[];
  expiresAt: string;
}

export interface NativeWorkerOptions {
  /** Remote tasks executed concurrently (default 1). */
  maxConcurrentTasks?: number;
  /** Idle poll cadence before power-state scaling (default 15000). */
  idlePollIntervalMs?: number;
  version?: string;
}

export interface NativeWorkerStats {
  running: boolean;
  inFlight: number;
  claimed: number;
  completed: number;
  failed: number;
  released: number;
  lost: number;
}

export interface NativeWorkerWindowResult {
  claimed: number;
  completed: number;
  failed: number;
  stillRunning: number;
  budgetExhausted: boolean;
}

/** Id-only push wake hint. Never carries params. */
export interface NativePushWakeEnvelope {
  task_id?: string;
  runtime_id?: string;
  reason?: string;
}

// ---------------------------------------------------------------------------
// Delegation from phone-local workflows (native engine after 0.7.1; see
// `NativeEngine.delegationAvailable`)
// ---------------------------------------------------------------------------

export interface NativeDelegationOptions {
  /** Tenant of the node credential; every continuity call is scoped to it. */
  tenantId: string;
  /** How often pending delegations are advanced and polled (default 2000). Push wakes advance them immediately. */
  pollIntervalMs?: number;
  /** Lifetime of each grant and delegation in seconds (default 600, max 86400). */
  ttlSecs?: number;
}

/** An explicit delegation of a server-side sub-sequence (`delegate`). No local step is parked. */
export interface NativeDelegateRequest {
  /** Local parent instance the delegation belongs to (must exist). */
  instanceId: string;
  /** Destination runtime id (a live registration of the same tenant). */
  destinationRuntimeId: string;
  /** Server-side sequence the destination runs. */
  subSequenceId: string;
  /** Explicit input object handed to the sub-sequence (default `{}`). A string must be a JSON object. */
  input?: Record<string, unknown> | string;
}

/**
 * `preparing` (not yet accepted by the control plane), `delegated` (in the
 * destination's mailbox or running there), `completed`, `failed`, or
 * `abandoned` (never placed before its deadline).
 */
export type NativeDelegationState = "preparing" | "delegated" | "completed" | "failed" | "abandoned";

/** Where a delegation stands, as journaled on this device. */
export interface NativeDelegationStatus {
  delegationId: string;
  state: NativeDelegationState;
  localInstanceId: string;
  /** The parked local step, for delegations made by a sequence. */
  blockId: string | null;
  destinationRuntimeId: string | null;
  /** The destination's reported output (JSON), once completed. */
  outputJson: string | null;
  error: string | null;
}

export interface NativeDelegationStats {
  running: boolean;
  /** Delegations accepted by the control plane. */
  delegated: number;
  completed: number;
  failed: number;
  abandoned: number;
  /** Parked local steps resumed with an outcome (exactly once each). */
  resumed: number;
}

/**
 * Remote-task metadata the worker loop adds to handler params as `__orch8`
 * (absent for steps started on-device).
 */
export interface NativeTaskContext {
  /** Server idempotency key for the step's effect; null on pre-contract servers. */
  effectId: string | null;
  taskId: string | null;
  instanceId: string | null;
  blockId: string | null;
  attempt: number | null;
  runtimeId: string | null;
  continuityEpoch: number | null;
  resumeCheckpoint: unknown;
}

export interface NativeHandlerContext {
  stepName: string;
  handlerName: string;
  /** Parsed `params.__orch8`, or null for steps started on-device. */
  task: NativeTaskContext | null;
}

/**
 * Awaited JS step handler (`NativeEngine.registerAsyncHandler`). `params` is
 * the raw params JSON. Return a JSON string or a serialisable value; throw
 * `PermanentHandlerError` to fail without retry.
 */
/**
 * Returns a fresh device-session token (`dst_…`) that your backend minted
 * with `POST /runtimes/device-sessions` for this device and `nodeRuntimeId()`.
 * Called once by `setTokenProvider` and again whenever the control plane
 * rejects the current token (expired session).
 */
export type NativeTokenProvider = () => Promise<string> | string;

export type NativeAsyncHandler = (
  params: string,
  context: NativeHandlerContext,
) => Promise<unknown> | unknown;

// ---------------------------------------------------------------------------
// Common instance type bridging native and remote layers
// ---------------------------------------------------------------------------

export interface InstanceBase {
  id: string;
  sequenceName: string;
  state: InstanceStateKind;
  createdAt: string;
  updatedAt: string;
}

export function taskInstanceToBase(ti: TaskInstance): InstanceBase {
  return {
    id: ti.id,
    sequenceName: ti.sequence_id,
    state: ti.state,
    createdAt: ti.created_at,
    updatedAt: ti.updated_at,
  };
}

export function nativeInstanceToBase(ni: NativeInstanceState): InstanceBase {
  return {
    id: ni.instanceId,
    sequenceName: ni.sequenceName,
    state: ni.state,
    createdAt: ni.createdAt,
    updatedAt: ni.updatedAt,
  };
}
