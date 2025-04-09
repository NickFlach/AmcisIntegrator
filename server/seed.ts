import { db } from './db';
import { users, projects, codebases, conflicts, dependencies } from '@shared/schema';

async function seed() {
  console.log('Seeding database...');

  // Check if users table is empty
  const existingUsers = await db.select().from(users);
  if (existingUsers.length > 0) {
    console.log('Database already seeded. Skipping...');
    return;
  }

  // Create a default user
  const [user] = await db.insert(users).values({
    username: 'johndoe',
    password: 'password123',
    email: 'john@example.com',
    githubUsername: 'johndoe',
    githubToken: ''
  }).returning();

  console.log('Created user:', user);

  // Create a demo project
  const [project] = await db.insert(projects).values({
    name: 'Web E-Commerce Integration',
    description: 'Integration of 3 codebases: front-end, payment API, and admin dashboard',
    userId: user.id
  }).returning();

  console.log('Created project:', project);

  // Create demo codebases
  const [frontend] = await db.insert(codebases).values({
    projectId: project.id,
    name: 'Frontend Codebase',
    language: 'JavaScript',
    repositoryUrl: 'https://github.com/johndoe/frontend',
    branch: 'main'
  }).returning();

  const [paymentApi] = await db.insert(codebases).values({
    projectId: project.id,
    name: 'Payment API Codebase',
    language: 'JavaScript',
    repositoryUrl: 'https://github.com/johndoe/payment-api',
    branch: 'main'
  }).returning();

  const [adminDashboard] = await db.insert(codebases).values({
    projectId: project.id,
    name: 'Admin Dashboard Codebase',
    language: 'Python',
    repositoryUrl: 'https://github.com/johndoe/admin-dashboard',
    branch: 'main'
  }).returning();

  console.log('Created codebases:', [frontend, paymentApi, adminDashboard]);

  // Create demo conflicts
  const [conflict1] = await db.insert(conflicts).values({
    projectId: project.id,
    type: 'function',
    name: 'processPayment()',
    codebase1Id: frontend.id,
    codebase2Id: paymentApi.id,
    file1Path: 'payment-service.js',
    file2Path: 'checkout-api.js',
    code1: `function processPayment(paymentDetails) {
  // Validate payment information
  if (!validateCard(paymentDetails.card)) {
    return { success: false, error: "Invalid card" };
  }
  
  // Process the payment
  const result = api.submitPayment(paymentDetails);
  
  // Return transaction result
  return { 
    success: result.status === "approved",
    transactionId: result.id
  };
}`,
    code2: `function processPayment(payment) {
  // Security verification
  const verified = securityUtils.verifyRequest(payment);
  if (!verified) {
    throw new SecurityException("Verification failed");
  }
  
  // Send to payment processor
  const response = gateway.processPayment({
    amount: payment.amount,
    currency: payment.currency,
    cardToken: payment.token
  });
  
  return {
    success: response.approved,
    reference: response.reference
  };
}`,
    status: 'pending',
    priority: 'high',
    suggestedCode: `function processFrontendPayment(paymentDetails) {
  // Validate payment information
  if (!validateCard(paymentDetails.card)) {
    return { success: false, error: "Invalid card" };
  }
  
  // Process the payment
  const result = api.submitPayment(paymentDetails);
  
  // Return transaction result
  return { 
    success: result.status === "approved",
    transactionId: result.id
  };
}`
  }).returning();

  const [conflict2] = await db.insert(conflicts).values({
    projectId: project.id,
    type: 'class',
    name: 'User',
    codebase1Id: adminDashboard.id,
    codebase2Id: paymentApi.id,
    file1Path: 'admin/models.py',
    file2Path: 'api/users.py',
    code1: `class User:
    def __init__(self, id, username, email, is_admin=False):
        self.id = id
        self.username = username
        self.email = email
        self.is_admin = is_admin
        
    def has_permission(self, permission):
        if self.is_admin:
            return True
        # Check specific permissions
        return False`,
    code2: `class User:
    def __init__(self, user_id, name, email, role="user"):
        self.user_id = user_id
        self.name = name
        self.email = email
        self.role = role
        self.created_at = datetime.now()
    
    def to_dict(self):
        return {
            "id": self.user_id,
            "name": self.name,
            "email": self.email,
            "role": self.role
        }`,
    status: 'resolved',
    resolution: 'merge',
    resolvedAt: new Date(),
    priority: 'medium',
    suggestedCode: `class User:
    """Base user class with merged functionality from both codebases"""
    def __init__(self, user_id, username, email, role="user", is_admin=False):
        self.user_id = user_id
        self.username = username
        self.email = email
        self.role = role
        self.is_admin = is_admin
        self.created_at = datetime.now()
    
    def has_permission(self, permission):
        if self.is_admin:
            return True
        # Check specific permissions
        return False
        
    def to_dict(self):
        return {
            "id": self.user_id,
            "name": self.username,
            "email": self.email,
            "role": self.role
        }`
  }).returning();

  console.log('Created conflicts:', [conflict1, conflict2]);

  // Create demo dependencies
  await db.insert(dependencies).values([
    {
      projectId: project.id,
      codebaseId: frontend.id,
      name: 'react',
      version: '16.8.0',
      packageManager: 'npm',
      status: 'conflicted'
    },
    {
      projectId: project.id,
      codebaseId: adminDashboard.id,
      name: 'react',
      version: '18.2.0',
      packageManager: 'npm',
      status: 'conflicted'
    },
    {
      projectId: project.id,
      codebaseId: frontend.id,
      name: 'axios',
      version: '0.21.0',
      packageManager: 'npm',
      status: 'conflicted'
    },
    {
      projectId: project.id,
      codebaseId: paymentApi.id,
      name: 'axios',
      version: '1.0.0',
      packageManager: 'npm',
      status: 'conflicted'
    },
    {
      projectId: project.id,
      codebaseId: paymentApi.id,
      name: 'django',
      version: '3.2.0',
      packageManager: 'pip',
      status: 'conflicted'
    },
    {
      projectId: project.id,
      codebaseId: adminDashboard.id,
      name: 'django',
      version: '4.1.0',
      packageManager: 'pip',
      status: 'conflicted'
    }
  ]);

  console.log('Created dependencies');
  console.log('Seeding complete!');
}

// Execute the seed function
seed()
  .catch(e => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });