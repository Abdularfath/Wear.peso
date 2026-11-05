# Admin Flows

1. **Admin Authentication**
   - /admin/login -> Verify Firebase Custom Claims/Role -> /admin (Dashboard).

2. **Product & Catalog Flow**
   - /admin -> /admin/products -> Edit/Add Product -> /admin/products/:productId/edit -> Save to Firestore & Storage -> Returns to list.
   - Managing categories via /admin/categories.

3. **Order & Fulfillment Flow**
   - /admin -> /admin/orders -> Select Order -> /admin/orders/:orderId -> Review Cold-Chain details, Update status (Processing, Shipped, Delivered) -> Customer sees updated status in /account/orders.

4. **Customer CRM Flow**
   - /admin -> /admin/customers -> Search and view customer purchasing history and concierge requests.
