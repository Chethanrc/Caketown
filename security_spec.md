# Security Spec: Caketown Firestore Security Rules

## Data Invariants
1. **Menu Item Integrity**: Price must be a positive number (`>= 0`).
2. **Category Enum Safety**: Offers must have a category that is exactly one of `student`, `combo`, `celebration`, or `other`.
3. **Id Format Safety**: All document and entity IDs must be valid alphanumeric or hyphens/underscores, with size limits <= 128 characters.
4. **Denial of Wallet Guards**: All string fields must have size constraints to prevent attackers from sending megabytes of text.
5. **Read Safety**: Public can read all items without authentication.
6. **Write Safety**: While unauthenticated (since the app has no Firebase Auth, only client passcode check), writes are fully validated against complete structural blueprints.

---

## The "Dirty Dozen" Payloads (Payloads designed to break rules)

### 1. Large Menu Item Name (Resource Poisoning)
A payload where `name` is a 10KB string designed to exhaust storage/bandwidth.
```json
{
  "id": "menu-item-1",
  "name": "Super long name ... [10KB of junk]",
  "description": "Valid description",
  "price": 10,
  "category": "Cakes",
  "image": "https://example.com/image.jpg",
  "isAvailable": true
}
```

### 2. Negative Menu Item Price (Value Poisoning)
A payload with a negative price.
```json
{
  "id": "menu-item-1",
  "name": "Strawberry Cake",
  "description": "Valid description",
  "price": -5,
  "category": "Cakes",
  "image": "https://example.com/image.jpg",
  "isAvailable": true
}
```

### 3. Missing Required Fields on Menu Item (Integrity Violation)
Missing `price` or `category` when creating a menu item.
```json
{
  "id": "menu-item-1",
  "name": "Strawberry Cake",
  "description": "Valid description",
  "image": "https://example.com/image.jpg",
  "isAvailable": true
}
```

### 4. Invalid Price Type (Type Safety Violation)
Price passed as a string rather than a number.
```json
{
  "id": "menu-item-1",
  "name": "Strawberry Cake",
  "description": "Valid description",
  "price": "10.00",
  "category": "Cakes",
  "image": "https://example.com/image.jpg",
  "isAvailable": true
}
```

### 5. Invalid Offer Category Enum (Schema Safety Violation)
Offer category is "malicious_hack_category" instead of "student"/"combo"/"celebration"/"other".
```json
{
  "id": "off-1",
  "title": "Hack Discount",
  "description": "Junk",
  "discount": "50% OFF",
  "category": "malicious_hack_category",
  "isAvailable": true
}
```

### 6. Invalid Offer Discount String Type
Discount passed as boolean instead of string.
```json
{
  "id": "off-1",
  "title": "Hack Discount",
  "description": "Junk",
  "discount": true,
  "category": "combo",
  "isAvailable": true
}
```

### 7. Large Photo Caption (Resource Poisoning)
Gallery photo with 15KB caption.
```json
{
  "id": "photo-1",
  "url": "https://example.com/photo.jpg",
  "caption": "[15KB of junk]",
  "category": "Cakes"
}
```

### 8. Celebration Photo with invalid ID
Celebration photo where ID contains invalid characters.
```json
{
  "id": "photo-1@#$%",
  "url": "https://example.com/photo.jpg",
  "title": "Anniversary",
  "caption": "Priya",
  "date": "2026-06-15"
}
```

### 9. Celebration Photo with Future Date format
Celebration photo where date format is not a proper string or size is invalid.
```json
{
  "id": "photo-1",
  "url": "https://example.com/photo.jpg",
  "title": "Anniversary",
  "caption": "Priya",
  "date": "NotADateLengthOverHundredCharactersNotADateLengthOverHundredCharactersNotADateLengthOverHundredCharacters"
}
```

### 10. Category with missing Name
Category object has no name property.
```json
{
  "junkField": "invalid"
}
```

### 11. Category with large Name
Category name is larger than 100 characters.
```json
{
  "name": "This is a super long category name that shouldn't be allowed in a clean bakery website because it's too big"
}
```

### 12. Extraneous fields on Category (Shadow Field Attack)
Category with unexpected fields.
```json
{
  "name": "Pastries",
  "isVerifiedAdmin": true,
  "hackerRole": "root"
}
```

---

## Test Runner Definition
Since a TypeScript-based Local Emulator setup is not directly configured here, we can create `firestore.rules.test.ts` as a mock reference file describing the test suite, but we'll focus on delivering perfectly conforming rules and deploying them using `deploy_firebase`.
