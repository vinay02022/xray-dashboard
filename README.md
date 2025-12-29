# X-Ray Decision Debugging System

A lightweight library and dashboard for debugging multi-step, non-deterministic algorithmic pipelines. X-Ray answers the question: **"Why did the system make this decision?"**

## What It Does

Traditional distributed tracing tells you *what* happened. X-Ray tells you *why* a particular decision was made.

| Aspect | Traditional Tracing | X-Ray |
|--------|---------------------|-------|
| Focus | Performance & flow | Decision reasoning |
| Data | Spans, timing | Candidates, filters, selection logic |
| Question | "What happened?" | "Why this output?" |

## Quick Start

```bash
# Install dependencies
npm install

# Run the development server
npm run dev

# Open http://localhost:3000
```

Click "Run Demo Pipeline" to generate an X-Ray session and see the system in action.

## Architecture

```
/src
  /app                      # Next.js App Router pages
    /api                    # API routes
      /sessions             # GET sessions list, GET single session
      /demo/run             # POST to run demo pipeline
    /sessions/[id]          # Session detail page
    page.tsx                # Sessions list page
  /lib
    /xray                   # X-Ray SDK
      types.ts              # TypeScript types
      store.ts              # In-memory session storage
      XRaySession.ts        # Main SDK class
      index.ts              # Public exports
    /demo
      mockData.ts           # Mock product data
      competitorPipeline.ts # Demo pipeline
  /components               # React components
    JsonViewer.tsx          # Syntax-highlighted JSON display
    SessionCard.tsx         # Session list item
    StepCard.tsx            # Step visualization
    FilterEvaluations.tsx   # Filter results display
```

## X-Ray SDK Usage

The SDK is general-purpose and can be used in any multi-step decision pipeline:

```typescript
import { XRaySession } from '@/lib/xray';

// Create a new session
const session = new XRaySession({ name: "my_pipeline" });

// Log a step with input, output, and reasoning
session.logStep({
  name: "step_name",
  input: { query: "example input" },
  output: { results: ["result1", "result2"] },
  reasoning: "Selected top 2 results based on relevance score",
  metadata: { count: 2, threshold: 0.8 }
});

// Mark session complete
session.finish();
```

### API Reference

**XRaySession**

| Method | Description |
|--------|-------------|
| `constructor({ name, id? })` | Create a new session |
| `logStep(step)` | Log a decision step, returns step ID |
| `startStep(name, input)` | Start a step for duration tracking |
| `endStep(stepId, output, reasoning?, metadata?)` | End a step with results |
| `updateStep(stepId, updates)` | Update an existing step |
| `finish()` | Mark session complete, save to store |
| `fail(error)` | Mark session as failed with error message |
| `getData()` | Get current session data |
| `getId()` | Get session ID |

**Step Structure**

```typescript
{
  name: string;           // Step identifier
  input: Record<string, any>;   // Input data
  output?: Record<string, any>; // Output data
  reasoning?: string;     // Human-readable explanation
  metadata?: Record<string, any>; // Additional context
}
```

## Demo Pipeline

The included demo simulates an Amazon competitor product selection pipeline:

1. **Keyword Generation** - Extract search keywords from product title/category (simulated LLM)
2. **Candidate Search** - Find potential competitor products (mock API)
3. **Apply Filters** - Filter by price, rating, reviews with detailed pass/fail reasoning
4. **Rank & Select** - Score and select the best competitor

Each step captures rich decision context, making it easy to debug why a particular product was selected or rejected.

## Dashboard Features

### Sessions List
- View all X-Ray sessions
- See session name, status, step count
- Click to view details

### Session Detail
- Vertical timeline of decision steps
- Expandable step cards with:
  - Reasoning (highlighted prominently)
  - Input/Output JSON with syntax highlighting
  - Metadata
- Special filter evaluation view showing pass/fail for each product

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/sessions` | GET | List all sessions |
| `/api/sessions/[id]` | GET | Get single session |
| `/api/sessions/[id]` | DELETE | Delete a session |
| `/api/demo/run` | POST | Run demo pipeline |

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Storage**: In-memory (suitable for demo)

## Known Limitations

1. **In-memory storage** - Data is lost on server restart
2. **No authentication** - Anyone can view/create sessions
3. **No pagination** - May be slow with many sessions
4. **No real-time updates** - Must refresh to see new sessions
5. **No search/filter** - Can't filter sessions by name or date

## Future Improvements

With more time, I would add:

1. **Persistent storage** - PostgreSQL or SQLite for data persistence
2. **Session search and filtering** - Find sessions by name, date, or status
3. **Step comparison** - Compare steps between similar sessions
4. **Export functionality** - Export sessions to JSON/CSV
5. **Webhook notifications** - Alert on failed sessions
6. **Step grouping/nesting** - Support for complex hierarchical pipelines
7. **Performance metrics** - Integrate timing data with decision context
8. **Diff view** - Compare two sessions side by side

## Design Decisions

### Why class-based SDK?
A class maintains session state cleanly and provides an intuitive, fluent API. Alternative approaches like pure functions would require passing session state explicitly.

### Why `any` types for step data?
Different pipelines have different data shapes. Using `Record<string, any>` allows maximum flexibility while still providing structure. In production, you could add optional generic type parameters.

### Why in-memory storage?
Simplest solution for a demo. The store uses a singleton pattern to persist data across API requests during development.

### Why vertical timeline UI?
Matches the mental model of a sequential pipeline. Steps are processed in order, and the timeline makes it clear what happened when. Expandable cards handle varying content sizes gracefully.

## License

MIT
