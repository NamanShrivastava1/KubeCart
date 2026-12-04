# KubeCart frontend

A simple, responsive React storefront for the existing KubeCart microservices. The visual direction is warm off-white, deep green and lime, with restrained Three.js artwork, Lenis smooth scrolling, and Redux Toolkit state management.

## Included

- React + Vite + Tailwind CSS v4
- Redux Toolkit slices for auth, products and cart
- Lenis smooth scrolling
- Three.js animated hero object
- Responsive shop page, product details, cart and checkout
- Login/register for buyer and seller roles
- Seller studio: create, list, update and delete products
- Razorpay Standard Checkout in test mode and backend signature verification
- Loading, empty, error and toast states

## Run it

1. Start the KubeCart services and API Gateway. The gateway is expected at `http://localhost:3000`.
2. In this directory run:

   ```bash
   npm install
   npm run dev
   ```

3. Open the Vite URL printed in the terminal (normally `http://localhost:5173`).

Vite proxies `/api/*` to the gateway and removes the `/api` prefix. No separate frontend API URL is needed for local development. For a separately hosted frontend, set `VITE_API_BASE_URL` to your API Gateway origin (and configure CORS/cookies on the backend for that origin).

## API endpoints used

| Feature | Gateway path | Method |
|---|---|---|
| Register | `/user/register` | POST |
| Login | `/user/login` | POST |
| Profile | `/user/profile` | GET |
| Logout | `/user/logout` | GET |
| List/search products | `/product/get-all` | GET |
| Product details | `/product/:id` | GET |
| Seller products | `/product/my-products` | GET |
| Create product | `/product/create` | POST |
| Update product | `/product/update/:id` | PATCH |
| Delete product | `/product/delete/:id` | DELETE |
| Read cart | `/product/cart` | GET |
| Add cart item | `/product/cart/add` | POST |
| Update cart quantity | `/product/cart/update/:productId` | PUT |
| Remove cart item | `/product/cart/remove/:productId` | DELETE |
| Clear cart | `/product/cart/clear` | DELETE |
| Create Razorpay order | `/payment/create/order` | POST |
| Verify Razorpay payment | `/payment/verify/order` | POST |

## Razorpay test mode

Set valid **test-mode** `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in the Payment Service's environment. The secret stays on the backend; only the public key ID is sent to the browser. Use Razorpay's test payment methods, not real credentials or real payment details.

## Important backend integration note

The current `payment/src/services/serviceClient.js` in the uploaded backend calls the Product Service at `/product/cart` and the User Service at `/user/profile`, while the direct services' Express apps expose those routes at `/cart` and `/profile`. Unless your environment points these service URLs at a gateway that expects the longer paths, order creation and payment-notification profile lookup can fail. With the default direct service URLs, update those two service-client paths to `/cart` and `/profile` respectively.

The existing payment controller verifies the Razorpay signature and calculates the amount from the server-side cart. Keep that server-side validation; never accept the final price from the browser.
