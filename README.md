# Kottrav.ai
AI-powered sustainable corporate gifting MVP (React + Vite + Tailwind, Express, MongoDB, Gemini).

## Run
Requirements: Node 18+ and MongoDB (local or Atlas).

    npm run setup
    cp server/.env.example server/.env      # set JWT_SECRET, MONGO_URI, ADMIN_PASSWORD
    cp client/.env.example client/.env
    npm run seed                            # 22 products + admin account
    npm run server                          # terminal 1 -> http://localhost:5000
    npm run client                          # terminal 2 -> http://localhost:5173

Admin login: the ADMIN_EMAIL / ADMIN_PASSWORD from server/.env.
Gemini is optional: add GEMINI_API_KEY (and change GEMINI_MODEL if needed). Without it the rule engine is used.

## Demo workflow
Register → AI Recommendations → Add to Hamper → customise, set bulk quantity → Generate quotation → Download PDF →
Place bulk order → log in as admin → Orders → change status → customer opens Orders and refreshes.

## API (base /api, Bearer token)
| Method | Path | Access |
|---|---|---|
| POST | /auth/register, /auth/login | public |
| GET | /auth/me | user |
| GET | /products (search, category, min, max, sort), /products/:id, /pricing | public |
| POST/PUT/DELETE | /products, /products/:id | admin |
| POST | /ai/recommendations {budget, recipients, occasion, recipientType, preferences, sustainability, requirements} | user |
| POST/GET/PUT/DELETE | /hampers, /hampers/:id {name, products:[{productId,quantity}], packaging, boxStyle, customMessage} | owner |
| POST/GET | /quotations {hamperId, quantity, companyName}, /quotations/:id | owner (admin sees all) |
| PUT | /quotations/:id/request | owner |
| POST/GET | /orders {quotationId, companyName, contactPhone, deliveryAddress, deliveryDate, specialInstructions}, /orders/:id | owner |
| GET | /admin/dashboard, /admin/customers, /admin/customers/:id, /admin/orders | admin |
| PUT | /admin/orders/:id/status, /admin/quotations/:id/status, /admin/settings {gstRate} | admin |

## Pricing
Total = (products + packaging + message fee) × hampers + GST. GST defaults to 18% and is editable in the admin dashboard.
Packaging charges and message fee are in server/utils/pricing.js.

## Testing status
`npm test` covers quotation maths and recommendation rules (5 tests). The full app (API with MongoDB, UI build,
browser workflow, Gemini, PDF) has not been run end to end yet; do the demo workflow once after setup.

## MVP limits
Stock is checked when quoting but not deducted on orders. Product images are generated illustrations.
Uploaded images are stored in MongoDB. Add rate limiting before public deployment.
