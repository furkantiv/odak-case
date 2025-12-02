# Demo Store Backend

This is a simple backend mock (using `db.json`) for a demo e-commerce store.  
The project includes example data for users, products, and orders.

## Usage

1. Install [json-server](https://github.com/typicode/json-server) globally if you don't have it:

   ```
   npm install -g json-server
   ```

2. Start the server:

   ```
   json-server --watch db.json --port 4000
   ```

3. The API will be available at `http://localhost:4000`.

## Endpoints

- `/users`
- `/products`
- `/orders`
- `/orderItems`

You can perform CRUD operations on these endpoints.

## Example Users

- **admin@example.com** / password: admin123
- **manager@example.com** / password: manager123
- **sales@example.com** / password: sales123
- **customer@example.com** / password: customer123

*(Passwords are hashed.)*

---
