# EcoSphere GCP Production Deployment Guide

This guide describes how to deploy the Premium Carbon Footprint Tracker to **Google Cloud Platform (GCP)** using either **GCP Cloud Run** (containerized serverless) or **GCP Firebase Hosting** (serverless CDN static hosting).

---

## Target 1: Google Cloud Run (Containerized Serverless)

GCP Cloud Run runs your application inside a managed container environment that automatically scales from zero to handle incoming requests.

### 1. Prerequisites & CLI Installation
Ensure you have the Google Cloud SDK installed. Run the login command:
```bash
gcloud auth login
```

### 2. Configure Your Project
Set the context to your targeted Google Cloud project ID:
```bash
# Create project if needed
gcloud projects create eco-sphere-project --name="EcoSphere Tracker"

# Set default project context
gcloud config set project eco-sphere-project
```

### 3. Enable Required APIs
Enable the container Registry, Cloud Build, and Cloud Run APIs:
```bash
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com
```

### 4. Create an Artifact Registry Repository
Create a Docker registry repository in your desired region:
```bash
gcloud artifacts repositories create eco-registry \
  --repository-format=docker \
  --location=us-central1 \
  --description="EcoSphere Docker Repository"
```

### 5. Deploy Directly from Local Source
Run this command from inside the `carbon-tracker` directory to build, push, and deploy to Cloud Run in one go:
```bash
gcloud run deploy carbon-tracker \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```
Once completed, the CLI will output a public URL (e.g., `https://carbon-tracker-x7qyhas-uc.a.run.app`).

---

## Target 2: GCP Firebase Hosting (Static Serverless Hosting)

For static client-side single page applications, Firebase Hosting is the fastest, lowest-latency, and most cost-effective hosting option on GCP.

### 1. Install Firebase CLI
```bash
npm install -g firebase-tools
```

### 2. Authenticate
```bash
firebase login
```

### 3. Initialize Firebase inside `carbon-tracker`
Run initialization command inside the directory:
```bash
firebase init hosting
```
- Select **Create a new project** or **Use an existing project**.
- Set the public directory to `.` (since the root folder contains our index files).
- Configure as a single-page app: **Yes**.
- Set up automatic builds with GitHub: **No** (unless you want GitHub actions).
- Overwrite existing `index.html`: **No** (type `n` to preserve our custom page).

### 4. Production Launch
Deploy the app directly:
```bash
firebase deploy
```
Your app is now live on `https://[PROJECT_ID].web.app` on GCP's Global CDN network.

---

## Target 3: Automated CI/CD Setup via Google Cloud Build

By leveraging the included `cloudbuild.yaml` file, you can set up automated CD (Continuous Deployment) triggers:

1. Connect your repository (GitHub/GitLab) to GCP:
   Go to the [Cloud Build Triggers Console](https://console.cloud.google.com/cloud-build/triggers).
2. Click **Create Trigger**:
   - **Name**: `deploy-carbon-tracker`
   - **Event**: Push to branch (e.g. `main`)
   - **Configuration**: `Cloud Build configuration file (yaml or json)`
   - **Location**: Repository
   - **Cloud Build file path**: `cloudbuild.yaml`
3. Click **Create**. Every commit to the branch will build and deploy the app on GCP automatically.
