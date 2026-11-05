# Database Schema (Firestore)

## users (Collection)
- uid: String (Document ID)
- email: String
- 
ole: String ('customer', 'admin')
- irstName, lastName, phone: Strings
- createdAt: Timestamp

## products (Collection)
- id: String
- 
ame: String
- description: String
- price: Number
- currency: String (default: 'AED')
- images: Array of Strings (URLs)
- categoryId: String (Reference)
- stock: Number
- isPublished: Boolean
- ariants: Array of Objects

## categories (Collection)
- id: String
- 
ame: String
- slug: String
- image: String (URL)

## orders (Collection)
- id: String
- userId: String
- items: Array of Objects
- 	otalAmount: Number
- status: String (pending, paid, processing, shipped, delivered, cancelled)
- shippingAddress: Object
- paymentDetails: Object
- coldChainDetails: Object
- createdAt, updatedAt: Timestamps

## conciergeRequests (Collection)
- id: String
- userId (optional): String
- details: Object
- status: String (pending, reviewed, contacted)
