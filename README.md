# AI Code Review

An AI-powered GitHub code review platform that analyzes pull requests using retrieval-augmented generation (RAG). It retrieves relevant repository context from Pinecone, asks Google Gemini to generate a structured review, and publishes the result as a GitHub pull-request comment.

## Features

- GitHub OAuth authentication
- Connect GitHub repositories and register pull-request webhooks
- Index repository text files in Pinecone
- Retrieve relevant code context using semantic search (RAG)
- Generate structured reviews with Google Gemini 2.5 Flash
- Process reviews asynchronously with Inngest
- Publish review comments to GitHub
- Store repositories and review history in PostgreSQL using Prisma
- Subscription and usage-limit integration with Polar

## Tech stack

Next.js, React, TypeScript, Better Auth, GitHub API/Octokit, Inngest, Google Gemini, Pinecone, PostgreSQL, Prisma, Polar, Tailwind CSS and shadcn/ui.

## Requirements

- Node.js compatible with the installed Next.js version
- npm
- PostgreSQL database
- GitHub OAuth app and GitHub webhook configuration
- Pinecone API key and index
- Google AI API key
- Inngest account or local Inngest Dev Server
- Polar credentials if testing subscription features

## Setup

1. Clone the repository.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy the example environment file:

   ```bash
   cp .env.example .env
   ```

4. Fill in the values in `.env`. Never commit the real `.env` file.
5. Configure the database and apply the Prisma schema/migrations as appropriate for this checkout.
6. Start the development server:

   ```bash
   npm run dev
   ```

7. Start the Inngest development server separately and point the app's Inngest integration to it.

## Environment variables

See `.env.example` for the variable names used by the application. Add valid credentials locally. Do not put API keys, OAuth secrets, database passwords, webhook secrets or access tokens in source control.

## How it works

### Repository indexing

When a user connects a GitHub repository, the application stores the repository and creates a webhook. An Inngest event starts repository indexing. Repository files are fetched through the GitHub API, text content is prepared, and records are upserted into a repository-specific Pinecone namespace.

### Pull-request review

When GitHub sends an `opened` or `synchronize` pull-request event, the webhook handler queues an Inngest job. The job fetches the pull-request metadata and diff, retrieves relevant codebase context from Pinecone, and passes the context and diff to Gemini. The generated review is posted to the pull request and saved in PostgreSQL.

## Important implementation notes

- Retrieval uses the pull-request title and description as its search query and retrieves a small set of matching records.
- Indexed file content is bounded before being sent to Pinecone; this is not a full compiler or static-analysis pipeline.
- The AI-generated review is advisory. Reviewers should validate suggestions before merging.
- Configure and validate GitHub webhook signatures before using this service in a production environment.
- Dashboard statistics and some UI values may be illustrative rather than live operational metrics.

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Security

Keep all credentials in environment variables. Use least-privilege OAuth scopes, protect webhook endpoints with signature verification, and rotate any credential that has ever been committed or shared publicly.

## License

No license is currently specified. Add a license file if you want others to have explicit permission to reuse, modify or distribute this project.
