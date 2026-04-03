# Society Service API - Quick Reference

## Import

```typescript
import { societyService } from '@/services';
import type { GetBuildingsParams } from '@/services/societyService';
```

---

## Society Endpoints

### Get Society
```typescript
const society = await societyService.getSociety({ societyId: 'soc123' });
```

### Create Society
```typescript
const society = await societyService.createSociety({
  name: 'Green Valley Society',
  registrationNumber: 'GVS/2024/001',
  address: '123 Main Street',
  city: 'Mumbai',
  state: 'Maharashtra',
  pinCode: '400001',
  contactEmail: 'admin@greenvalley.com',
  contactPhone: '9876543210',
});
```

### Update Society
```typescript
const society = await societyService.updateSociety('soc123', {
  contactEmail: 'newadmin@greenvalley.com',
  contactPhone: '9876543211',
});
```

### Delete Society
```typescript
await societyService.deleteSociety('soc123');
```

---

## Building Endpoints

### Get Buildings (with filters)
```typescript
const result = await societyService.getBuildings({
  societyId: 'soc123',
  unitNumber: '101',           // Search by unit number
  wingId: 'wing456',            // Filter by wing
  buildingType: 'Residential',  // Filter by type
  isActive: true,               // Filter by status
  page: 1,
  limit: 10,
});

// Result structure:
// {
//   buildings: Building[],
//   total: 50,
//   page: 1,
//   limit: 10,
//   totalPages: 5
// }
```

### Get Single Building
```typescript
const building = await societyService.getBuilding('bldg789');
```

### Create Building
```typescript
const building = await societyService.createBuilding({
  societyId: 'soc123',
  name: 'Tower A',
  buildingNumber: 'BLD-001',
  description: 'Main residential tower',
  totalFloors: 15,
  totalWings: 2,
  buildingType: 'Residential',
});
```

### Update Building
```typescript
const building = await societyService.updateBuilding('bldg789', {
  description: 'Updated description',
  totalFloors: 16,
});
```

### Delete Building
```typescript
await societyService.deleteBuilding('bldg789');
```

---

## Wing Endpoints

### Get Wings
```typescript
const wings = await societyService.getWings({
  buildingId: 'bldg789',
  isActive: true,
});
```

### Create Wing
```typescript
const wing = await societyService.createWing({
  buildingId: 'bldg789',
  name: 'Wing A',
  wingCode: 'A',
  totalFloors: 15,
});
```

---

## Unit Endpoints

### Get Units (with filters)
```typescript
const result = await societyService.getUnits({
  societyId: 'soc123',
  buildingId: 'bldg789',
  wingId: 'wing456',
  unitNumber: '101',
  floor: 1,
  unitType: '2BHK',
  occupancyStatus: 'Occupied',
  page: 1,
  limit: 10,
});
```

### Create Unit
```typescript
const unit = await societyService.createUnit({
  societyId: 'soc123',
  buildingId: 'bldg789',
  wingId: 'wing456',
  unitNumber: '101',
  floor: 1,
  unitType: '2BHK',
  carpetArea: 850,
  builtUpArea: 1000,
  bedrooms: 2,
  bathrooms: 2,
});
```

### Update Unit
```typescript
const unit = await societyService.updateUnit('unit321', {
  carpetArea: 900,
  bedrooms: 3,
});
```

---

## Filter Options

### Building Filters
| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `societyId` | string | Filter by society | `'soc123'` |
| `unitNumber` | string | Search by unit number | `'101'` |
| `wingId` | string | Filter by wing | `'wing456'` |
| `buildingType` | string | Filter by type | `'Residential'` |
| `isActive` | boolean | Filter by status | `true` |
| `page` | number | Page number | `1` |
| `limit` | number | Items per page | `10` |

### Unit Filters
| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `societyId` | string | Filter by society | `'soc123'` |
| `buildingId` | string | Filter by building | `'bldg789'` |
| `wingId` | string | Filter by wing | `'wing456'` |
| `unitNumber` | string | Search by unit number | `'101'` |
| `floor` | number | Filter by floor | `1` |
| `unitType` | string | Filter by type | `'2BHK'` |
| `occupancyStatus` | string | Filter by status | `'Occupied'` |
| `page` | number | Page number | `1` |
| `limit` | number | Items per page | `10` |

---

## Type Definitions

### Building
```typescript
interface Building {
  buildingId: string;
  societyId: string;
  name: string;
  buildingNumber?: string;
  description?: string;
  totalFloors: number;
  totalWings: number;
  totalUnits: number;
  buildingType?: string;
  isActive: boolean;
  wings?: Wing[];
}
```

