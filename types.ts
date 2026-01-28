
export enum ServiceType {
  CLIENT = 'CLIENT',
  GATEWAY = 'GATEWAY',
  AUTH = 'AUTH',
  LOGIC = 'LOGIC',
  DB = 'DB',
  EXTERNAL = 'EXTERNAL',
  CACHE = 'CACHE'
}

export enum FlowMode {
  BEGINNER = 'BEGINNER',
  DEVELOPER = 'DEVELOPER'
}

export enum LatencySpeed {
  FAST = 1000,
  NORMAL = 2500,
  SLOW = 5000
}

export interface ServiceNode {
  id: string;
  type: ServiceType;
  label: string;
  x: number;
  y: number;
  description: string;
  responsibility: string;
  avgLatency: string;
}

export interface FlowStep {
  from: string;
  to: string;
  action: string;
  duration: number;
  description: string;
  devDetails?: {
    endpoint: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    payload: any;
    response: any;
    headers: Record<string, string>;
    status: number;
  };
}

export interface FlowDefinition {
  id: string;
  name: string;
  steps: FlowStep[];
}

export interface SimulationState {
  activeFlow: string | null;
  currentStepIndex: number;
  isAnimating: boolean;
  mode: FlowMode;
  speed: LatencySpeed;
  simulateFailure: boolean;
  metrics: {
    startTime: number;
    currentTime: number;
    payloadSize: number;
    cost: number;
  };
  errorAt?: number;
}
