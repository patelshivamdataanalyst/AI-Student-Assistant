# AI Student Assistant - Database Schema Documentation

## Overview

This document describes the database schema for the AI Student Assistant project. The schema is implemented using Prisma ORM with PostgreSQL.

## Entity Relationship Diagram

```
┌─────────────┐      ┌──────────────────┐      ┌─────────────────┐
│    User     │      │   Conversation   │      │    Message      │
├─────────────┤      ├──────────────────┤      ├─────────────────┤
│ id (PK)     │      │ id (PK)          │      │ id (PK)         │
│ email (U)   │      │ userId (FK)      │      │ conversationId  │
│ name        │      │ title            │      │ (FK)            │
│ passwordHash│      │ status           │      │ userId (FK)     │
│ role        │────< │ createdAt        │      │ role            │
│ createdAt   │      │ updatedAt        │>──── │ content         │
│ updatedAt   │      └──────────────────┘      │ tokens          │
└─────────────┘                                │ metadata        │
                                               │ createdAt       │
                                               └─────────────────┘
                                                     │
                                                     │
┌─────────────┐      ┌──────────────────┐      ┌─────────────────┐
│   Session   │      │   Question       │      │   QuestionSet   │
├─────────────┤      ├─────────────────┤      ├─────────────────┤
│ id (PK)     │      │ id (PK)          │      │ id (PK)         │
│ userId (FK) │      │ topic            │      │ name            │
│ token (U)   │      │ question         │      │ description     │
│ expiresAt   │      │ options          │      │ topic           │
│ createdAt   │      │ correctAnswer    │      │ userId (FK)     │
└─────────────┘      │ difficulty       │      │ isPublic        │
                     │ tags             │      │ createdAt       │
                     └─────────────────┘      │ updatedAt       │
                                               └─────────────────┘
                                                     │
                                                     │
┌──────────────────┐      ┌──────────────────────┐      ┌─────────────────┐
│   Document       │      │   DocumentChunk      │      │ DocumentSummary │
├──────────────────┤      ├──────────────────────┤      ├─────────────────┤
│ id (PK)          │      │ id (PK)              │      │ id (PK)         │
│ userId (FK)      │      │ documentId (FK)      │      │ documentId (FK) │
│ title            │      │ content              │      │ summary         │
│ originalName     │      │ embedding            │      │ style           │
│ mimeType         │      │ chunkIndex           │      │ tokenCount      │
│ size             │      │ metadata             │      │ createdAt       │
│ storageUrl       │      │ createdAt            │      │ updatedAt       │
│ status           │      └──────────────────────┘      └─────────────────┘
│ createdAt        │
│ updatedAt        │
└──────────────────┘
                                                     │
                                                     │
┌──────────────────┐      ┌──────────────────────┐      ┌─────────────────┐
│   ChatContext    │      │   PracticeAttempt    │      │   StudyNote     │
├──────────────────┤      ├──────────────────────┤      ├─────────────────┤
│ id (PK)          │      │ id (PK)              │      │ id (PK)         │
│ sessionId (FK)   │      │ setId (FK)           │      │ userId (FK)     │
│ documentId (FK)  │      │ userId (FK)          │      │ title           │
│ createdAt        │      │ questionId (FK)      │      │ content         │
└──────────────────┘      │ userAnswer           │      │ sourceType      │
                          │ isCorrect            │      │ sourceId        │
                          │ timeSpent            │      │ createdAt       │
                          │ createdAt            │      │ updatedAt       │
                          └──────────────────────┘      └─────────────────┘
                                                                 │
                                                                 │
┌──────────────────────┐      ┌──────────────────────┐
│ StudyNoteSection     │      │  UserPreferences   │
├──────────────────────┤      ├────────────────────┤
│ id (PK)              │      │ id (PK)            │
│ noteId (FK)          │      │ userId (FK, U)     │
│ title                │      │ theme              │
│ content              │      │ language           │
│ order                │      │ emailNotifications │
│ createdAt            │      │ pushNotifications  │
│ updatedAt            │      │ aiModel            │
└──────────────────────┘      │ temperature        │
                              │ maxTokens          │
                              │ createdAt          │
                              │ updatedAt          │
                              └────────────────────┘
```

## Core Entities

### User
Stores user account information including authentication details and preferences.

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| id | String (cuid) | No | Primary key |
| email | String | No | Unique email address |
| name | String | No | User's display name |
| passwordHash | String | No | Hashed password |
| avatar | String | Yes | Profile image URL |
| role | UserRole | No | STUDENT, INSTRUCTOR, or ADMIN |
| emailVerified | DateTime | Yes | Email verification timestamp |
| createdAt | DateTime | No | Record creation time |
| updatedAt | DateTime | No | Last update time |

### Conversation
Represents a chat session between a user and the AI assistant.

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| id | String (cuid) | No | Primary key |
| userId | String | No | Foreign key to User |
| title | String | No | Conversation title |
| status | ConversationStatus | No | ACTIVE, ARCHIVED, or DELETED |
| createdAt | DateTime | No | Record creation time |
| updatedAt | DateTime | No | Last update time |

### Message
Individual messages within a conversation.

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| id | String (cuid) | No | Primary key |
| conversationId | String | No | Foreign key to Conversation |
| userId | String | Yes | Foreign key to User (optional for system messages) |
| role | MessageRole | No | USER, ASSISTANT, or SYSTEM |
| content | String | No | Message content |
| tokens | Integer | Yes | Token count for AI messages |
| metadata | Json | Yes | Additional metadata (tokens, model, tools_used) |
| createdAt | DateTime | No | Record creation time |

