import jsonServer from "json-server";
import auth from "json-server-auth";
import cors from "cors";

const app = jsonServer.create();
const router = jsonServer.router("db.json");

// Bind json-server-auth to the router's database
(app as any).db = router.db;

// Access rules for admin panel
// Format: [owner][logged-in][public] where 6=r+w, 4=r, 0=none
// 664 → Owner r+w, logged-in r+w, public r
// 660 → Owner r+w, logged-in r+w, public none
// 644 → Owner r+w, logged-in r, public r
const rules = auth.rewriter({
  users: 664,       // Authenticated can manage all users (admin panel)
  orders: 660,      // Authenticated can manage all orders
  orderItems: 660,  // Authenticated can manage all order items
  products: 664     // Authenticated can read+write, public can read
});

app.use(cors());
app.use(jsonServer.bodyParser);
app.use(rules);
app.use(auth);
app.use(router);

const PORT = 4000;

app.listen(PORT, () => {
  console.log(`JSON Server with Auth is running on http://localhost:${PORT}`);
});