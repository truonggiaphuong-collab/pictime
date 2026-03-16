# Client Photo Selection Workflow

This document describes the complete client photo selection workflow implemented in the platform.

## Overview

The platform provides a professional workflow for clients to:
1. **Favorite** photos they love
2. **Select** photos for final delivery
3. **Submit** their final selection to the photographer
4. **Download** selected photos

Photographers can:
1. View all client favorites and selections
2. See submitted final selections
3. Export selection data in CSV or JSON format

## Client Features

### 1. Favorite Photos
- Clients can mark photos as favorites using the heart icon
- Favorites are saved per client session
- Visual indicator shows favorited photos
- Favorites persist across sessions

### 2. Select Photos
- Clients can select photos for final delivery
- Selection count is displayed in the floating toolbar
- Selected photos show a checkmark indicator
- Multiple photos can be selected

### 3. View Selection Count
- Real-time selection count in the floating toolbar
- Shows total number of selected photos
- Displays favorite count alongside selection count

### 4. Submit Final Selection
- **Submit Selection** button in the floating toolbar
- Submits all current selections to the photographer
- One-time submission (cannot be undone)
- Confirmation message after submission
- Button changes to "Submitted" state after submission

### 5. Download Selected Photos
- Download button in the floating toolbar
- Downloads selected photos as a ZIP file
- Includes all selected photos in full resolution

## Photographer Dashboard Features

### 1. View Client Favorites
- See all photos favorited by clients
- Grouped by client session
- Visual indicators for favorite photos
- Count of total favorites

### 2. View Client Selections
- See all photos selected by clients
- Grouped by client session
- Visual indicators for selected photos
- Count of total selections

### 3. View Submitted Selections
- See final submitted selections
- Shows submission date and time
- Highlights submitted selections separately
- Clear indication of final client choices

### 4. Export Functionality

#### CSV Export
- Export all selections or per-client selections
- Includes:
  - Photo ID
  - Thumbnail URL
  - Preview URL
  - File URL
  - Dimensions (width, height)
  - File size
  - Selection timestamp
  - Submission timestamp
  - Client session ID

#### JSON Export
- Export all selections or per-client selections
- Includes full photo metadata
- Gallery information
- Export timestamp
- Total selection count

## Database Schema

### Selection Model
```prisma
model Selection {
  id             String    @id @default(cuid())
  photoId        String    @map("photo_id")
  galleryId      String    @map("gallery_id")
  clientSessionId String   @map("client_session_id")
  submittedAt    DateTime? @map("submitted_at")  // NEW: Tracks submission
  createdAt      DateTime  @default(now()) @map("created_at")
  
  photo   Photo   @relation(...)
  gallery Gallery @relation(...)
  
  @@unique([photoId, clientSessionId])
  @@index([galleryId, clientSessionId])
  @@index([galleryId, clientSessionId, submittedAt])  // NEW: For querying submitted selections
}
```

## API Endpoints

### Client Endpoints

#### Submit Selection
```
POST /api/public/selections/submit
Body: {
  galleryId: string
  clientSessionId: string
}
```

#### Check Submission Status
```
GET /api/public/selections/submit?galleryId=...&clientSessionId=...
```

### Photographer Endpoints

#### Get Client Data
```
GET /api/galleries/[id]/client-data
Returns: {
  clientSessions: [{
    clientSessionId: string
    favorites: Favorite[]
    selections: Selection[]
    submittedSelections: Selection[]
    submittedAt: Date | null
  }]
  totals: {
    favorites: number
    selections: number
    submittedSelections: number
    uniqueClients: number
  }
}
```

#### Export Selections
```
GET /api/galleries/[id]/export-selections?format=csv|json&clientSessionId=...
Returns: CSV file or JSON data
```

## User Interface

### Client Gallery View
- **Floating Toolbar**: Appears when photos are selected
  - Selection count badge
  - Favorite count display
  - Download button
  - Submit Selection button (changes to "Submitted" after submission)

### Photographer Dashboard
- **Client Activity Section**: Shows all client interactions
  - Statistics cards (Favorites, Selections, Submitted)
  - Tabbed interface:
    - Submitted Selections (default)
    - All Selections
    - Favorites
  - Per-client breakdown
  - Export buttons (CSV/JSON)

## Workflow Steps

### Client Workflow
1. Browse gallery photos
2. Mark favorites (optional)
3. Select photos for delivery
4. Review selection count
5. Submit final selection (one-time action)
6. Download selected photos (optional)

### Photographer Workflow
1. View gallery in dashboard
2. Check client activity section
3. See favorites, selections, and submitted selections
4. Export data for processing
5. Process final selections

## Features

### Submission Lock
- Once submitted, selections are locked
- Cannot modify submitted selections
- Clear visual indication of submission status
- Submission timestamp recorded

### Multi-Client Support
- Each client session tracked separately
- Multiple clients can interact with same gallery
- Individual export per client
- Aggregate statistics

### Export Formats
- **CSV**: For spreadsheet applications
- **JSON**: For programmatic processing
- Includes all photo metadata
- Signed URLs for photo access

## Security

- Client sessions tracked anonymously
- Photographer-only access to client data
- Signed URLs for photo access
- Gallery ownership verification

## Future Enhancements

Potential additions:
- Email notifications on submission
- Selection comments/notes
- Multiple selection rounds
- Client name/contact info
- Selection approval workflow
- Batch operations on selections
