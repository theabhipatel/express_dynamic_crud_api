# Dynamic CRUD Backend (TypeScript + Express + Mongoose)

This project is a **generic CRUD backend** built with:

- **Node.js + Express**
- **TypeScript**
- **Mongoose (MongoDB)**
- **Dynamic CRUD generator** for any Mongoose model
- **Automatic search and filtering on all fields**

You only need to define Mongoose models in `src/models/`, and the app will automatically:

- Register RESTful CRUD endpoints for each model
- Support rich filtering and search on every field

---

## 1. Getting Started

### 1.1. Install dependencies

```bash
npm install
```

### 1.2. Configure environment

Create a `.env` file in the project root based on `.env.example`:

```bash
cp .env.example .env
```

Edit `.env` as needed:

```env
MONGODB_URI=mongodb://localhost:27017/dynamic_crud_db
PORT=4000
```

### 1.3. Run in development

```bash
npm run dev
```

The server will start on:

```txt
http://localhost:4000
```

Health check:

```txt
GET /health
```

---

## 2. How Models Become APIs

Any file inside `src/models/` that exports a **default Mongoose model** will automatically get CRUD routes.

Example model: `src/models/User.ts`

```ts
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  age?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    age: { type: Number },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const User: Model<IUser> = mongoose.model<IUser>("User", UserSchema);

export default User;
```

This automatically creates the following endpoints:

Base path:

```txt
/api/user
```

> **Note:** The base path is generated from `model.modelName` in lowercase.

---

## 3. CRUD Endpoints

For a model with `modelName = "User"`:

### 3.1. Create

```http
POST /api/user
Content-Type: application/json
```

**Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "age": 28,
  "isActive": true
}
```

### 3.2. List with Search & Filters

```http
GET /api/user
```

This endpoint supports:

- **Pagination**
- **Sorting**
- **Field-based filtering**
- **Global text search on all string fields**

#### 3.2.1. Pagination

Query params:

- `page` (default: 1)
- `limit` (default: 20)

Example:

```http
GET /api/user?page=2&limit=10
```

#### 3.2.2. Sorting

Use the `sort` query parameter:

- `sort=fieldName` → ascending
- `sort=-fieldName` → descending

Example:

```http
GET /api/user?sort=-createdAt
```

#### 3.2.3. Global Text Search

Use `q` to match text across **all string fields**:

```http
GET /api/user?q=john
```

This performs a case-insensitive partial match on all string fields (e.g. `name`, `email`, etc.).

#### 3.2.4. Simple Field Filters

For any field in the schema, you can filter by passing it as a query parameter.

Example fields:

- `name` (string)
- `email` (string)
- `age` (number)
- `isActive` (boolean)

Examples:

```http
GET /api/user?name=john
GET /api/user?email=gmail.com
GET /api/user?age=30
GET /api/user?isActive=true
```

- String fields use **case-insensitive partial match**.
- Number / boolean fields use **exact match** by default.

#### 3.2.5. Advanced Field Filters (Operators)

You can use the following operators on any field:

- `__gt` → greater than
- `__gte` → greater than or equal
- `__lt` → less than or equal
- `__ne` → not equal
- `__in` → in list (comma separated)

Format: `field__operator=value`

Examples:

```http
GET /api/user?age__gt=18
GET /api/user?age__gte=18&age__lt=60
GET /api/user?createdAt__gte=2024-01-01
GET /api/user?isActive__ne=true
GET /api/user?email__in=john@example.com,jane@example.com
```

You can **combine** multiple filters:

```http
GET /api/user?q=john&age__gte=18&age__lt=30&isActive=true&sort=-createdAt&page=1&limit=10
```

##### Response shape

```json
{
  "data": [
    {
      "_id": "65f0b4e25b6e7d0012c12345",
      "name": "John Doe",
      "email": "john@example.com",
      "age": 28,
      "isActive": true,
      "createdAt": "2024-03-12T10:00:00.000Z",
      "updatedAt": "2024-03-12T10:00:00.000Z",
      "__v": 0
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 20,
    "totalPages": 1
  }
}
```

### 3.3. Get by ID

```http
GET /api/user/:id
```

### 3.4. Update by ID

```http
PUT /api/user/:id
Content-Type: application/json
```

Body (partial or full):

```json
{
  "name": "Updated Name",
  "age": 29
}
```

### 3.5. Delete by ID

```http
DELETE /api/user/:id
```

Response:

```json
{
  "message": "Deleted successfully"
}
```

---

## 4. Adding New Models

To add a new resource with full CRUD + search + filters:

1. Create a new file in `src/models/`, e.g. `Product.ts`.
2. Define a Mongoose schema & model.
3. Export the **default** model.

Example: `src/models/Product.ts`

```ts
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProduct extends Document {
  name: string;
  price: number;
  category?: string;
  inStock: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String },
    inStock: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Product: Model<IProduct> = mongoose.model<IProduct>(
  "Product",
  ProductSchema
);

export default Product;
```

This automatically creates:

```txt
POST   /api/product
GET    /api/product
GET    /api/product/:id
PUT    /api/product/:id
DELETE /api/product/:id
```

All with the same powerful filtering and search capabilities.

---

## 5. Build & Run in Production

```bash
npm run build
npm start
```

---

## 6. Summary

- Drop Mongoose models into `src/models/`.
- Each model gets a full CRUD API automatically.
- Filters and search work on **all fields**, with rich operators.
- No manual controllers or routes needed.

By TheAbhiPatel 🚀
