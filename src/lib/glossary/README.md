# Glossary System

The glossary system provides comprehensive term storage, search, and management capabilities for the AE Productivity Agent. It serves as the foundation for knowledge management and contextual assistance.

## Features

### Core Functionality
- **Term Storage**: Create, read, update, and delete glossary terms
- **Advanced Search**: Fuzzy matching, auto-complete, and relevance scoring
- **Categorization**: Organize terms by categories with hierarchical support
- **Tagging**: Flexible tagging system for cross-cutting concerns
- **Relationships**: Link related terms for better discovery
- **Sales Context**: Specialized fields for sales-specific information

### Search Capabilities
- **Fuzzy Matching**: Find terms even with typos or partial matches
- **Auto-complete**: Real-time suggestions as users type
- **Multi-field Search**: Search across term names, definitions, tags, and context
- **Category Filtering**: Filter results by specific categories
- **Tag Filtering**: Filter by one or more tags
- **Relevance Scoring**: Intelligent ranking of search results

### Management Features
- **Bulk Import**: Import multiple terms from CSV or JSON
- **Duplicate Detection**: Prevent duplicate terms within categories
- **Version History**: Track changes to terms over time (planned)
- **Usage Analytics**: Track which terms are accessed most (planned)

## Architecture

### Core Components

1. **Types** (`types.ts`): TypeScript interfaces and type definitions
2. **Service** (`service.ts`): Main business logic and database operations
3. **Search** (`search.ts`): Advanced search and matching algorithms
4. **Components**: React components for UI interactions

### Database Schema

The glossary uses the `GlossaryTerm` model in Prisma:

```prisma
model GlossaryTerm {
  id              String   @id @default(cuid())
  term            String
  definition      String
  category        String?
  tags            String[]
  salesContext    String?
  usageExamples   String[]
  relatedTerms    String[]
  competitiveInfo String?
  createdBy       String
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  user User @relation(fields: [createdBy], references: [id])
  
  @@unique([term, category])
  @@map("glossary_terms")
}
```

## API Endpoints

### Terms Management
- `GET /api/glossary` - List/search terms
- `POST /api/glossary` - Create new term
- `GET /api/glossary/[id]` - Get specific term
- `PUT /api/glossary/[id]` - Update term
- `DELETE /api/glossary/[id]` - Delete term

### Search & Discovery
- `GET /api/glossary/autocomplete` - Auto-complete suggestions
- `GET /api/glossary/categories` - List all categories
- `GET /api/glossary/similar/[id]` - Get similar terms

### Query Parameters

#### Search (`GET /api/glossary`)
- `q`: Search query string
- `category`: Filter by category
- `tags`: Comma-separated list of tags
- `limit`: Maximum results (default: 10)
- `fuzzy`: Enable fuzzy matching (default: true)
- `page`: Page number for pagination

#### Auto-complete (`GET /api/glossary/autocomplete`)
- `q`: Partial term to complete (required)

## Usage Examples

### Basic Search
```typescript
import { GlossaryService } from '@/lib/glossary';

const service = new GlossaryService(prisma);

// Search for terms
const results = await service.searchTerms({
  query: 'API',
  category: 'Technical',
  limit: 5
});

// Get auto-complete suggestions
const suggestions = await service.getAutoComplete('unif');
```

### Creating Terms
```typescript
const newTerm = await service.createTerm({
  term: 'Unified API',
  definition: 'A single API that provides access to multiple systems',
  category: 'Integration',
  tags: ['api', 'integration', 'unified'],
  salesContext: 'Key differentiator for enterprise customers',
  usageExamples: ['One API instead of managing 20 integrations'],
  relatedTerms: ['API', 'Integration', 'Enterprise']
}, userId);
```

### React Components
```tsx
import { GlossarySearch, GlossaryManager } from '@/components/glossary';

// Search component
<GlossarySearch
  onSearchResults={(results) => setSearchResults(results)}
  placeholder="Search glossary terms..."
/>

// Full management interface
<GlossaryManager />
```

## Search Algorithm

The search system uses a multi-factor relevance scoring algorithm:

### Scoring Factors
1. **Exact term match**: 100 points
2. **Term starts with query**: 80 points  
3. **Term contains query**: 60 points
4. **Fuzzy term match**: 40 points
5. **Definition contains query**: 30 points
6. **Tag matches**: 20 points
7. **Sales context matches**: 15 points
8. **Usage example matches**: 10 points

### Fuzzy Matching
Simple character-by-character matching that allows for:
- Missing characters
- Extra characters
- Character transpositions
- Partial matches

## Sample Data

The system includes comprehensive sample data for StackOne's AE productivity use case:

### Categories
- Integration (Unified API, HRIS, Workday)
- Technical (SOAP API, REST API, Authentication)
- Competition (Zapier, MuleSoft, Direct Integration)
- AI (Context-Aware Agents, Business Data Access)
- Sales Process (Technical Evaluation, POC, Demo)
- Business Value (Time to Market, Developer Experience)

### Key Terms
- **Unified API**: Core product concept
- **Workday**: Primary integration target
- **Context-Aware Agent**: AI value proposition
- **Technical Evaluation**: Sales process stage
- **Time to Market**: Business value driver

## Testing

### Unit Tests
```bash
npm test src/lib/glossary/__tests__/
```

### Test Coverage
- Search algorithm functionality
- CRUD operations
- Error handling
- Edge cases (empty queries, duplicates, etc.)
- Bulk import scenarios

### Manual Testing
1. Create terms through the admin interface
2. Test search with various queries
3. Verify auto-complete functionality
4. Test category and tag filtering
5. Verify similar terms suggestions

## Performance Considerations

### Database Optimization
- Indexes on `term`, `category`, and `tags` fields
- Full-text search indexes for definition content
- Pagination for large result sets

### Caching Strategy
- Cache frequently accessed terms
- Cache search results for common queries
- Cache category and tag lists

### Search Optimization
- Limit search results to prevent performance issues
- Debounce search queries in UI
- Use auto-complete for faster user experience

## Future Enhancements

### Planned Features
1. **Version History**: Track changes to terms over time
2. **Usage Analytics**: Track which terms are accessed most
3. **AI-Powered Suggestions**: Suggest related terms automatically
4. **Import/Export**: CSV and JSON import/export functionality
5. **Advanced Permissions**: Role-based access control
6. **Integration with Agent**: Direct integration with personality agents

### Scalability Improvements
1. **Elasticsearch Integration**: For advanced full-text search
2. **Redis Caching**: For improved performance
3. **CDN Integration**: For static content delivery
4. **Database Sharding**: For large-scale deployments

## Troubleshooting

### Common Issues

#### Search Not Working
- Check database connection
- Verify search indexes exist
- Check for empty or malformed queries

#### Duplicate Term Errors
- Terms must be unique within the same category
- Use different categories for similar terms
- Check for case sensitivity issues

#### Performance Issues
- Add database indexes
- Implement result pagination
- Use caching for frequent queries
- Optimize search query complexity

### Debug Mode
Enable debug logging by setting environment variable:
```bash
DEBUG_GLOSSARY=true
```

## Contributing

### Adding New Features
1. Update types in `types.ts`
2. Implement business logic in `service.ts`
3. Add search functionality in `search.ts`
4. Create React components as needed
5. Add comprehensive tests
6. Update API documentation

### Code Style
- Use TypeScript for type safety
- Follow existing naming conventions
- Add JSDoc comments for public methods
- Include error handling for all operations
- Write tests for new functionality