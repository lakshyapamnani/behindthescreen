
import { ServiceType, ServiceNode, FlowDefinition } from './types';

export const SERVICES: ServiceNode[] = [
  { 
    id: 'client', 
    type: ServiceType.CLIENT, 
    label: 'Frontend UI', 
    x: 100, 
    y: 300, 
    description: 'The browser or mobile app where user clicks occur.',
    responsibility: 'User interface rendering & state management',
    avgLatency: 'p99: 12ms'
  },
  { 
    id: 'gateway', 
    type: ServiceType.GATEWAY, 
    label: 'API Gateway', 
    x: 280, 
    y: 300, 
    description: 'The entry point for all API requests.',
    responsibility: 'Routing, Rate-limiting, SSL Termination',
    avgLatency: 'p99: 8ms'
  },
  { 
    id: 'auth', 
    type: ServiceType.AUTH, 
    label: 'Auth Service', 
    x: 480, 
    y: 180, 
    description: 'Validates credentials and issues JWT tokens.',
    responsibility: 'Identity Management & Session Verification',
    avgLatency: 'p99: 45ms'
  },
  { 
    id: 'logic', 
    type: ServiceType.LOGIC, 
    label: 'App Server', 
    x: 480, 
    y: 420, 
    description: 'The heart of the system where business logic resides.',
    responsibility: 'Core logic execution & Orchestration',
    avgLatency: 'p99: 120ms'
  },
  { 
    id: 'db', 
    type: ServiceType.DB, 
    label: 'Database', 
    x: 680, 
    y: 420, 
    description: 'Persistent storage for user data and state.',
    responsibility: 'ACID Transactions & Data Persistence',
    avgLatency: 'p99: 35ms'
  },
  { 
    id: 'external', 
    type: ServiceType.EXTERNAL, 
    label: 'Payment Provider', 
    x: 880, 
    y: 420, 
    description: 'Third-party systems like Stripe.',
    responsibility: 'External Gateway communication',
    avgLatency: 'p99: 2.4s'
  },
];

