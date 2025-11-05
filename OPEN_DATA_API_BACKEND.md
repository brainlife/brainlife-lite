# Backend API Routes for Open Data Integration

## Overview

These are the backend API routes you need to add to your warehouse repository to support DANDI and BossDB dataset file listing from AWS Open Data Program.

## Route Structure

### Primary Route (Recommended)

```
GET /api/open-data-files/:provider/:datasetId/:prefix?
```

**Parameters:**

-   `provider`: Either `'dandi'` or `'bossdb'`
-   `datasetId`: Dataset identifier (format varies by provider)
-   `prefix`: Optional path prefix for listing subdirectories

**Query Parameters:**

-   `continuationToken`: For pagination (optional)
-   `limit`: Number of items to return (default: 100, max: 1000)

## Implementation Example

### Node.js/Express Implementation

```javascript
const AWS = require('aws-sdk');
const express = require('express');
const router = express.Router();

// Configure S3 for anonymous access to public buckets
const s3 = new AWS.S3({
    region: 'us-east-1', // Both DANDI and BossDB are in us-east-1
    signatureVersion: 'v4',
    // No credentials needed for public buckets
});

/**
 * List files from AWS Open Data buckets (DANDI and BossDB)
 * GET /api/open-data-files/:provider/:datasetId/:prefix?
 */
router.get('/open-data-files/:provider/:datasetId/:prefix(*)', async (req, res) => {
    const { provider, datasetId, prefix = '' } = req.params;
    const { continuationToken, limit = 100 } = req.query;

    try {
        let bucketName, actualPrefix;

        // Configure bucket and prefix based on provider
        if (provider === 'dandi') {
            bucketName = 'dandiarchive';
            // DANDI structure: blobs/{dandiset_id}/{version}/{path}
            // datasetId format: "000001/draft" or "000001/0.210812.1234"
            const [dandisetId, version = 'draft'] = datasetId.split('/');
            actualPrefix = `blobs/${dandisetId}/${version}/${prefix}`;
        } else if (provider === 'bossdb') {
            bucketName = 'bossdb-open-data';
            // BossDB structure: {collection}/{experiment}/{channel}/{resolution}/{path}
            // datasetId format: "kasthuri2015/image/em"
            actualPrefix = `${datasetId}/${prefix}`;
        } else {
            return res.status(400).json({
                error: `Unsupported provider: ${provider}. Supported: dandi, bossdb`,
            });
        }

        console.log(`Fetching from ${bucketName}/${actualPrefix}`);

        // S3 listObjectsV2 parameters
        const params = {
            Bucket: bucketName,
            Prefix: actualPrefix,
            Delimiter: '/', // This groups results by "folders"
            MaxKeys: Math.min(parseInt(limit), 1000), // Cap at 1000
            ...(continuationToken && { ContinuationToken: continuationToken }),
        };

        // Fetch from S3
        const result = await s3.listObjectsV2(params).promise();

        // Format response to match existing API structure
        const response = {
            folders: (result.CommonPrefixes || []).map((prefix) => ({
                Name: prefix.Prefix.replace(actualPrefix, '').replace('/', '') || prefix.Prefix.split('/').slice(-2)[0],
                Prefix: prefix.Prefix,
            })),
            objects: (result.Contents || [])
                .filter((obj) => obj.Key !== actualPrefix) // Exclude the prefix itself
                .map((obj) => ({
                    Key: obj.Key,
                    Name: obj.Key.split('/').pop() || obj.Key,
                    Size: obj.Size,
                    LastModified: obj.LastModified.toISOString(),
                })),
            nextContinuationToken: result.NextContinuationToken,
            isTruncated: result.IsTruncated,
            prefix: actualPrefix,
            search: null,
        };

        res.json(response);
    } catch (error) {
        console.error('Error fetching open data files:', error);

        if (error.code === 'NoSuchBucket') {
            return res.status(404).json({
                error: `Bucket not found: ${bucketName}`,
            });
        }

        if (error.code === 'AccessDenied') {
            return res.status(403).json({
                error: 'Access denied to the requested resource',
            });
        }

        res.status(500).json({
            error: error.message || 'Failed to fetch open data files',
        });
    }
});

module.exports = router;
```

