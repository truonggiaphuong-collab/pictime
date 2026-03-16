# Database Migration Notes

## Adding Submission Tracking to Selections

A new field `submittedAt` has been added to the `Selection` model to track when clients submit their final selections.

### Migration Steps

1. **Update Prisma Schema**
   - The schema has been updated with `submittedAt DateTime? @map("submitted_at")`
   - New index added: `@@index([galleryId, clientSessionId, submittedAt])`

2. **Run Migration**
   ```bash
   npx prisma migrate dev --name add_submission_tracking
   ```

   Or if using `db push`:
   ```bash
   npx prisma db push
   ```

3. **Verify Migration**
   ```bash
   npx prisma studio
   ```
   Check that the `selections` table has the new `submitted_at` column.

### What Changed

- **Selection Model**: Added optional `submittedAt` field
- **Index**: Added composite index for efficient querying of submitted selections
- **API**: New endpoint `/api/public/selections/submit` for submitting selections
- **UI**: Updated toolbar to include submit button and submission status

### Backward Compatibility

- Existing selections will have `submittedAt = null`
- All existing functionality continues to work
- No data migration required

### Testing

After migration, test:
1. Client can select photos
2. Client can submit selections
3. Photographer can view submitted selections
4. Export functionality works correctly
