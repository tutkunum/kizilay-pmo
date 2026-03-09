# Docker Deploy Instructions - Kızılay PMO v2.0.0

## 🐳 Docker Deployment

### Quick Start with Docker Compose
```bash
# Build and run the application
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the application
docker-compose down
```

### Manual Docker Build
```bash
# Build the image
docker build -t kizilay-pmo:latest .

# Run the container
docker run -d -p 8080:80 --name kizilay-pmo-app kizilay-pmo:latest

# View logs
docker logs kizilay-pmo-app

# Stop the container
docker stop kizilay-pmo-app
docker rm kizilay-pmo-app
```

## 🚀 Production Deployment

### 1. Build the Application
```bash
# Ensure all dependencies are installed
npm install

# Build for production
npm run build

# Test the build locally
npm run preview
```

### 2. Docker Build
```bash
# Build with version tag
docker build -t kizilay-pmo:2.0.0 .

# Tag for registry
docker tag kizilay-pmo:2.0.0 your-registry/kizilay-pmo:2.0.0
```

### 3. Deploy Options

#### Docker Compose (Recommended)
```bash
# Production deployment
docker-compose -f docker-compose.yml up -d

# With environment file
docker-compose --env-file .env up -d
```

#### Docker Swarm
```bash
# Initialize swarm
docker swarm init

# Deploy stack
docker stack deploy -c docker-compose.yml kizilay-pmo
```

#### Kubernetes
```yaml
# k8s-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: kizilay-pmo
spec:
  replicas: 3
  selector:
    matchLabels:
      app: kizilay-pmo
  template:
    metadata:
      labels:
        app: kizilay-pmo
    spec:
      containers:
      - name: kizilay-pmo
        image: kizilay-pmo:2.0.0
        ports:
        - containerPort: 80
        env:
        - name: NODE_ENV
          value: "production"
---
apiVersion: v1
kind: Service
metadata:
  name: kizilay-pmo-service
spec:
  selector:
    app: kizilay-pmo
  ports:
  - port: 80
    targetPort: 80
  type: LoadBalancer
```

## 🌐 Cloud Platform Deployment

### Docker Hub
```bash
# Login to Docker Hub
docker login

# Push to registry
docker push your-username/kizilay-pmo:2.0.0
```

### AWS ECS
```bash
# Create ECR repository
aws ecr create-repository --repository-name kizilay-pmo

# Tag and push
docker tag kizilay-pmo:2.0.0 <aws-account-id>.dkr.ecr.<region>.amazonaws.com/kizilay-pmo:2.0.0
docker push <aws-account-id>.dkr.ecr.<region>.amazonaws.com/kizilay-pmo:2.0.0
```

### Google Cloud Run
```bash
# Build and tag
gcloud builds submit --tag gcr.io/PROJECT-ID/kizilay-pmo

# Deploy
gcloud run deploy --image gcr.io/PROJECT-ID/kizilay-pmo --platform managed
```

### Azure Container Instances
```bash
# Create resource group
az group create kizilay-pmo-rg --location eastus

# Deploy container
az container create \
  --resource-group kizilay-pmo-rg \
  --name kizilay-pmo \
  --image kizilay-pmo:2.0.0 \
  --dns-name-label kizilay-pmo \
  --ports 80
```

## 🔧 Environment Variables

Create `.env` file for production:
```bash
NODE_ENV=production
TZ=Europe/Istanbul
# Optional: Supabase configuration
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-key
```

## 📊 Monitoring & Health Checks

### Health Check
The container includes built-in health checks:
```bash
# Check container health
docker inspect --format='{{.State.Health.Status}}' kizilay-pmo-app

# View health logs
docker inspect --format='{{range .State.Health.Log}}{{.Output}}{{end}}' kizilay-pmo-app
```

### Monitoring
```bash
# Resource usage
docker stats kizilay-pmo-app

# Container information
docker inspect kizilay-pmo-app
```

## 🔒 Security Considerations

### Production Security
```yaml
# docker-compose.prod.yml
version: '3.8'
services:
  kizilay-pmo:
    image: kizilay-pmo:2.0.0
    restart: always
    security_opt:
      - no-new-privileges:true
    read_only: true
    tmpfs:
      - /tmp
    environment:
      - NODE_ENV=production
    networks:
      - kizilay-network
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M
```

## 📈 Performance Optimization

### Build Optimization
- Multi-stage build reduces image size
- Nginx serves static files efficiently
- Gzip compression enabled
- Long-term caching for assets

### Runtime Optimization
- Health checks for reliability
- Graceful shutdown support
- Resource limits configured
- Network isolation

## 🚀 Scaling

### Horizontal Scaling
```bash
# Scale with Docker Compose
docker-compose up -d --scale kizilay-pmo=3

# Use load balancer
docker-compose -f docker-compose.loadbalancer.yml up -d
```

### Vertical Scaling
```bash
# Resource limits in docker-compose.yml
deploy:
  resources:
    limits:
      cpus: '1.0'
      memory: 1G
    reservations:
      cpus: '0.5'
      memory: 512M
```

## 🛠️ Troubleshooting

### Common Issues
1. **Port conflicts**: Change port mapping in docker-compose.yml
2. **Build failures**: Check Node.js version compatibility
3. **Health check failures**: Ensure application starts properly
4. **Performance issues**: Check resource limits

### Debug Commands
```bash
# View container logs
docker logs kizilay-pmo-app

# Enter container shell
docker exec -it kizilay-pmo-app sh

# Inspect container
docker inspect kizilay-pmo-app

# Rebuild without cache
docker-compose build --no-cache
```

## 📱 Access Information

After deployment:
- **Local Docker**: http://localhost:8080
- **Remote Server**: http://your-server-ip:8080
- **Domain**: http://your-domain.com

## 🎯 Features Included

This Docker image includes:
- ✅ **CPM Analysis** - Critical Path Method
- ✅ **PERT Analysis** - 3-Point Estimation
- ✅ **Gantt Charts** - Timeline visualization
- ✅ **Network Diagrams** - Interactive React Flow
- ✅ **Resource Management** - 10 default resources
- ✅ **Cost Analysis** - Budget & ROI calculations
- ✅ **Export Functions** - Excel/PDF reports
- ✅ **Template System** - Custom project templates
- ✅ **Responsive Design** - Mobile friendly
- ✅ **Security Headers** - XSS protection
- ✅ **Performance Optimization** - Caching & compression

---

**🎉 Your Kızılay PMO application is now containerized and ready for production deployment!**