### Question
Practice questions generated by AI or created manually.

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| id | String (cuid) | No | Primary key |
| topic | String | No | Subject topic |
| question | String | No | Question text |
| options | String[] | No | Multiple choice options |
| correctAnswer | Integer | No | Index of correct option |
| explanation | String | Yes | Answer explanation |
| difficulty | QuestionDifficulty | No | EASY, MEDIUM, or HARD |
| tags | String[] | No | Topic tags (default: []) |
| createdAt | DateTime | No | Record creation time |
| updatedAt | DateTime | No | Last update time |

### Document
Uploaded documents for RAG and summarization.

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| id | String (cuid) | No | Primary key |
| userId | String | No | Foreign key to User |
| title | String | No | Document title |
| originalName | String | Yes | Original filename |
| mimeType | String | Yes | MIME type |
| size | Integer | Yes | File size in bytes |
| storageUrl | String | Yes | Storage location URL |
| status | DocStatus | No | PROCESSING, READY, or FAILED |
| source | String | Yes | Source of document |
| metadata | Json | Yes | Additional metadata |
| createdAt | DateTime | No | Record creation time |
| updatedAt | DateTime | No | Last update time |

### DocumentChunk
Chunks of documents used for vector search (RAG).

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| id | String (cuid) | No | Primary key |
| documentId | String | No | Foreign key to Document |
| content | String | No | Chunk text content |
| embedding | Vector(1536) | No | Vector embedding (pgvector) |
| metadata | Json | Yes | Chunk metadata |
| order | Integer | No | Chunk order in document |
| createdAt | DateTime | No | Record creation time |

### DocumentSummary
AI-generated summaries of documents.

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| id | String (cuid) | No | Primary key |
| documentId | String | No | Foreign key to Document |
| summary | String | No | Summary text |
| style | String | No | concise, detailed, or bullet-points |
| tokenCount | Integer | Yes | Token count of summary |
| createdAt | DateTime | No | Record creation time |
| updatedAt | DateTime | No | Last update time |

### PracticeAttempt
Records of student attempts on practice questions.

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| id | String (cuid) | No | Primary key |
| setId | String | No | Foreign key to QuestionSet |
| userId | String | No | Foreign key to User |
| questionId | String | No | Foreign key to Question |
| userAnswer | String | Yes | Student's answer |
| isCorrect | Boolean | No | Whether answer was correct |
| timeSpent | Integer | Yes | Time spent in seconds |
| createdAt | DateTime | No | Record creation time |

### StudyNote
User-created study notes.

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| id | String (cuid) | No | Primary key |
| userId | String | No | Foreign key to User |
| title | String | No | Note title |
| content | String | No | Note content |
| sourceType | SourceType | No | DOCUMENT, TOPIC, or MANUAL |
| sourceId | String | Yes | Source document ID or topic |
| createdAt | DateTime | No | Record creation time |
| updatedAt | DateTime | No | Last update time |

### StudyNoteSection
Sections within a study note.

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| id | String (cuid) | No | Primary key |
| noteId | String | No | Foreign key to StudyNote |
| title | String | No | Section title |
| content | String | No | Section content |
| order | Integer | No | Section order |
| createdAt | DateTime | No | Record creation time |
| updatedAt | DateTime | No | Last update time |

### UserPreferences
User-specific preferences and settings.

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| id | String (cuid) | No | Primary key |
| userId | String | No | Foreign key to User (unique) |
| theme | String | No | system, light, or dark |
| language | String | No | Language code (default: en) |
| emailNotifications | Boolean | No | Email notification enabled |
| pushNotifications | Boolean | No | Push notification enabled |
| aiModel | String | No | Preferred AI model |
| temperature | Float | No | AI sampling temperature |
| maxTokens | Integer | Yes | Maximum tokens per response |
| createdAt | DateTime | No | Record creation time |
| updatedAt | DateTime | No | Last update time |

## Enums

### UserRole
- STUDENT
- INSTRUCTOR
- ADMIN

### ConversationStatus
- ACTIVE
- ARCHIVED
- DELETED

### MessageRole
- USER
- ASSISTANT
- SYSTEM

### QuestionDifficulty
- EASY
- MEDIUM
- HARD

### DocStatus
- PROCESSING
- READY
- FAILED

### SourceType
- DOCUMENT
- TOPIC
- MANUAL

## Indexes

| Table | Columns | Type |
|-------|---------|------|
| User | email | Unique |
| Session | token | Unique |
| Conversation | userId | Index |
| Message | conversationId | Index |
| Message | userId | Index |
| Question | topic | Index |
| QuestionSet | userId | Index |
| QuestionSet | topic | Index |
| Document | userId | Index |
| Document | title | Index |
| DocumentChunk | documentId | Index |
| ChatContext | sessionId | Index |
| ChatContext | documentId | Index |
| DocumentSummary | documentId | Index |
| PracticeAttempt | setId | Index |
| PracticeAttempt | userId | Index |
| PracticeAttempt | questionId | Index |
| StudyNote | userId | Index |
| StudyNoteSection | noteId | Index |
| UserPreferences | userId | Unique |

## Migrations

Migrations are managed with Prisma Migrate. To create a new migration:

```bash
pnpm db:migrate
```

To reset the database (development only):

```bash
node scripts/reset-db.js
```

## Seed Data

The seed script creates sample users, conversations, messages, and questions for development and testing.

```bash
pnpm db:seed
```