### Alternative Route Structure (if you prefer separate endpoints)

```javascript
// Separate routes for each provider
router.get('/dandi-files/:dandisetId/:version?/:prefix(*)', handleDandiFiles);
router.get('/bossdb-files/:collection/:experiment/:channel/:prefix(*)', handleBossDBFiles);

async function handleDandiFiles(req, res) {
    const { dandisetId, version = 'draft', prefix = '' } = req.params;
    const { continuationToken, limit = 100 } = req.query;

    const bucketName = 'dandiarchive';
    const actualPrefix = `blobs/${dandisetId}/${version}/${prefix}`;

    // ... rest of S3 logic
}

async function handleBossDBFiles(req, res) {
    const { collection, experiment, channel, prefix = '' } = req.params;
    const { continuationToken, limit = 100 } = req.query;

    const bucketName = 'bossdb-open-data';
    const actualPrefix = `${collection}/${experiment}/${channel}/${prefix}`;

    // ... rest of S3 logic
}
```

## Dataset ID Formats

### DANDI

-   **Bucket**: `dandiarchive`
-   **Structure**: `blobs/{dandiset_id}/{version}/{path}`
-   **Dataset ID**: `"{dandiset_id}/{version}"` (e.g., `"000001/draft"` or `"000001/0.210812.1234"`)
-   **Example URL**: `/api/open-data-files/dandi/000001/draft/sub-01/`

### BossDB

-   **Bucket**: `bossdb-open-data`
-   **Structure**: `{collection}/{experiment}/{channel}/{resolution}/{path}`
-   **Dataset ID**: `"{collection}/{experiment}/{channel}"` (e.g., `"kasthuri2015/image/em"`)
-   **Example URL**: `/api/open-data-files/bossdb/kasthuri2015/image/em/cutout/`

## Testing the API

### Example Requests

```bash
# List DANDI dataset root
curl "http://localhost:3001/api/open-data-files/dandi/000001/draft/"

# List BossDB dataset root
curl "http://localhost:3001/api/open-data-files/bossdb/kasthuri2015/image/em/"

# List subdirectory with pagination
curl "http://localhost:3001/api/open-data-files/dandi/000001/draft/sub-01?limit=50"
```

### Expected Response Format

```json
{
    "folders": [
        {
            "Name": "sub-01",
            "Prefix": "blobs/000001/draft/sub-01/"
        }
    ],
    "objects": [
        {
            "Key": "blobs/000001/draft/dataset_description.json",
            "Name": "dataset_description.json",
            "Size": 1024,
            "LastModified": "2023-01-01T12:00:00.000Z"
        }
    ],
    "nextContinuationToken": "abc123...",
    "isTruncated": false,
    "prefix": "blobs/000001/draft/",
    "search": null
}
```

## Error Handling

The API handles several error cases:

-   **400**: Invalid provider or malformed request
-   **403**: Access denied (shouldn't happen with public buckets)
-   **404**: Bucket or path not found
-   **500**: Internal server error

## Security Considerations

-   No AWS credentials are needed since these are public buckets
-   Rate limiting should be implemented to prevent abuse
-   Input validation should sanitize dataset IDs and prefixes
-   CORS headers may be needed for browser requests

## Performance Notes

-   S3 listObjectsV2 has a maximum of 1000 objects per request
-   Use pagination with continuationToken for large directories
-   Consider caching frequently accessed directory listings
-   The delimiter='/' approach groups results efficiently by "folders"

## Integration with Frontend

The frontend will call this API like:

```javascript
const res = await axiosInstance.get(`${WAREHOUSE_API_URL}open-data-files/dandi/000001/draft/${prefix}`, {
    params: {
        continuationToken: continuationToken ?? undefined,
        limit: 100,
    },
});
```
