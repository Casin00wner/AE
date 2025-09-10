# AE Productivity Agent - Deployment Guide

## Overview

This deployment guide covers the production-ready deployment of the AE Productivity Agent, a comprehensive AI-powered sales companion designed specifically for StackOne Account Executives.

## Architecture

The system is deployed using a containerized architecture with the following components:

- **Next.js Application**: Main agent interface and API
- **PostgreSQL**: Primary database for user data and analytics
- **Redis**: Caching and session management
- **Nginx**: Reverse proxy and load balancer
- **Prometheus**: Metrics collection and monitoring
- **Docker**: Containerization platform

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for development)
- PostgreSQL 15+ (if running locally)

### Environment Variables

Create a `.env.production` file with the following variables:

```bash
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/ae_productivity_agent
POSTGRES_USER=ae_agent
POSTGRES_PASSWORD=secure_password

# Authentication
NEXTAUTH_SECRET=your-super-secret-key-here
NEXTAUTH_URL=https://your-domain.com

# External APIs
STACKONE_API_KEY=your-stackone-api-key
ATTIO_API_KEY=your-attio-api-key
ZOOMINFO_API_KEY=your-zoominfo-api-key
COGNISM_API_KEY=your-cognism-api-key
APOLLO_API_KEY=your-apollo-api-key

# Monitoring (optional)
SLACK_WEBHOOK_URL=your-slack-webhook-for-alerts
```

### Deployment Steps

1. **Validate Integration**
   ```bash
   ./deployment/scripts/validate-integration.sh
   ```

2. **Build and Deploy**
   ```bash
   ./deployment/scripts/deploy.sh
   ```

3. **Verify Deployment**
   ```bash
   curl http://localhost:3000/api/health
   ```

## Success Criteria Validation

The deployment includes validation for all StackOne AE success criteria:

### ✅ AE can access contextual competitive intelligence directly in Attio deal pages
- **Component**: `AttioAgentWidget`
- **Integration**: Embedded in Attio CRM interface
- **Test**: Navigate to deal page, verify agent appears with contextual intelligence

### ✅ "Haterade" feature provides honest market feedback about StackOne's positioning
- **Component**: `HateradeDelivery`
- **Access**: Available in competitive intelligence tab
- **Test**: Request "Haterade" and verify unfiltered market feedback

### ✅ "Chop It Up" sessions effectively prepare AEs for Workday integration objections
- **Component**: `ChopItUpDashboard` with three personalities
- **Personalities**: Aunt Martha, Hockey Coach, TennJed
- **Test**: Start session, practice Workday objection handling

### ✅ Jonny Sales personality delivers authentic, engaging sales coaching
- **Component**: `PersonalitySelector` with Jonny Sales implementation
- **Features**: Signature mantras, Hunter S. Thompson influence, street-smart advice
- **Test**: Switch to Jonny Sales, verify authentic voice and encouraging tone

### ✅ GoLinks integration provides seamless access to internal resources
- **Component**: `ContextualGoLinksWidget`
- **Integration**: Dynamic go/ link creation and suggestions
- **Test**: Request resources, verify contextual go/ links provided

### ✅ System demonstrates measurable improvement in AE confidence and deal progression
- **Component**: `AnalyticsService` and `AdminDashboard`
- **Metrics**: Usage tracking, ROI correlation, progress measurement
- **Test**: Review analytics dashboard for engagement and performance metrics

## Monitoring and Observability

### Health Checks
- **Endpoint**: `/api/health`
- **Monitoring**: Automated health checks every 30 seconds
- **Alerts**: Configured for application, database, and external service failures

### Metrics Collection
- **Endpoint**: `/api/metrics`
- **Format**: Prometheus-compatible metrics
- **Dashboards**: Grafana dashboards for visualization

### Key Metrics Tracked
- Agent interaction success rate
- Response time percentiles
- User engagement levels
- External service health
- Database performance
- Error rates and types

### Alerting Rules
- Application downtime (> 1 minute)
- High error rate (> 10% over 5 minutes)
- High response time (95th percentile > 2 seconds)
- Database connectivity issues
- External service failures

## Security Considerations

### Authentication
- NextAuth.js with secure session management
- JWT tokens with proper expiration
- Role-based access control

### API Security
- Rate limiting on all endpoints
- Input validation and sanitization
- CORS configuration
- HTTPS enforcement

### Data Protection
- Encrypted database connections
- Secure environment variable handling
- PII anonymization in logs
- GDPR compliance features

## Performance Optimization

### Caching Strategy
- Redis for session data
- API response caching
- Static asset optimization
- Database query optimization

### Load Balancing
- Nginx reverse proxy
- Health check-based routing
- Graceful degradation
- Auto-scaling capabilities

## Troubleshooting

### Common Issues

1. **Agent not responding**
   - Check `/api/health` endpoint
   - Verify external API keys
   - Review application logs

2. **Database connection errors**
   - Verify DATABASE_URL format
   - Check PostgreSQL service status
   - Review connection pool settings

3. **External service failures**
   - Check API key validity
   - Verify network connectivity
   - Review rate limiting status

### Log Analysis
```bash
# View application logs
docker-compose logs app

# View database logs
docker-compose logs postgres

# View nginx logs
docker-compose logs nginx
```

### Performance Debugging
```bash
# Check metrics endpoint
curl http://localhost:3000/api/metrics

# Monitor resource usage
docker stats

# Database performance
docker exec -it postgres psql -U ae_agent -c "SELECT * FROM pg_stat_activity;"
```

## Backup and Recovery

### Database Backups
```bash
# Create backup
docker exec postgres pg_dump -U ae_agent ae_productivity_agent > backup.sql

# Restore backup
docker exec -i postgres psql -U ae_agent ae_productivity_agent < backup.sql
```

### Configuration Backups
- Environment variables
- Docker compose files
- Nginx configuration
- SSL certificates

## Scaling Considerations

### Horizontal Scaling
- Multiple application instances
- Load balancer configuration
- Session store externalization
- Database read replicas

### Vertical Scaling
- Resource allocation tuning
- Database optimization
- Cache size adjustment
- Connection pool sizing

## Next Steps After Successful Deployment

1. **Gather AE Feedback**
   - Monitor usage analytics
   - Collect user feedback
   - Identify improvement areas

2. **Prepare VP of Sales Demo**
   - ROI metrics compilation
   - Usage statistics dashboard
   - Success story documentation

3. **Create Founder Presentation**
   - Innovation highlights
   - Competitive advantage analysis
   - Expansion roadmap

4. **Plan Team Expansion**
   - Additional AE onboarding
   - Feature enhancement roadmap
   - Integration expansion

## Support and Maintenance

### Regular Maintenance Tasks
- Security updates
- Dependency updates
- Performance monitoring
- Backup verification

### Support Channels
- Internal documentation
- Runbook procedures
- Escalation protocols
- Emergency contacts

---

**Deployment Status**: ✅ Ready for Production
**Last Updated**: December 2024
**Version**: 1.0.0