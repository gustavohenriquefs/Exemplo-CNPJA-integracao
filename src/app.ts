import express, { Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { config } from './config';
import { redisClient } from './config/redis';
import { swaggerSpec } from './config/swagger';
import routes from './routes';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import { globalRateLimiter } from './middleware/rateLimit.middleware';
import { requestLogger } from './middleware/validation.middleware';

class App {
  public app: Application;

  constructor() {
    this.app = express();
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddlewares(): void {
    // Security - Ajuste para permitir Swagger
    this.app.use(
      helmet({
        contentSecurityPolicy: false, // Desabilita CSP para Swagger funcionar
      })
    );
    
    // CORS
    this.app.use(cors({
      origin: config.nodeEnv === 'production' 
        ? ['https://yourdomain.com'] // Adicione seus domínios permitidos
        : '*',
      credentials: true,
    }));

    // Compression
    this.app.use(compression());

    // Body parser
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    // Logging
    if (config.nodeEnv === 'development') {
      this.app.use(morgan('dev'));
    } else {
      this.app.use(morgan('combined'));
    }

    // Custom request logger
    this.app.use(requestLogger);

    // Rate limiting
    this.app.use(globalRateLimiter);
  }

  private initializeRoutes(): void {
    // Swagger Documentation
    this.app.use(
      '/api-docs',
      swaggerUi.serve,
      swaggerUi.setup(swaggerSpec, {
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: 'API CNPJ - Documentação',
      })
    );

    // Redirect root to API docs
    this.app.get('/', (req, res) => {
      res.redirect('/api-docs');
    });

    // API routes
    this.app.use('/api', routes);
  }

  private initializeErrorHandling(): void {
    // 404 handler
    this.app.use(notFoundHandler);

    // Global error handler
    this.app.use(errorHandler);
  }

  public async start(): Promise<void> {
    try {
      // Conecta ao Redis
      console.log('Connecting to Redis...');
      await redisClient.connect();
      console.log('✓ Redis connected successfully');

      // Inicia o servidor
      const port = config.port;
      this.app.listen(port, () => {
        console.log(`✓ Server running on port ${port}`);
        console.log(`✓ Environment: ${config.nodeEnv}`);
        console.log(`✓ API URL: http://localhost:${port}/api`);
        console.log(`✓ API Docs: http://localhost:${port}/api-docs`);
        console.log(`✓ Health check: http://localhost:${port}/api/health`);
      });
    } catch (error) {
      console.error('Error starting application:', error);
      process.exit(1);
    }
  }

  public async stop(): Promise<void> {
    try {
      await redisClient.disconnect();
      console.log('✓ Redis disconnected');
      console.log('✓ Server stopped');
    } catch (error) {
      console.error('Error stopping application:', error);
    }
  }
}

export default App;
