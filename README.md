# School Management API
 
Node.js + TypeScript API for the teacher/student administrative assessment.
 
## Hosted API
 
Not deployed.
 
## Tech stack
 
- Node.js
- Express
- TypeScript
- Prisma
- MySQL
 
## Repository structure
 
```text
test-main/
├── prisma/
│   ├── migrations/              # Prisma migration history
│   └── schema.prisma            # Database schema
├── src/
│   ├── controllers/             # Request/response handlers
│   ├── routes/                  # API route definitions
│   ├── services/                # Business logic and DB orchestration
│   ├── utils/                   # Shared helpers and error classes
│   ├── validations/             # Joi request schemas
│   ├── app.ts                   # Express app setup
│   ├── prismaClient.ts          # Prisma client initialization
│   └── server.ts                # HTTP server entry point
├── eslint.config.js             # ESLint flat config
├── package.json                # Scripts and dependencies
├── prisma.config.ts            # Prisma CLI config
├── tsconfig.json               # TypeScript config
└── README.md                   # Project documentation
```
 
## Design choices
 
- **Express** was used to keep the API small and straightforward for the assessment.
- **TypeScript** was chosen for safer request handling and clearer service contracts.
- **Prisma** was used for schema management, migrations, and typed database access.
- **Layered structure** (`routes` → `controllers` → `services`) keeps HTTP concerns separate from business logic and improves maintainability.
- **Joi validation** is handled before service execution so invalid requests fail early with consistent messages.
- **Centralized error handling** keeps endpoint code cleaner and standardizes JSON error responses.
 
## API endpoints
 
Base path: `/api`
 
- `POST /register`
- `GET /commonstudents`
- `POST /suspend`
- `POST /retrievefornotifications`
 
## Prerequisites
 
- Node.js 20+
- npm
- MySQL database
 
## Environment variables
 
Create a `.env` file in the project root:
 
```env
PORT=8080
 
# Used by Prisma CLI / migrations
DATABASE_URL="mysql://root:password@localhost:3306/school_management"
 
# Used by the runtime Prisma adapter
DATABASE_HOST=localhost
DATABASE_USER=root
DATABASE_PASSWORD=password
DATABASE_NAME=school_management
```
 
## Run locally
 
1. Install dependencies
 
   `npm install`
 
2. Generate the Prisma client
 
   `npx prisma generate`
 
3. Apply database migrations
 
   `npx prisma migrate dev`
 
4. Start the API in development mode
 
   `npm run dev`
 
The server runs on `http://localhost:8080` by default.
 
## Available scripts
 
- `npm run dev` - start the development server
- `npm run build` - compile TypeScript to `dist/`
- `npm start` - run the compiled server
- `npm run lint` - run ESLint
 
## Example requests
 
### Register students
 
`POST /api/register`
 
```json
{
  "teacher": "teacherken@gmail.com",
  "students": [
    "studentjon@gmail.com",
    "studenthon@gmail.com"
  ]
}
```
 
### Get common students
 
`GET /api/commonstudents?teacher=teacherken%40gmail.com&teacher=teacherjoe%40gmail.com`
 
### Suspend a student
 
`POST /api/suspend`
 
```json
{
  "student": "studentmary@gmail.com"
}
```
 
### Retrieve notification recipients
 
`POST /api/retrievefornotifications`
 
```json
{
  "teacher": "teacherken@gmail.com",
  "notification": "Hello students! @studentagnes@gmail.com @studentmiche@gmail.com"
}
```
 
## Error response format
 
All error responses should return JSON in this shape:
 
```json
{
  "message": "Some meaningful error message"
}