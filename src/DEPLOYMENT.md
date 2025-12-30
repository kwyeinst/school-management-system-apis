# Migration & Deployment Guide

## Database Migrations

### Initial Setup

1. **Generate Prisma Client**
   ```bash
   npx prisma generate
   ```

2. **Create Initial Migration**
   ```bash
   npx prisma migrate dev --name init
   ```

3. **Apply Migrations in Production**
   ```bash
   npx prisma migrate deploy
   ```

### Adding New Features

When adding new models or fields:

```bash
# 1. Update schema.prisma
# 2. Create migration
npx prisma migrate dev --name descriptive_name

# 3. Review migration in prisma/migrations/
# 4. Test thoroughly
# 5. Apply to production
npx prisma migrate deploy
```

## Deployment Checklist

### Pre-Deployment

- [ ] Run all tests: `npm run test`
- [ ] Check test coverage: `npm run test:cov`
- [ ] Run linter: `npm run lint`
- [ ] Update environment variables
- [ ] Review security settings
- [ ] Backup database
- [ ] Update documentation

### Environment Variables for Production

```env
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://prod_user:secure_password@prod_host:5432/school_db
JWT_SECRET=very-long-random-secure-production-secret-min-32-chars
JWT_REFRESH_SECRET=another-very-long-random-secure-production-secret
JWT_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d
ALLOWED_ORIGINS=https://your-frontend-domain.com,https://app.your-domain.com
THROTTLE_TTL=60
THROTTLE_LIMIT=100
```

### Deployment Steps

1. **Build the Application**
   ```bash
   npm run build
   ```

2. **Install Production Dependencies**
   ```bash
   npm ci --only=production
   ```

3. **Generate Prisma Client**
   ```bash
   npx prisma generate
   ```

4. **Run Migrations**
   ```bash
   npx prisma migrate deploy
   ```

5. **Start Application**
   ```bash
   npm run start:prod
   ```

### Using PM2 (Recommended)

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start dist/main.js --name school-api

# Save process list
pm2 save

# Set up auto-restart on reboot
pm2 startup
```

### Docker Deployment

```bash
# Build image
docker build -t school-management-api .

# Run container
docker run -d \
  --name school-api \
  -p 3000:3000 \
  --env-file .env.production \
  school-management-api

# With docker-compose
docker-compose up -d
```

### Example docker-compose.yml

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: school_user
      POSTGRES_PASSWORD: secure_password
      POSTGRES_DB: school_management
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://school_user:secure_password@postgres:5432/school_management
    depends_on:
      - postgres
    restart: unless-stopped

volumes:
  postgres_data:
```

## Post-Deployment

### Monitoring

1. **Health Check**
   ```bash
   curl https://your-api-domain.com/health
   ```

2. **Monitor Logs**
   ```bash
   # PM2
   pm2 logs school-api

   # Docker
   docker logs -f school-api
   ```

3. **Set Up Alerts**
   - Database connection failures
   - High error rates
   - Memory/CPU usage
   - Disk space

### Backup Strategy

1. **Database Backups**
   ```bash
   # Daily backup script
   pg_dump -h localhost -U school_user school_management > backup_$(date +%Y%m%d).sql
   ```

2. **Automated Backups**
   - Set up cron job for daily backups
   - Store backups in secure location
   - Test restore procedure regularly

### Performance Monitoring

1. **Database Optimization**
   ```sql
   -- Check slow queries
   SELECT query, mean_time, calls 
   FROM pg_stat_statements 
   ORDER BY mean_time DESC 
   LIMIT 10;

   -- Check index usage
   SELECT schemaname, tablename, indexname, idx_scan 
   FROM pg_stat_user_indexes 
   ORDER BY idx_scan;
   ```

2. **Application Metrics**
   - Response time monitoring
   - Error rate tracking
   - Memory usage
   - CPU utilization

## Rollback Procedure

If deployment fails:

1. **Stop Application**
   ```bash
   pm2 stop school-api
   # or
   docker stop school-api
   ```

2. **Rollback Database**
   ```bash
   # Restore from backup
   psql -h localhost -U school_user school_management < backup_YYYYMMDD.sql
   ```

3. **Deploy Previous Version**
   ```bash
   git checkout previous-stable-tag
   npm install
   npm run build
   npx prisma migrate deploy
   pm2 restart school-api
   ```

## Security Hardening

### Production Checklist

- [ ] Use HTTPS/TLS certificates
- [ ] Enable firewall rules
- [ ] Restrict database access
- [ ] Use strong passwords
- [ ] Enable rate limiting
- [ ] Set up DDoS protection
- [ ] Regular security updates
- [ ] Monitor for vulnerabilities
- [ ] Implement audit logging
- [ ] Use secrets management (AWS Secrets Manager, HashiCorp Vault)

### Nginx Configuration Example

```nginx
server {
    listen 80;
    server_name api.your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.your-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Scaling Considerations

### Horizontal Scaling

- Use load balancer (Nginx, AWS ALB)
- Implement session management (Redis)
- Database connection pooling
- Stateless application design

### Vertical Scaling

- Monitor resource usage
- Optimize database queries
- Implement caching
- Use CDN for static assets

## Maintenance

### Regular Tasks

**Daily:**
- Check error logs
- Monitor health endpoints
- Verify backups

**Weekly:**
- Review performance metrics
- Check disk space
- Update dependencies (security patches)

**Monthly:**
- Database maintenance (VACUUM, ANALYZE)
- Review and rotate logs
- Security audit
- Performance optimization

### Database Maintenance

```sql
-- Vacuum and analyze
VACUUM ANALYZE;

-- Check database size
SELECT pg_size_pretty(pg_database_size('school_management'));

-- Check table sizes
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

## Troubleshooting

### Common Issues

**Issue: Database Connection Timeout**
- Check DATABASE_URL
- Verify network connectivity
- Check database server status
- Review connection pool settings

**Issue: High Memory Usage**
- Check for memory leaks
- Review query efficiency
- Adjust Node.js heap size
- Monitor long-running processes

**Issue: Slow API Response**
- Enable query logging
- Add database indexes
- Implement caching
- Optimize N+1 queries

### Debug Mode

```bash
# Enable debug logging
NODE_ENV=development npm run start:dev

# Check Prisma queries
DEBUG=prisma:query npm run start:dev
```

## Support & Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs)

---

For questions or issues, please contact the development team or open an issue on GitHub.
