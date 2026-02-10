# Postman API Guide for NexusDash

This guide explains how to connect to the NexusDash API using Postman.

## 1. Environment Setup

1.  Open Postman.
2.  Create a new collection named `NexusDash`.
3.  Create a new environment (e.g., `NexusDash Local`) and add a variable:
    -   `URL`: `http://localhost:5000/api`

## 2. Authentication (One-Time Setup)

Most endpoints require a Jason Web Token (JWT). You need to login to get this token.

### Login Request
-   **Method**: `POST`
-   **URL**: `{{URL}}/auth/login`
-   **Body** (raw JSON):
    ```json
    {
      "email": "admin@example.com",
      "password": "123456"
    }
    ```
-   **Test Script**: Add this to the "Tests" tab to automatically save the token:
    ```javascript
    var jsonData = pm.response.json();
    pm.environment.set("token", jsonData.token);
    ```

## 3. Using the Token

For all subsequent requests (except login/register), you must send the token.
-   Go to the **Authorization** tab of the request (or the Collection to apply to all).
-   Type: `Bearer Token`
-   Token: `{{token}}`

## 4. Available Endpoints

### Auth
-   **Register User**: `POST {{URL}}/auth/register`
-   **Login**: `POST {{URL}}/auth/login`

### Dashboard Data (Role Based)
-   **Get Dashboard**: `GET {{URL}}/dashboard` (Requires Auth)

### Admin Routes (Requires Admin Token)
-   **Get All Users**: `GET {{URL}}/admin/users`
-   **Create User**: `POST {{URL}}/admin/create-user`
-   **Create Project**: `POST {{URL}}/admin/create-project`

### Lead Routes (Requires Lead Token)
-   **Get Projects**: `GET {{URL}}/lead/projects`
-   **Create Task**: `POST {{URL}}/lead/create-task`

### User Routes (Requires Auth)
-   **Get My Tasks**: `GET {{URL}}/user/tasks`
-   **Update Profile**: `PUT {{URL}}/user/profile`

## 5. Sample Data to Test

**Admin User**: `admin@example.com` / `123456`
**Project Manager**: `pm@example.com` / `123456`
**Team Lead**: `lead@example.com` / `123456`
**Team Member**: `member1@example.com` / `123456`
