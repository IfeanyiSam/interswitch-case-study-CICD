# Feature Branch CI/CD Pipeline with GitOps

## Overview
Enterprise CI/CD pipeline with feature branch validation, automated testing, security scanning, and GitOps deployments using GitHub Actions and ArgoCD.

## Pipeline Architecture

### Trigger Strategy
- **Pull Request**: Feature branch validation, testing, and pre-deployment build
- **Merged PR**: Build, push, and sequential GitOps deployments to all environments
- **Single Branch Strategy**: Only main branch with feature branches targeting main

### Enterprise Validation Strategy
**Branch Naming Conventions:**
- `feature/TICKET-123-description`
- `bugfix/TICKET-123-description`
- `hotfix/TICKET-123-description`
- `chore/TICKET-123-description`
- `docs/TICKET-123-description`
- `refactor/TICKET-123-description`

**Commit Message Deployment Tags:**
- `[deploy:dev]` - Deploy to dev environment only
- `[deploy:staging]` - Deploy to dev + staging environments
- `[deploy:production]` - Deploy to dev + staging + production environments

**Example Usage:**
```bash
# Dev testing only
git commit -m "feat: user authentication system [deploy:dev]"

# Ready for staging
git commit -m "fix: login validation bug [deploy:staging]"

# Production release
git commit -m "feat: critical security update [deploy:production]"
```

### GitOps Design
- **Separate Deployments Repository**: Updates `ifeanyisam/deployments` repo that ArgoCD monitors
- **Build Once, Deploy Everywhere**: Single Docker image deployed to dev → staging → production
- **Sequential Deployments**: Automatic progression through environments
- **Manual Production Gate**: Only production requires approval

## Pipeline Stages

### Stage 1: Enterprise Validation (PR Only)
- **Branch Name Validation**: Enforces enterprise naming conventions
- **Commit Message Validation**: Requires deployment tag (`[deploy:dev|staging|production]`)
- **Early Failure**: Prevents resource waste on invalid conventions
- **Deployment Intent**: Forces developers to declare deployment strategy upfront

### Stage 2: Code Quality & Testing (PR Only)
- **SAST Scanning**: SonarQube static code analysis
- **Unit Testing**: Node.js test suite execution
- **Dependency Security**: npm audit for vulnerable packages
- **Metrics Collection**: Pipeline performance tracking

### Stage 3: Pre-deployment Build (PR Only)
- **Docker Build**: Container image creation without registry push
- **Container Security**: Trivy vulnerability scanning
- **Security Gates**: Pipeline fails on HIGH/CRITICAL vulnerabilities
- **Auto-merge**: Successful validation triggers PR merge

### Stage 4: Build & Push (Merged PR Only)
- **Trigger**: Only when PR is merged to main
- **Docker Registry**: Versioned images pushed to Docker Hub
- **Image Tagging**: `${sha}-${run_number}` for unique identification

### Stage 5: Deploy to Dev (Automatic)
- **Deployment Repository**: Updates `argocd/dev/dev-values.yaml` in deployments repo
- **ArgoCD Sync**: Automatic deployment when values file changes
- **No Approval**: Automatic deployment after successful build

### Stage 6: Deploy to Staging (Automatic)
- **Sequential**: Runs after dev deployment completes
- **Deployment Repository**: Updates `argocd/staging/staging-values.yaml`
- **ArgoCD Sync**: Automatic deployment when values file changes

### Stage 7: Deploy to Production (Manual Approval)
- **Manual Gate**: Requires approval from @IfeanyiSam
- **Sequential**: Runs after staging deployment completes
- **Deployment Repository**: Updates `argocd/production/production-values.yaml`
- **ArgoCD Sync**: Automatic deployment after approval and values update 

## Security Implementation

### Multi-Layer Security Scanning
- **SAST**: SonarQube for code quality and security issues
- **Container Security**: Trivy for image vulnerabilities  
- **Dependency Scanning**: npm audit for package vulnerabilities

### Security Gates
- Pipeline fails on HIGH/CRITICAL vulnerabilities
- Manual approval gate for production deployments

## GitOps Deployment Strategy

### Separate Repository Pattern
- **Application Repo**: Contains source code and CI pipeline
- **Deployments Repo**: Contains ArgoCD configurations and values files
- **ArgoCD Monitoring**: Watches deployments repo for configuration changes
- **Sparse Checkout**: Pipeline only clones `argocd/` directory for efficiency

### Deployment Flow
1. **CI Pipeline**: Builds and pushes Docker image
2. **Values Update**: Updates image tag in deployments repository
3. **ArgoCD Sync**: Detects changes and deploys to Kubernetes
4. **Sequential Progression**: Dev → Staging → Production

### Rollback Strategy
- **Git-based Rollbacks**: Revert commits in deployments repository
- **ArgoCD UI**: One-click rollbacks to previous application versions
- **Image Rollback**: Update values files to previous image tags


## Observability & Monitoring

### Pipeline Metrics (Prometheus/Grafana)
- **Test Metrics**: Duration and status tracking
- **Build Metrics**: Duration, status, and image size
- **Deployment Metrics**: Duration and status per environment

### Notification System
- **Manual Approval**: GitHub issues for production deployment approval
- **Pipeline Status**: Built-in GitHub Actions notifications

## Tools & Technologies

### Core Pipeline
- **GitHub Actions**: CI/CD workflow orchestration
- **ArgoCD**: GitOps continuous deployment
- **Docker**: Containerization and artifact management
- **Docker Hub**: Container registry

### Security Tools
- **SonarQube**: Static Application Security Testing (SAST)
- **Trivy**: Container vulnerability scanning
- **npm audit**: Dependency vulnerability scanning

### Infrastructure
- **Helm**: Kubernetes application packaging
- **Kubernetes**: Container orchestration platform

## Repository Structure

### Application Repository (this repo)
```
case-study-1-cicd/
├── .github/workflows/cicd.yml    # GitHub Actions pipeline
├── app/                          # Node.js application
├── Dockerfile                    # Container build instructions
└── argocd/                       # ArgoCD configuration reference
    ├── dev/
    │   ├── application.yaml
    │   └── dev-values.yaml
    ├── staging/
    │   ├── application.yaml
    │   └── staging-values.yaml
    └── production/
        ├── application.yaml
        └── production-values.yaml
```

### Deployments Repository (ifeanyisam/deployments)
```
deployments/
└── argocd/
    ├── dev/
    │   ├── application.yaml      # ArgoCD application definition
    │   └── dev-values.yaml       # Environment-specific values
    ├── staging/
    │   ├── application.yaml
    │   └── staging-values.yaml
    └── production/
        ├── application.yaml
        └── production-values.yaml
```

## Developer Workflow

### 1. Create Feature Branch
```bash
git checkout -b feature/JIRA-123-user-dashboard
```

### 2. Make Changes and Commit with Deployment Tag
```bash
git commit -m "feat: user dashboard with analytics [deploy:dev]"
```

### 3. Create Pull Request
- Pipeline validates branch name and deployment tag
- Runs tests and security scans
- Auto-merges on success

### 4. Deployment Execution
- `[deploy:dev]` → Deploys to dev only
- `[deploy:staging]` → Deploys to dev + staging
- `[deploy:production]` → Deploys to dev + staging + production (with approval)

## Required Secrets
- `DOCKER_USERNAME`: Docker Hub username
- `DOCKER_PASSWORD`: Docker Hub password
- `GIT_TOKEN`: GitHub token with access to deployments repository
- `SONAR_TOKEN`: SonarQube authentication token
- `SONAR_HOST_URL`: SonarQube server URL
