export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Our Little Corner API',
    version: '1.0.0',
    description: 'Telugu-Hindi Language Exchange & Private Chat API',
  },
  servers: [
    { url: '/', description: 'Current host' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Check if the API is running',
        security: [],
        responses: { 200: { description: 'API is healthy' } },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Sign in and receive a JWT token',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['username', 'password'],
                properties: {
                  username: { type: 'string', example: 'telugu_partner' },
                  password: { type: 'string', example: 'ChangeMeTelugu123!' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Returns JWT token and user profile' },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/api/users/me': {
      get: {
        tags: ['Users'],
        summary: 'Get current logged-in user profile and settings',
        responses: { 200: { description: 'User profile' } },
      },
    },
    '/api/users/profile': {
      put: {
        tags: ['Users'],
        summary: 'Update user profile',
        responses: { 200: { description: 'Updated profile' } },
      },
    },
    '/api/users/settings': {
      put: {
        tags: ['Users'],
        summary: 'Update user theme, dark mode, and notification settings',
        responses: { 204: { description: 'Settings updated' } },
      },
    },
    '/api/chat/conversations': {
      get: {
        tags: ['Chat'],
        summary: 'List private conversations with partner status and unread counts',
        responses: { 200: { description: 'List of conversations' } },
      },
    },
    '/api/chat/conversations/{conversationId}/messages': {
      get: {
        tags: ['Chat'],
        summary: 'Get paginated messages for a conversation',
        parameters: [
          { name: 'conversationId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'pageSize', in: 'query', schema: { type: 'integer', default: 30 } },
        ],
        responses: { 200: { description: 'Paginated messages' } },
      },
    },
    '/api/messages': {
      post: {
        tags: ['Messages'],
        summary: 'Send a message and broadcast via Socket.io',
        responses: { 200: { description: 'Created message' } },
      },
    },
    '/api/vocabulary': {
      get: {
        tags: ['Vocabulary'],
        summary: 'Get Telugu or Hindi vocabulary list',
        parameters: [{ name: 'language', in: 'query', schema: { type: 'string', enum: ['telugu', 'hindi'] } }],
        responses: { 200: { description: 'Vocabulary list' } },
      },
      post: {
        tags: ['Vocabulary'],
        summary: 'Add a new vocabulary word',
        responses: { 200: { description: 'Created vocabulary item' } },
      },
    },
    '/api/vocabulary/word-of-the-day': {
      get: {
        tags: ['Vocabulary'],
        summary: 'Get today’s Telugu and Hindi Word of the Day',
        responses: { 200: { description: 'Word of the Day pair' } },
      },
    },
    '/api/quiz/daily': {
      get: {
        tags: ['Quiz'],
        summary: 'Get today’s language challenge',
        responses: { 200: { description: 'Challenge with questions' } },
      },
    },
    '/api/daily-questions/today': {
      get: {
        tags: ['Daily Questions'],
        summary: 'Get today’s daily question and answers',
        responses: { 200: { description: 'Question and answers' } },
      },
    },
    '/api/surprises': {
      get: {
        tags: ['Surprises'],
        summary: 'Get all surprise messages',
        responses: { 200: { description: 'List of surprises' } },
      },
    },
    '/api/memories': {
      get: {
        tags: ['Memories'],
        summary: 'Get all shared memories',
        responses: { 200: { description: 'List of memories' } },
      },
    },
    '/api/translate': {
      post: {
        tags: ['Translation'],
        summary: 'Translate text between Telugu, Hindi, and English',
        responses: { 200: { description: 'Translated text' } },
      },
    },
  },
};