### Wing
```typescript
interface Wing {
  wingId: string;
  buildingId: string;
  name: string;
  wingCode?: string;
  totalFloors: number;
  totalUnits: number;
  isActive: boolean;
}
```

### Unit
```typescript
interface Unit {
  unitId: string;
  societyId: string;
  buildingId?: string;
  wingId?: string;
  unitNumber: string;
  floor: number;
  unitType?: string;
  carpetArea?: number;
  builtUpArea?: number;
  occupancyStatus: 'Vacant' | 'Occupied' | 'UnderMaintenance';
  primaryOwnerId?: string;
  currentTenantId?: string;
  occupiedSince?: string;
  monthlyRent?: number;
  bedrooms?: number;
  bathrooms?: number;
  isActive: boolean;
  primaryOwner?: User;
  currentTenant?: User;
  members?: UnitMember[];
}
```

---

## React Query Hooks

### Example: useBuildings Hook
```typescript
import { useQuery } from '@tanstack/react-query';
import { societyService } from '@/services';
import type { GetBuildingsParams } from '@/services/societyService';

export function useBuildings(filters: GetBuildingsParams) {
  return useQuery({
    queryKey: ['buildings', filters],
    queryFn: () => societyService.getBuildings(filters),
    enabled: !!filters.societyId,
  });
}

// Usage in component
const { data, isLoading, error } = useBuildings({
  societyId: user?.societyId,
  page: 1,
  limit: 10,
});
```

### Example: createBuilding Mutation
```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { societyService } from '@/services';

export function useCreateBuilding() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: societyService.createBuilding,
    onSuccess: () => {
      // Invalidate buildings cache to refetch
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
    },
  });
}

// Usage in component
const createBuilding = useCreateBuilding();

const handleCreate = async (data) => {
  await createBuilding.mutateAsync(data);
};
```

---

## Error Handling

All service methods throw errors that should be caught:

```typescript
try {
  const building = await societyService.getBuilding('invalid-id');
} catch (error) {
  if (error.response?.status === 404) {
    console.error('Building not found');
  } else if (error.response?.status === 403) {
    console.error('Not authorized');
  } else {
    console.error('Unknown error:', error.message);
  }
}
```

With React Query, errors are handled automatically:

```typescript
const { data, error, isError } = useQuery({
  queryKey: ['building', buildingId],
  queryFn: () => societyService.getBuilding(buildingId),
});

if (isError) {
  return <Alert variant="danger">{error.message}</Alert>;
}
```

---

## Common Patterns

### 1. Load Buildings on Page Load
```typescript
const { user } = useAuth();
const [filters, setFilters] = useState({
  societyId: user?.societyId,
  page: 1,
  limit: 10,
});

const { data } = useQuery({
  queryKey: ['buildings', filters],
  queryFn: () => societyService.getBuildings(filters),
});
```

### 2. Search with Debounce
```typescript
const [searchTerm, setSearchTerm] = useState('');
const debouncedSearch = useDebounce(searchTerm, 500);

const { data } = useQuery({
  queryKey: ['buildings', debouncedSearch],
  queryFn: () => societyService.getBuildings({
    societyId: user?.societyId,
    unitNumber: debouncedSearch,
  }),
});
```

### 3. Infinite Scroll
```typescript
const { data, fetchNextPage, hasNextPage } = useInfiniteQuery({
  queryKey: ['buildings'],
  queryFn: ({ pageParam = 1 }) => 
    societyService.getBuildings({
      societyId: user?.societyId,
      page: pageParam,
      limit: 10,
    }),
  getNextPageParam: (lastPage) => 
    lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
});
```

---

## API Endpoints (Backend)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/society/:id` | Get society details |
| POST | `/api/society` | Create society |
| PUT | `/api/society/:id` | Update society |
| DELETE | `/api/society/:id` | Delete society |
| GET | `/api/society/buildings` | List buildings |
| GET | `/api/society/buildings/:id` | Get building |
| POST | `/api/society/buildings` | Create building |
| PUT | `/api/society/buildings/:id` | Update building |
| DELETE | `/api/society/buildings/:id` | Delete building |
| GET | `/api/society/wings` | List wings |
| POST | `/api/society/wings` | Create wing |
| GET | `/api/society/units` | List units |
| POST | `/api/society/units` | Create unit |
| PUT | `/api/society/units/:id` | Update unit |

---

**Last Updated**: March 26, 2026  
**Version**: 1.0
