# Internship Board API

A REST API for managing internship opportunities, built using **Node.js, Express.js and SQLite**. The API supports searching, filtering, pagination and complete CRUD operations with consistent JSON responses.

## Features

- RESTful API built with Express.js.
- Persistent data storage using SQLite.
- Search internships by title and skills.
- Filter internships by domain and work mode.
- Pagination with configurable page size.
- Get internship details by ID.
- Create, update and delete internship records.
- Input validation and meaningful HTTP status codes.
- Consistent JSON success and error response formats.
- Automated API tests using Node.js test runner.

## Technology Stack

- Node.js (22.13 or newer)
- Express.js
- SQLite (`node:sqlite`)
- JavaScript
- Node.js built-in test runner

## Run Locally

### Prerequisites

Install Node.js version 22.13 or newer.

Check your installed versions:

```bash
node --version
npm --version
```

### Installation

Clone the repository and navigate to the project directory.

Install dependencies:

```bash
npm install
```

Seed the SQLite database:

```bash
npm run seed
```

Start the API server:

```bash
npm start
```

The API will be available at:

`http://localhost:4000`

Health check:

`http://localhost:4000/api/health`

## Run Tests

Execute the automated test suite:

```bash
npm test
```

### Test Results

- Total tests: 13
- Passed: 13
- Failed: 0
- Skipped: 0

All 13 automated API tests passed successfully.

## API Endpoints

Base URL: `/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API health |
| GET | `/internships` | Get all internships |
| GET | `/internships/:id` | Get an internship by ID |
| POST | `/internships` | Create an internship |
| PATCH | `/internships/:id` | Update an internship |
| DELETE | `/internships/:id` | Delete an internship |

## Search, Filters and Pagination

The internship listing endpoint supports:

- `q` – Search by internship title or skills.
- `domain` – Filter by internship domain.
- `mode` – Filter by work mode.
- `page` – Select page number.
- `pageSize` – Number of records per page (maximum 50).

Example:

```http
GET /api/internships?q=developer&mode=Remote&page=1&pageSize=10
```

## Response Format

### Success Response

```json
{
  "status": "ok",
  "data": [],
  "pagination": {
    "page": 1,
    "pageSize": 10,
    "total": 24,
    "totalPages": 3
  }
}
```

### Error Response

```json
{
  "status": "error",
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Some fields are not valid"
  }
}
```

## HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 204 | Resource deleted |
| 400 | Invalid request or validation error |
| 404 | Resource not found |
| 409 | Duplicate internship ID |
| 413 | Request body too large |
| 500 | Internal server error |

## Project Structure

```text
├── data/
│   └── internships.json
├── db/
│   └── schema.sql
├── src/
│   ├── app.js
│   ├── db.js
│   ├── server.js
│   └── validate.js
├── test/
│   └── api.test.js
├── requests.http
├── curl_examples.sh
├── api_contract.md
├── package.json
└── README.md
```

## Decisions and Future Improvements

- Used SQLite for lightweight and persistent data storage without requiring a separate database server.
- Used prepared SQL statements to handle user input safely.
- Implemented a consistent JSON response envelope for predictable API responses.
- Added validation to prevent invalid internship records.
- Used pagination to make listing records more manageable.
- Added automated tests to verify API behaviour and error handling.

### Future Improvements

- Add authentication and role-based access.
- Add API documentation using Swagger.
- Deploy the API to a cloud hosting platform.
- Add more advanced search and sorting options.

## Author

Developed as part of the EdVyro Full Stack Development Internship.