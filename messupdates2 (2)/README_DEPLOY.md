# Deployment Setup Guide

This project is configured for automatic deployment to Firebase Hosting using GitHub Actions.

## 1. Setup Firebase Service Account

1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Select your project.
3. Navigate to **Project Settings** > **Service accounts**.
4. Click **Generate new private key**.
5. Open the downloaded JSON file and copy its entire content.

## 2. Configure GitHub Secrets

1. Go to your GitHub repository.
2. Navigate to **Settings** > **Secrets and variables** > **Actions**.
3. Click **New repository secret**.
4. Add the following secrets:

| Name | Value |
|------|-------|
| `FIREBASE_SERVICE_ACCOUNT` | Paste the entire content of the JSON file you downloaded. |
| `FIREBASE_PROJECT` | The Project ID found in your Firebase Project Settings (e.g., `mess-manager-pro`). |

## 3. Verify Deployment

### Preview Deployment
1. Create a Pull Request (PR) against the `main` branch.
2. The `Deploy to Firebase Hosting on PR` action will run automatically.
3. Once finished, a comment will be posted on the PR with a **Preview URL** to test your changes.

### Live Deployment
1. Merge the PR into `main` (or push directly to `main`).
2. The `Deploy to Firebase Hosting on Merge` action will run.
3. Once finished, your changes will be live at your default Firebase Hosting URL (e.g., `https://your-project.web.app`).