export const FLOWS: Record<string, FlowDefinition> = {
  login: {
    id: 'login',
    name: 'User Login',
    steps: [
      {
        from: 'client',
        to: 'gateway',
        action: 'POST /api/v1/login',
        duration: 1,
        description: 'Frontend sends user credentials to the API Gateway.',
        devDetails: {
          endpoint: '/api/v1/login',
          method: 'POST',
          payload: { email: 'user@example.com', password: '••••••••' },
          response: { message: 'In progress' },
          headers: { 'Content-Type': 'application/json' },
          status: 202
        }
      },
      {
        from: 'gateway',
        to: 'auth',
        action: 'Validate Creds',
        duration: 1,
        description: 'Gateway routes request to the Identity & Auth service.',
        devDetails: {
          endpoint: '/internal/auth/verify',
          method: 'POST',
          payload: { email: 'user@example.com' },
          response: { valid: true, userId: 'u_123' },
          headers: { 'X-Internal-Secret': 'svc_key_88' },
          status: 200
        }
      },
      {
        from: 'auth',
        to: 'db',
        action: 'SELECT * FROM users',
        duration: 1.5,
        description: 'Auth service queries DB to verify password hash.',
        devDetails: {
          endpoint: 'sql://db-prod:5432',
          method: 'POST',
          payload: { query: 'SELECT * FROM users WHERE email = ?' },
          response: { rowCount: 1, data: { hash: '$2b$12$...' } },
          headers: {},
          status: 200
        }
      },
      {
        from: 'db',
        to: 'auth',
        action: 'Return User Record',
        duration: 0.8,
        description: 'Database returns the stored user record.',
        devDetails: {
          endpoint: 'db_response',
          method: 'POST',
          payload: {},
          response: { id: 'u_123', status: 'active' },
          headers: {},
          status: 200
        }
      },
      {
        from: 'auth',
        to: 'gateway',
        action: 'Issue JWT',
        duration: 0.5,
        description: 'Auth service generates a signed JSON Web Token.',
        devDetails: {
          endpoint: 'auth_complete',
          method: 'POST',
          payload: {},
          response: { token: 'eyJhbGciOiJIUzI1Ni...' },
          headers: { 'Set-Cookie': 'session_id=...; HttpOnly' },
          status: 200
        }
      },
      {
        from: 'gateway',
        to: 'client',
        action: 'HTTP 200 OK',
        duration: 0.7,
        description: 'Response returns to UI with auth token.',
        devDetails: {
          endpoint: 'client_response',
          method: 'POST',
          payload: {},
          response: { success: true, token: 'JWT_TOKEN' },
          headers: {},
          status: 200
        }
      }
    ]
  },
  signup: {
    id: 'signup',
    name: 'User Signup',
    steps: [
      {
        from: 'client',
        to: 'gateway',
        action: 'POST /api/v1/signup',
        duration: 1,
        description: 'Submitting new account details to the API Gateway.',
        devDetails: {
          endpoint: '/api/v1/signup',
          method: 'POST',
          payload: { email: 'newbie@dev.com', username: 'newbie', password: 'secure_pass_123' },
          response: { message: 'Signup request accepted' },
          headers: { 'Content-Type': 'application/json' },
          status: 201
        }
      },
      {
        from: 'gateway',
        to: 'auth',
        action: 'Create Account',
        duration: 1,
        description: 'Gateway forwards registration data to the Auth service.',
        devDetails: {
          endpoint: '/internal/auth/register',
          method: 'POST',
          payload: { email: 'newbie@dev.com' },
          response: { status: 'checking_duplicates' },
          headers: { 'X-Internal-Secret': 'svc_key_88' },
          status: 200
        }
      },
      {
        from: 'auth',
        to: 'db',
        action: 'Check Email',
        duration: 1.2,
        description: 'Ensuring the email address isn\'t already registered.',
        devDetails: {
          endpoint: 'sql://db-prod:5432',
          method: 'POST',
          payload: { query: 'SELECT id FROM users WHERE email = ? LIMIT 1' },
          response: { rowCount: 0 },
          headers: {},
          status: 200
        }
      },
      {
        from: 'db',
        to: 'auth',
        action: 'Available',
        duration: 0.5,
        description: 'Database confirms the email is unique.',
        devDetails: {
          endpoint: 'db_response',
          method: 'POST',
          payload: {},
          response: { available: true },
          headers: {},
          status: 200
        }
      },
      {
        from: 'auth',
        to: 'db',
        action: 'INSERT user',
        duration: 1.8,
        description: 'Writing new user record and password hash to database.',
        devDetails: {
          endpoint: 'sql://db-prod:5432',
          method: 'POST',
          payload: { query: 'INSERT INTO users (email, pass_hash) VALUES (?, ?)' },
          response: { rowCount: 1, lastInsertId: 'u_999' },
          headers: {},
          status: 201
        }
      },
      {
        from: 'db',
        to: 'auth',
        action: 'Success',
        duration: 0.5,
        description: 'Database confirms user creation.',
        devDetails: {
          endpoint: 'db_response',
          method: 'POST',
          payload: {},
          response: { success: true },
          headers: {},
          status: 201
        }
      },
      {
        from: 'auth',
        to: 'gateway',
        action: 'Account Ready',
        duration: 0.8,
        description: 'Auth service notifies Gateway that account is active.',
        devDetails: {
          endpoint: 'auth_complete',
          method: 'POST',
          payload: {},
          response: { success: true, userId: 'u_999' },
          headers: {},
          status: 200
        }
      },
      {
        from: 'gateway',
        to: 'client',
        action: '201 Created',
        duration: 1,
        description: 'Signup complete! The user is now redirected to onboarding.',
        devDetails: {
          endpoint: 'client_response',
          method: 'POST',
          payload: {},
          response: { success: true, userId: 'u_999', redirect: '/onboarding' },
          headers: {},
          status: 201
        }
      }
    ]
  },
  payment: {
    id: 'payment',
    name: 'Process Payment',
    steps: [
      { from: 'client', to: 'gateway', action: 'POST /checkout', duration: 1, description: 'Sending card details securely to gateway.' },
      { from: 'gateway', to: 'logic', action: 'Process Order', duration: 1, description: 'Validating inventory and order total.' },
      { from: 'logic', to: 'db', action: 'Create Transaction', duration: 1.5, description: 'Recording pending transaction in DB.' },
      { from: 'db', to: 'logic', action: 'Success', duration: 0.5, description: 'DB confirms record creation.' },
      { from: 'logic', to: 'external', action: 'Stripe API', duration: 2.5, description: 'Communicating with external payment gateway.' },
      { from: 'external', to: 'logic', action: 'Charge Success', duration: 1, description: 'Provider confirms funds captured.' },
      { from: 'logic', to: 'gateway', action: '200 OK', duration: 0.5, description: 'Returning final status to gateway.' },
      { from: 'gateway', to: 'client', action: 'Payment Success', duration: 1, description: 'UI shows receipt to user.' }
    ]
  },
  fetch: {
    id: 'fetch',
    name: 'Fetch Dashboard',
    steps: [
      { from: 'client', to: 'gateway', action: 'GET /dashboard', duration: 1, description: 'Requesting protected data.' },
      { from: 'gateway', to: 'auth', action: 'Verify JWT', duration: 0.8, description: 'Checking session validity.' },
      { from: 'auth', to: 'gateway', action: 'Valid', duration: 0.5, description: 'Token is active.' },
      { from: 'gateway', to: 'logic', action: 'Fetch Data', duration: 1, description: 'Aggregating dashboard widgets.' },
      { from: 'logic', to: 'db', action: 'Query Aggregates', duration: 1.2, description: 'Summing analytics data.' },
      { from: 'db', to: 'logic', action: 'Results', duration: 0.8, description: 'DB returns JSON data set.' },
      { from: 'logic', to: 'gateway', action: 'Final JSON', duration: 0.7, description: 'Server formats the final payload.' },
      { from: 'gateway', to: 'client', action: 'Data Loaded', duration: 0.8, description: 'Dashboard updates in browser.' }
    ]
  }
};
